import type { CatalogVariant, ProductGroup, ProductVariant } from "./catalog.ts";
import { discountPct, isRetailPack, LOW_STOCK_THRESHOLD, MAX_RETAIL_PACK_QTY } from "./format.ts";
import { departmentForCategory } from "./departments.ts";
import {
  cleanBullets,
  cleanOverview,
  derivedSpecs,
  displayName,
  isModelRow,
} from "./display-copy.ts";

/**
 * Parent-child variant grouping — ported from scripts/analyze-variant-groups.mjs,
 * which verified these exact rules against the live catalogue (483 groups, 123
 * multi-variant, 2 unresolved collisions). Keep the two in sync: this is the typed
 * copy the app runs, the script is the standalone dry-run auditor.
 *
 * No "@/..." imports here (and no .tsx) on purpose: this file is covered by
 * `npm run test`'s bare `node --test`, which has no alias resolution, so every
 * dependency is either relative-with-extension (alias-free leaves: format.ts,
 * departments.ts) or injected (image resolution, which lives in a .tsx file
 * node's type-stripping can't parse).
 */

export type CapacityTokenKind = "volume" | "size" | "count";

export type CapacityToken = {
  raw: string;
  kind: CapacityTokenKind;
  sortValue: number;
  confidence: "explicit" | "inferred-category";
  source: string;
};

const VOLUME_RE = /(\d+(?:\.\d+)?)\s*(ml|millilitres?|litres?|ltrs?|l)\b/i;
const DIMENSION_RE = /(\d+(?:\.\d+)?)\s*(mm|millimetres?|cm|centimetres?|inch(?:es)?)\b/i;
const PACK_RE = /(?:pack of|set of)\s*(\d+)|(\d+)\s*(?:pcs?|pieces?)\b/i;

// Categories where a bare, unit-less number is a cookware dimension in mm
// (e.g. "Storm Fry Pan 200") rather than a volume — inferred from the
// supplier's own category naming, since the title never carries "mm" at all.
const DIMENSION_CATEGORY_HINT = /pan|kadhai|tawa|cookware|cooktop/i;

function normalizeVolumeToMl(value: string, unit: string): number {
  const n = Number(value);
  return /^ml|millilitre/i.test(unit) ? n : n * 1000; // l / litre / ltr
}

function normalizeDimensionToMm(value: string, unit: string): number {
  const n = Number(value);
  if (/^mm|millimetre/i.test(unit)) return n;
  if (/^cm|centimetre/i.test(unit)) return n * 10;
  return n * 25.4; // inch
}

function matchExplicit(text: string | null | undefined): CapacityToken | null {
  if (!text) return null;
  let m = VOLUME_RE.exec(text);
  if (m) {
    return {
      raw: m[0].trim(),
      kind: "volume",
      sortValue: normalizeVolumeToMl(m[1]!, m[2]!),
      confidence: "explicit",
      source: "",
    };
  }
  m = DIMENSION_RE.exec(text);
  if (m) {
    return {
      raw: m[0].trim(),
      kind: "size",
      sortValue: normalizeDimensionToMm(m[1]!, m[2]!),
      confidence: "explicit",
      source: "",
    };
  }
  m = PACK_RE.exec(text);
  if (m) {
    const count = m[1] ?? m[2];
    return {
      raw: m[0].trim(),
      kind: "count",
      sortValue: Number(count),
      confidence: "explicit",
      source: "",
    };
  }
  return null;
}

const BARE_NUMBER_RE = /^\d+(?:\.\d+)?$/;
const TRAILING_BARE_NUMBER_RE = /(?:^|\s)(\d{2,4})\s*(?:IB)?\s*$/;

/**
 * Explicit units cover most of the catalogue, but a meaningful slice of
 * cookware titles (~75 SKUs) encode size as a bare trailing number with no
 * unit at all ("Storm Fry Pan 200"), and Yera's own capacity_or_size column
 * is often a bare ml figure with no "ml" suffix ("Venus Serving Bowl" / 350,
 * matching format.ts's formatCapacity convention). These are inferred from
 * category context, flagged via `confidence: "inferred-category"`.
 */
