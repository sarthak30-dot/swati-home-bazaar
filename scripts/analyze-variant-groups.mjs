#!/usr/bin/env node
// Dry-run analysis: proposes parent-child variant groupings for the live catalog.
// Reads straight from Supabase (there is no local flat-file catalog — see AGENTS.md
// discussion / chat) via plain fetch, no npm dependencies.
//
// Usage: node scripts/analyze-variant-groups.mjs
// Output: reports/variant-groups-preview.json + a console summary. Writes nothing
// else — no catalog or UI files are touched.

import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------
// Env + fetch
// ---------------------------------------------------------------------------

function loadEnv() {
  const env = { ...process.env };
  let raw;
  try {
    raw = readFileSync(join(ROOT, ".env"), "utf8");
  } catch {
    return env;
  }
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in env)) env[key] = value;
  }
  return env;
}

const env = loadEnv();
const SUPABASE_URL = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
const SUPABASE_KEY = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error(
    "Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY (checked process env and .env). " +
      "Cannot reach the catalog — there is no local copy of it in this repo.",
  );
  process.exit(1);
}

async function fetchActiveCatalog() {
  const pageSize = 1000;
  let offset = 0;
  const rows = [];
  for (;;) {
    const url =
      `${SUPABASE_URL}/rest/v1/catalog_variants` +
      `?select=sku_id,product_id,product_name,brand_slug,category_slug,capacity_or_size,color,specifications,mrp,selling_price` +
      `&is_active=eq.true&order=sku_id.asc&offset=${offset}&limit=${pageSize}`;
    const res = await fetch(url, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    if (!res.ok) {
      throw new Error(
        `Supabase fetch failed: ${res.status} ${res.statusText} — ${await res.text()}`,
      );
    }
    const page = await res.json();
    rows.push(...page);
    if (page.length < pageSize) break;
    offset += pageSize;
  }
  return rows;
}

// ---------------------------------------------------------------------------
// Capacity / size token extraction
// ---------------------------------------------------------------------------

const VOLUME_RE = /(\d+(?:\.\d+)?)\s*(ml|millilitres?|litres?|ltrs?|l)\b/i;
const DIMENSION_RE = /(\d+(?:\.\d+)?)\s*(mm|millimetres?|cm|centimetres?|inch(?:es)?)\b/i;
const PACK_RE = /(?:pack of|set of)\s*(\d+)|(\d+)\s*(?:pcs?|pieces?)\b/i;

// Categories where a bare, unit-less number is a cookware dimension in mm
// (e.g. "Storm Fry Pan 200") rather than a volume — inferred from the
// supplier's own category naming, since the title never carries "mm" at all.
const DIMENSION_CATEGORY_HINT = /pan|kadhai|tawa|cookware|cooktop/i;

function normalizeVolumeToMl(value, unit) {
  const n = Number(value);
  if (/^ml|millilitre/i.test(unit)) return n;
  return n * 1000; // l / litre / ltr
}

function normalizeDimensionToMm(value, unit) {
  const n = Number(value);
  if (/^mm|millimetre/i.test(unit)) return n;
  if (/^cm|centimetre/i.test(unit)) return n * 10;
  return n * 25.4; // inch
}

/** Tries explicit-unit patterns against one string. Returns a token or null. */
function matchExplicit(text) {
  if (!text) return null;
  let m = VOLUME_RE.exec(text);
  if (m) {
    return {
      raw: m[0].trim(),
      kind: "volume",
      sortValue: normalizeVolumeToMl(m[1], m[2]),
      unit: "ml",
      confidence: "explicit",
    };
  }
  m = DIMENSION_RE.exec(text);
  if (m) {
    return {
      raw: m[0].trim(),
      kind: "size",
      sortValue: normalizeDimensionToMm(m[1], m[2]),
      unit: "mm",
      confidence: "explicit",
    };
  }
  m = PACK_RE.exec(text);
  if (m) {
    const count = m[1] ?? m[2];
    return {
      raw: m[0].trim(),
      kind: "count",
      sortValue: Number(count),
      unit: "pcs",
      confidence: "explicit",
    };
  }
  return null;
}

const BARE_NUMBER_RE = /^\d+(?:\.\d+)?$/;
const TRAILING_BARE_NUMBER_RE = /(?:^|\s)(\d{2,4})\s*(?:IB)?\s*$/;

/**
 * Explicit units cover most of the catalog, but a meaningful slice of
 * cookware titles (~75 SKUs) encode size as a bare trailing number with no
 * unit at all ("Storm Fry Pan 200"), and Yera's own capacity_or_size column
 * is often a bare ml figure with no "ml" suffix ("Venus Serving Bowl" / 350).
 * These are inferred from category context, not read literally — flagged as
 * such in the report so they can be reviewed before any migration.
 */
function extractToken(productName, capacityOrSize, categorySlug) {
  let token = matchExplicit(capacityOrSize);
  if (token) return { ...token, source: "variant.capacity_or_size" };

  token = matchExplicit(productName);
  if (token) return { ...token, source: "title" };

  const isDimensionCategory = DIMENSION_CATEGORY_HINT.test(categorySlug ?? "");

  if (capacityOrSize && BARE_NUMBER_RE.test(capacityOrSize.trim())) {
    const n = Number(capacityOrSize.trim());
    return isDimensionCategory
      ? {
          raw: capacityOrSize.trim(),
          kind: "size",
          sortValue: n,
          unit: "mm",
          confidence: "inferred-category",
          source: "variant.capacity_or_size (bare number)",
        }
      : {
          raw: capacityOrSize.trim(),
          kind: "volume",
          sortValue: n,
          unit: "ml",
          confidence: "inferred-category",
          source: "variant.capacity_or_size (bare number)",
        };
  }

  const trailing = TRAILING_BARE_NUMBER_RE.exec(productName ?? "");
  if (trailing && isDimensionCategory) {
    return {
      raw: trailing[1],
      kind: "size",
      sortValue: Number(trailing[1]),
      unit: "mm",
      confidence: "inferred-category",
      source: "title (bare number)",
    };
  }

  return null;
}

// ---------------------------------------------------------------------------
// Base-name derivation
// ---------------------------------------------------------------------------

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripToken(name, token) {
  if (
    !token ||
    token.source === "variant.capacity_or_size" ||
    token.source === "variant.capacity_or_size (bare number)"
  ) {
    return name;
  }
  return name.replace(token.raw, " ");
}

function stripTrailingColor(name, colorRaw) {
  if (!colorRaw) return name;
  const color = colorRaw.split(";")[0].trim();
  if (!color) return name;
  const re = new RegExp(`\\s+${escapeRegex(color)}$`, "i");
  return re.test(name) ? name.replace(re, "") : name;
}

function cleanupWhitespace(name) {
  return name
    .replace(/\s{2,}/g, " ")
    .replace(/[\s\-–—,:]+$/, "")
    .replace(/\(\s*\)/g, "")
    .trim();
}

function deriveBaseName(productName, token, color) {
  let name = stripToken(productName, token);
  name = stripTrailingColor(name, color);
  return cleanupWhitespace(name);
}

// ---------------------------------------------------------------------------
// Grouping
// ---------------------------------------------------------------------------

function buildGroups(rows) {
  const groups = new Map();

  for (const row of rows) {
    const token = extractToken(row.product_name, row.capacity_or_size, row.category_slug);
    const baseName = deriveBaseName(row.product_name, token, row.color);
    const normalizedBaseName = baseName.toLowerCase().replace(/\s+/g, " ").trim();
    const category = row.category_slug ?? "uncategorized";
    const key = `${row.brand_slug}::${category}::${normalizedBaseName}`;

    if (!groups.has(key)) {
      groups.set(key, {
        groupId: key,
        brand: row.brand_slug,
        category,
        baseName,
        children: [],
      });
    }
    groups.get(key).children.push({
      sku: row.sku_id,
      productName: row.product_name,
      color: row.color,
      mrp: Number(row.mrp),
      sellingPrice: Number(row.selling_price),
      token,
    });
  }

  for (const group of groups.values()) {
    group.children.sort(
      (a, b) => (a.token?.sortValue ?? Infinity) - (b.token?.sortValue ?? Infinity),
    );
    group.variantCount = group.children.length;
    group.priceRange = {
      min: Math.min(...group.children.map((c) => c.sellingPrice)),
      max: Math.max(...group.children.map((c) => c.sellingPrice)),
    };
    group.capacities = group.children.map((c) =>
      c.token ? `${c.token.raw}${c.token.confidence === "inferred-category" ? "*" : ""}` : "?",
    );
    group.collisions = findCollisions(group.children);
  }

  return [...groups.values()];
}

/** Children that land on the same numeric size/volume/count need a second
 *  distinguishing attribute (color is the common case — e.g. "Evoke Kettle"
 *  1.8L in Blue/Red/White/Yellow) or they'd be indistinguishable SKUs. */
function findCollisions(children) {
  const bySortValue = new Map();
  for (const child of children) {
    if (!child.token) continue;
    const key = `${child.token.kind}:${child.token.sortValue}`;
    if (!bySortValue.has(key)) bySortValue.set(key, []);
    bySortValue.get(key).push(child);
  }

  const collisions = [];
  for (const [key, group] of bySortValue) {
    if (group.length < 2) continue;
    const colors = group.map((c) => (c.color ? c.color.split(";")[0].trim() : null));
    const distinctColors = new Set(colors.filter(Boolean));
    const resolvedByColor = distinctColors.size === group.length && !colors.includes(null);
    collisions.push({
      sortKey: key,
      skus: group.map((c) => c.sku),
      colors,
      resolvedBy: resolvedByColor ? "color" : null,
      needsReview: !resolvedByColor,
    });
  }
  return collisions;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const rows = await fetchActiveCatalog();
  const groups = buildGroups(rows);
  groups.sort((a, b) => b.variantCount - a.variantCount || a.baseName.localeCompare(b.baseName));

  const multiVariantGroups = groups.filter((g) => g.variantCount > 1);
  const singleVariantGroups = groups.filter((g) => g.variantCount === 1);
  const unparsedSkus =
    rows.length - groups.reduce((n, g) => n + g.children.filter((c) => c.token).length, 0);
  const unresolvedCollisions = groups.flatMap((g) => g.collisions.filter((c) => c.needsReview));

  const report = {
    generatedAt: new Date().toISOString(),
    source: "supabase:catalog_variants (is_active = true)",
    notes: [
      "'category' here is the raw Supabase category_slug (brand-scoped, e.g. 'pigeon-pressure-cookers'), " +
        "not the 6-bucket customer-facing department in src/lib/departments.ts — the finer grain avoids " +
        "merging unrelated same-named products from sibling categories.",
      "Capacities marked with a trailing '*' were inferred from category context (no explicit unit in the " +
        "source data) and deserve a closer look before migrating.",
    ],
    totalRawSkus: rows.length,
    totalGroups: groups.length,
    multiVariantGroups: multiVariantGroups.length,
    singleVariantGroups: singleVariantGroups.length,
    unparsedSkus,
    unresolvedCollisionCount: unresolvedCollisions.length,
    groups,
  };

  mkdirSync(join(ROOT, "reports"), { recursive: true });
  writeFileSync(
    join(ROOT, "reports", "variant-groups-preview.json"),
    JSON.stringify(report, null, 2),
  );

  console.log(`Total raw SKUs (active):     ${rows.length}`);
  console.log(`Total grouped ProductGroups: ${groups.length}`);
  console.log(`  multi-variant groups:      ${multiVariantGroups.length}`);
  console.log(`  single-variant groups:     ${singleVariantGroups.length}`);
  console.log(`Unparsed capacity/size:      ${unparsedSkus} SKU(s)`);
  console.log(
    `Unresolved collisions:       ${unresolvedCollisions.length} (same size, no color to tell children apart)`,
  );
  console.log();
  console.log("Top 20 grouped families:");
  for (const g of groups.slice(0, 20)) {
    const flag = g.collisions.some((c) => c.needsReview) ? "  ⚠ needs review (collision)" : "";
    console.log(
      `  ${g.brand}/${g.category} — ${g.baseName}: ${g.variantCount} variant(s) ` +
        `[${g.capacities.join(", ")}] ₹${g.priceRange.min}–₹${g.priceRange.max}${flag}`,
    );
  }
  console.log();
  console.log("Full dry-run report written to reports/variant-groups-preview.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