export function extractCapacityToken(
  productName: string,
  capacityOrSize: string | null,
  categorySlug: string | null,
): CapacityToken | null {
  let token = matchExplicit(capacityOrSize);
  if (token) return { ...token, source: "variant.capacity_or_size" };

  token = matchExplicit(productName);
  if (token) return { ...token, source: "title" };

  const isDimensionCategory = DIMENSION_CATEGORY_HINT.test(categorySlug ?? "");

  const trimmedCapacity = capacityOrSize?.trim();
  if (trimmedCapacity && BARE_NUMBER_RE.test(trimmedCapacity)) {
    const n = Number(trimmedCapacity);
    return isDimensionCategory
      ? {
          raw: trimmedCapacity,
          kind: "size",
          sortValue: n,
          confidence: "inferred-category",
          source: "variant.capacity_or_size (bare number)",
        }
      : {
          raw: trimmedCapacity,
          kind: "volume",
          sortValue: n,
          confidence: "inferred-category",
          source: "variant.capacity_or_size (bare number)",
        };
  }

  const trailing = TRAILING_BARE_NUMBER_RE.exec(productName);
  if (trailing && isDimensionCategory) {
    return {
      raw: trailing[1]!,
      kind: "size",
      sortValue: Number(trailing[1]),
      confidence: "inferred-category",
      source: "title (bare number)",
    };
  }

  return null;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripToken(name: string, token: CapacityToken | null): string {
  if (!token || token.source.startsWith("variant.capacity_or_size")) return name;
  return name.replace(token.raw, " ");
}

function stripTrailingColor(name: string, colorRaw: string | null): string {
  if (!colorRaw) return name;
  const color = colorRaw.split(";")[0]!.trim();
  if (!color) return name;
  const re = new RegExp(`\\s+${escapeRegex(color)}$`, "i");
  return re.test(name) ? name.replace(re, "") : name;
}

function cleanupWhitespace(name: string): string {
  return name
    .replace(/\s{2,}/g, " ")
    .replace(/[\s\-–—,:]+$/, "")
    .replace(/\(\s*\)/g, "")
    .trim();
}

/** Strips the matched capacity token and a trailing color word from the title. */
export function deriveBaseName(
  productName: string,
  token: CapacityToken | null,
  color: string | null,
): string {
  const withoutToken = stripToken(productName, token);
  const withoutColor = stripTrailingColor(withoutToken, color);
  return cleanupWhitespace(withoutColor);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function canonicalVolumeUnit(unit: string): "ml" | "L" {
  return /^ml/i.test(unit) ? "ml" : "L";
}

function formatVolume(token: CapacityToken): string {
  if (token.confidence === "inferred-category") return `${token.raw} ml`;
  const m = VOLUME_RE.exec(token.raw);
  if (!m) return token.raw;
  return `${m[1]} ${canonicalVolumeUnit(m[2]!)}`;
}

function formatSize(token: CapacityToken): string {
  if (token.confidence === "inferred-category") return `${token.raw} mm`;
  const m = DIMENSION_RE.exec(token.raw);
  if (!m) return token.raw;
  const unit = /^mm|millimetre/i.test(m[2]!) ? "mm" : /^cm|centimetre/i.test(m[2]!) ? "cm" : "inch";
  return `${m[1]} ${unit}`;
}

function buildLabel(
  capacityLabel: string | undefined,
  packSize: number,
  color: string | undefined,
  brandSlug: string,
): string {
  const parts: string[] = [];
  if (capacityLabel) parts.push(capacityLabel);
  if (brandSlug === "yera") {
    // Yera's own site always states the pack count alongside the size ("Set
    // of 2"), rather than only when size is the sole axis — fold it in here
    // so a multi-pack Yera product never shows a bare "580 ml" that looks
    // like it's sold as a single piece.
    if (packSize > 1) parts.push(`Set of ${packSize}`);
  } else if (!capacityLabel && packSize > 1) {
    parts.push(`Pack of ${packSize}`);
  }
  if (color) parts.push(color);
  return parts.length ? parts.join(" · ") : "Standard";
}

function packSizeFor(packOrCartonQty: number | null, token: CapacityToken | null): number {
  if (isRetailPack(packOrCartonQty)) return packOrCartonQty!;
  if (token?.kind === "count") return token.sortValue;
  return 1;
}

/**
 * bulk_inquiry reuses format.ts's own MAX_RETAIL_PACK_QTY cut: a SKU sold in
 * cartons above the retail-pack threshold, with nothing left in stock, belongs
 * in the bulk-orders conversation rather than reading as a dead "out of stock"
 * tile. There's no other precedent for this status in the codebase — worth a
 * second look if ops has a different rule in mind.
 */
function inventoryFor(
  stockQty: number,
  packOrCartonQty: number | null,
): ProductVariant["inventory"] {
  if (stockQty > 0) {
    return {
      status: stockQty <= LOW_STOCK_THRESHOLD ? "low_stock" : "in_stock",
      dispatchNote: "Dispatches from Gazipur, East Delhi in 24 hrs",
    };
  }
  if (packOrCartonQty != null && packOrCartonQty > MAX_RETAIL_PACK_QTY) {
    return {
      status: "bulk_inquiry",
      dispatchNote:
        "Retail stock is out — available as a bulk/carton order, contact us for a quote",
    };
  }
  return { status: "out_of_stock", dispatchNote: "Currently unavailable" };
}

function buildSpecs(
  row: CatalogVariant,
  capacityLabel: string | undefined,
  sizeLabel: string | undefined,
): Record<string, string> {
  const raw = row.specifications ?? {};
  const specs: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    // "section" is Yera's internal catalogue-section taxonomy (e.g.
    // "TUMBLERS — Classic"), which just restates "series" plus the category
    // already shown in the PDP's breadcrumb — dropped here so the spec table
    // doesn't show two overlapping rows for the same thing.
    if (k === "features" || k === "section" || Array.isArray(v) || isModelRow(k)) continue;
    specs[k] = String(v);
  }
  if (row.brand_slug === "pigeon") {
    const features = Array.isArray(raw["features"]) ? (raw["features"] as string[]) : [];
    for (const [k, v] of Object.entries(derivedSpecs(row.product_name, features))) {
      if (!(k in specs)) specs[k] = v;
    }
  }
  if (capacityLabel) specs["Capacity"] = capacityLabel;
  if (sizeLabel) specs["Dimensions"] = sizeLabel;
  // No "Model Code" row here: variant_code and sku_id are the same value in
  // this catalogue, and the PDP already renders it once as "Model / SKU"
  // (src/routes/product.$slug.tsx) — adding it here just duplicated the row.
  return specs;
}

export type GroupDeps = {
  /** Mirrors resolveProductImage() in components/store/ProductImage.tsx — injected
   *  rather than imported, since that file is JSX and can't be loaded by the bare
   *  node test runner this module is written to support. */
  resolveImage: (
    imageUrl: string | null,
    variantCode: string | null,
    productSlug: string | null,
  ) => string | null;
};

function toProductVariant(
  row: CatalogVariant,
  token: CapacityToken | null,
  deps: GroupDeps,
): ProductVariant {
  const color = row.color ? row.color.split(";")[0]!.trim() || undefined : undefined;
  const capacityLabel = token?.kind === "volume" ? formatVolume(token) : undefined;
  const sizeLabel = token?.kind === "size" ? formatSize(token) : undefined;
  const capacity = capacityLabel ?? sizeLabel;
  const packSize = packSizeFor(row.pack_or_carton_qty, token);
  const mrp = Number(row.mrp);
  const sellingPrice = Number(row.selling_price);
  const primaryImage = deps.resolveImage(row.image_url, row.variant_code, row.product_slug);

  return {
    id: row.id,
    sku: row.sku_id,
    label: buildLabel(capacity, packSize, color, row.brand_slug),
    ...(capacity !== undefined ? { capacity } : {}),
    ...(token && token.kind !== "count" ? { capacitySortValue: token.sortValue } : {}),
    ...(color !== undefined ? { color } : {}),
    packSize,
    pricing: {
      mrp,
      sellingPrice,
      discountPercent: discountPct(mrp, sellingPrice),
      currency: "INR",
    },
    inventory: inventoryFor(row.stock_qty, row.pack_or_carton_qty),
    media: {
      primaryImage,
      gallery: primaryImage ? [primaryImage] : [],
      hasVerifiedImage: primaryImage !== null,
    },
    ...(row.rating != null ? { rating: row.rating } : {}),
    ...(row.rating_count > 0 ? { ratingCount: row.rating_count } : {}),
    specs: buildSpecs(row, capacityLabel, sizeLabel),
  };
}

type GroupBucket = {
  brandSlug: string;
  brandName: string;
  category: string;
  baseName: string;
  entries: { row: CatalogVariant; token: CapacityToken | null }[];
};

/** Groups raw catalog_variants rows into ProductGroup families using the
 *  brand + category_slug + parsed-baseName key verified in Prompt 1's dry run. */
export function groupCatalogVariants(rows: CatalogVariant[], deps: GroupDeps): ProductGroup[] {
  const buckets = new Map<string, GroupBucket>();

  for (const row of rows) {
    const token = extractCapacityToken(row.product_name, row.capacity_or_size, row.category_slug);
    const baseName = deriveBaseName(row.product_name, token, row.color);
    const normalizedBaseName = baseName.toLowerCase().replace(/\s+/g, " ").trim();
    const category = row.category_slug ?? "uncategorized";
    const key = `${row.brand_slug}::${category}::${normalizedBaseName}`;

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        brandSlug: row.brand_slug,
        brandName: row.brand_name,
        category,
        baseName,
        entries: [],
      };
      buckets.set(key, bucket);
    }
    bucket.entries.push({ row, token });
  }

  const groups: ProductGroup[] = [];

  for (const [key, bucket] of buckets) {
    const variants = bucket.entries
      .map(({ row, token }) => toProductVariant(row, token, deps))
      .sort(
        (a, b) =>
          (a.capacitySortValue ?? Infinity) - (b.capacitySortValue ?? Infinity) ||
          a.pricing.sellingPrice - b.pricing.sellingPrice,
      );

    const sellable = variants.filter(
      (v) => v.inventory.status === "in_stock" || v.inventory.status === "low_stock",
    );
    const defaultVariant =
      sellable.length > 0
        ? sellable.reduce((best, v) =>
            v.pricing.sellingPrice < best.pricing.sellingPrice ? v : best,
          )
        : (variants.find((v) => v.media.primaryImage) ?? variants[0]!);

    const hasColorVariation = variants.length > 1 && variants.some((v) => Boolean(v.color));
    const kinds = new Set(bucket.entries.map(({ token }) => token?.kind).filter(Boolean));
    const variantAxisLabel: ProductGroup["variantAxisLabel"] = kinds.has("count")
      ? "Pack Size"
      : kinds.has("size")
        ? "Size"
        : hasColorVariation
          ? "Capacity & Color"
          : "Capacity";

    const richestEntry = [...bucket.entries].sort(
      (a, b) => (b.row.description?.length ?? 0) - (a.row.description?.length ?? 0),
    )[0]!;
    const features = richestEntry.row.specifications?.["features"];
    const isPigeon = bucket.brandSlug === "pigeon";
    const isYera = bucket.brandSlug === "yera";
    const hasCleanDisplayCopy = isPigeon || isYera;
    const rawHighlights = Array.isArray(features) ? features : [];
    const highlights = hasCleanDisplayCopy ? cleanBullets(rawHighlights) : rawHighlights;
    const rawSummary = richestEntry.row.description?.trim() ?? "";

    const department =
      departmentForCategory(bucket.category === "uncategorized" ? null : bucket.category)?.name ??
      "Other";

    groups.push({
      groupId: key,
      slug: `${bucket.brandSlug}-${slugify(bucket.baseName)}`,
      brand: bucket.brandName as ProductGroup["brand"],
      baseName: bucket.baseName,
      displayName: displayName(
        bucket.brandName,
        bucket.baseName,
        richestEntry.row.category_name,
        defaultVariant.packSize,
      ),
      department,
      category: bucket.category,
      variantAxisLabel,
      defaultVariantId: defaultVariant.id,
      priceRange: {
        min: Math.min(...variants.map((v) => v.pricing.sellingPrice)),
        max: Math.max(...variants.map((v) => v.pricing.sellingPrice)),
      },
      description: {
        summary: hasCleanDisplayCopy ? cleanOverview(rawSummary) : rawSummary,
        highlights,
      },
      variants,
    });
  }

  return groups;
}

/** sku -> how many variants share its ProductGroup, for the grid's "+N sizes" badge. */
export function variantCountBySku(groups: ProductGroup[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const group of groups) {
    for (const variant of group.variants) {
      counts[variant.sku] = group.variants.length;
    }
  }
  return counts;
}
