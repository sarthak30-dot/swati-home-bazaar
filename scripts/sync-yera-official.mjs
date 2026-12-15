// Syncs Yera / Yera Prima product photography with yera.com.
//
//   node scripts/sync-yera-official.mjs [--harvest] [--no-write] [--debug]
//
// 1. harvest : fetches yera.com's Shopify storefront feed
//              (https://www.yera.com/products.json?limit=250, cached in
//              .image-sync/) — every product's variants, SKUs and images.
// 2. match   : DB variant <-> feed variant, exact SKU only. A code that also
//              appears on a "Prima" (or Oak/Aqua/Zest/Pint/Smart Storage)
//              listing is treated as the known mould-code-reuse trap — Yera
//              reuses tumbler/jar shape codes across unrelated decorative
//              Prima editions — and skipped rather than guessed. A code that
//              only ever appears bundled inside a combo SKU is skipped too
//              (the combo photo shows several products at once).
// 3. images  : downloads the cover, standardises it (scripts/process-images.mjs)
//              into public/images/products/yera/<variant_code>.webp.
// 4. report  : scripts/yera-review.html + scripts/yera-unmatched.json.
//
// Afterwards run `node scripts/build-image-manifest.mjs` to wire files in.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { processImage } from "./process-images.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(root, ".image-sync");
const OUT_DIR = join(root, "public/images/products/yera");
const ARGS = new Set(process.argv.slice(2));
const UA = { "User-Agent": "Mozilla/5.0 (compatible; catalogue-image-sync/2.0)" };
mkdirSync(CACHE, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => (s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
const words = (s) =>
  (s ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
/** Shopify combo SKUs look like "TH9THD+TH10THD" or "CT4.5U (6) + B6FL (6)". */
const splitSku = (sku) =>
  (sku ?? "")
    .replace(/\(\s*\d+\s*\)/g, "")
    .split("+")
    .map((s) => s.trim())
    .filter(Boolean);

async function get(url, binary = false, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(45000) });
      if (!res.ok) throw new Error(`${res.status}`);
      return binary ? Buffer.from(await res.arrayBuffer()) : await res.json();
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(600 * i);
    }
  }
}

async function pool(items, size, delayMs, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
        await sleep(delayMs);
      }
    }),
  );
  return out;
}

// --- 1. harvest -------------------------------------------------------------
async function harvest() {
  const cachePath = join(CACHE, "yera-harvest.json");
  if (existsSync(cachePath) && !ARGS.has("--harvest"))
    return JSON.parse(readFileSync(cachePath, "utf8"));

  const products = [];
  for (let page = 1; ; page++) {
    const json = await get(`https://www.yera.com/products.json?limit=250&page=${page}`);
    if (!json.products?.length) break;
    products.push(...json.products);
    if (page > 10) break; // sanity stop
  }
  console.log(`harvest: ${products.length} products`);
  writeFileSync(cachePath, JSON.stringify(products, null, 1));
  return products;
}

// A code sitting on one of these is the known reuse trap: same tumbler/jar
// mould shared with an unrelated decorative "Prima" listing.
const PRIMA_TAGS = new Set(["oak", "aqua", "zest", "pint", "smartstorage"]);
const isPrimaListing = (p) =>
  /\bprima\b/i.test(p.title) || (p.tags ?? []).some((t) => PRIMA_TAGS.has(norm(t)));

/** Flatten every product/variant into one {code, entry} row per SKU segment. */
function buildCodeIndex(products) {
  const byCode = new Map();
  for (const p of products) {
    for (const v of p.variants) {
      const segments = splitSku(v.sku);
      const standalone = segments.length === 1;
      const img = v.featured_image?.src ?? p.images?.[0]?.src ?? null;
      for (const seg of segments) {
        const code = norm(seg);
        if (!code) continue;
        const list = byCode.get(code) ?? [];
        list.push({
          product: p.title,
          handle: p.handle,
          tags: p.tags ?? [],
          prima: isPrimaListing(p),
          variantTitle: v.title,
          standalone,
          img,
        });
        byCode.set(code, list);
      }
    }
  }
  return byCode;
}

// --- 2. DB -------------------------------------------------------------------
const env = Object.fromEntries(
  readFileSync(join(root, ".env"), "utf8")
    .split("\n")
    .filter((l) => l.includes("="))
    .map((l) => [
      l.slice(0, l.indexOf("=")).trim(),
      l
        .slice(l.indexOf("=") + 1)
        .trim()
        .replace(/^["']|["']$/g, ""),
    ]),
);
async function api(path) {
  const r = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
  });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return r.json();
}
async function loadVariants() {
  const rows = [];
  for (let off = 0; ; off += 1000) {
    const page = await api(
      `product_variants?select=id,variant_code,sku_id,capacity_or_size,color,image_url,products!inner(slug,name,is_active,brands!inner(slug))` +
        `&products.brands.slug=eq.yera&limit=1000&offset=${off}`,
    );
    rows.push(...page);
    if (page.length < 1000) break;
  }
  return rows.map((r) => ({
    id: r.id,
    code: r.variant_code,
    sku: r.sku_id,
    size: r.capacity_or_size,
    color: r.color,
    imageUrl: r.image_url,
    name: r.products.name,
    slug: r.products.slug,
    active: r.products.is_active,
  }));
}

/** What the storefront resolves today (mirrors resolveProductImage()). */
function currentImageResolver() {
  const src = ARGS.has("--from-git")
    ? execSync("git show HEAD:src/lib/product-images.generated.ts", {
        cwd: root,
        maxBuffer: 1 << 26,
      }).toString()
    : readFileSync(join(root, "src/lib/product-images.generated.ts"), "utf8");
  const grab = (name) => {
    const m = new RegExp(`export const ${name}[^=]*=\\s*(\\{.*?\\n\\});`, "s").exec(src);
    return m ? JSON.parse(m[1]) : {};
  };
  const byVariant = grab("IMAGE_BY_VARIANT");
  const bySlug = grab("IMAGE_BY_SLUG");
  return (v) => v.imageUrl || byVariant[v.code] || bySlug[v.slug] || null;
}

// --- main ---------------------------------------------------------------------
const products = await harvest();
const byCode = buildCodeIndex(products);
const variants = await loadVariants();
const resolve = currentImageResolver();
console.log(`feed codes: ${byCode.size} | yera variants: ${variants.length}`);

const matches = []; // {v, entry, rule}
const rejected = new Map();

for (const v of variants) {
  const code = norm(v.code);
  const cands = code ? (byCode.get(code) ?? []) : [];
  if (!cands.length) continue;

  if (cands.some((c) => c.prima)) {
    rejected.set(v.code, "mould code reused on an unrelated Prima listing");
    continue;
  }
  const standalone = cands.filter((c) => c.standalone);
  if (!standalone.length) {
    rejected.set(v.code, "code only appears bundled inside a combo SKU");
    continue;
  }
  const uniqByProduct = [...new Map(standalone.map((c) => [c.product, c])).values()];
  let hit = uniqByProduct.length === 1 ? uniqByProduct[0] : null;
  if (!hit) {
    const vw = new Set(words(v.name).filter((w) => w.length > 2));
    const scored = uniqByProduct
      .map((c) => [c, words(c.product).filter((w) => vw.has(w)).length])
      .sort((a, b) => b[1] - a[1]);
    if (scored[0][1] > (scored[1]?.[1] ?? -1) && scored[0][1] > 0) hit = scored[0][0];
    else {
      rejected.set(v.code, "same exact code on several unrelated yera.com products");
      continue;
    }
  }
  if (!hit.img) {
    rejected.set(v.code, "matched product has no photo on yera.com");
    continue;
  }
  matches.push({ v, entry: hit, rule: "exact SKU" });
}

const isStudioWebp = (path) => path && /\/yera\/[^/]+\.webp$/.test(path) && !path.includes("http");
const todo = [];
for (const m of matches) {
  const cur = resolve(m.v);
  m.current = cur;
  if (!cur) m.action = "fill";
  else if (/^https?:\/\//.test(cur)) m.action = "replace"; // Supabase/external-hosted
  else if (/\.(jpe?g|png)$/i.test(cur)) m.action = "replace"; // legacy scan, not a studio webp
  else if (!isStudioWebp(cur)) m.action = "replace";
  else m.action = "keep";
  if (m.action !== "keep") todo.push(m);
}
console.log(
  `matched ${matches.length} variants -> fill ${todo.filter((m) => m.action === "fill").length}, ` +
    `replace ${todo.filter((m) => m.action === "replace").length}, keep ${matches.length - todo.length}`,
);

// --- 3. images ----------------------------------------------------------------
mkdirSync(OUT_DIR, { recursive: true });
const written = new Map(); // img src -> public path
const failures = [];
if (ARGS.has("--no-write")) {
  for (const m of todo) {
    if (existsSync(join(OUT_DIR, `${m.v.code}.webp`)))
      written.set(m.entry.img, `/images/products/yera/${m.v.code}.webp`);
  }
} else {
  await pool(todo, 4, 120, async (m, i) => {
    const file = `${m.v.code}.webp`;
    try {
      const raw = await get(m.entry.img, true);
      writeFileSync(join(OUT_DIR, file), await processImage(raw));
      written.set(m.entry.img, `/images/products/yera/${file}`);
    } catch (e) {
      failures.push({ code: m.v.code, img: m.entry.img, error: String(e.message ?? e) });
    }
    if (i % 20 === 0) console.log(`  images ${i}/${todo.length}`);
  });
}

// --- 3b. migrate leftover Supabase-hosted images ------------------------------
// Every variant whose photo still resolves to an external storage URL after the
// yera.com pass above (no matching feed SKU, so no fresh studio photo to swap
// in) — download that existing photo itself and standardise it locally, so no
// Yera card depends on nvrkfhjsnepwqgjhjekt.supabase.co at all.
const handledCodes = new Set(todo.map((m) => m.v.code));
const toMigrate = variants.filter((v) => {
  if (handledCodes.has(v.code)) return false;
  const cur = resolve(v);
  return cur && /^https?:\/\//.test(cur);
});
const migrated = [];
const migrateFailures = [];
if (toMigrate.length) {
  console.log(`migrating ${toMigrate.length} leftover Supabase-hosted photos...`);
  if (!ARGS.has("--no-write")) {
    await pool(toMigrate, 4, 120, async (v, i) => {
      const file = `${v.code}.webp`;
      try {
        const raw = await get(resolve(v), true);
        writeFileSync(join(OUT_DIR, file), await processImage(raw));
        migrated.push(v.code);
      } catch (e) {
        migrateFailures.push({ code: v.code, url: resolve(v), error: String(e.message ?? e) });
      }
      if (i % 20 === 0) console.log(`  migrate ${i}/${toMigrate.length}`);
    });
  }
}
console.log(`migrated ${migrated.length} Supabase-hosted photos to local webp (${migrateFailures.length} failures)`);

// --- 4. report ------------------------------------------------------------------
const finalPathFor = (m) => written.get(m.entry.img) ?? null;
const matchedCodes = new Set(matches.map((m) => m.v.code));
const nowResolved = (v) => {
  const m = todo.find((t) => t.v.code === v.code);
  return (m && finalPathFor(m)) || resolve(v);
};
const unmatched = variants
  .filter((v) => v.active && !nowResolved(v))
  .map((v) => ({
    code: v.code,
    name: v.name,
    size: v.size,
    reason:
      rejected.get(v.code) ??
      (matchedCodes.has(v.code) ? "download failed" : "no yera.com match (code)"),
  }));

writeFileSync(
  join(root, "scripts/yera-unmatched.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      note:
        "Active Yera variants still without a photo. hasValidProductImage() hides a family while " +
        "none of its variants has one. 'mould code reused' entries are the known Yera Prima trap — " +
        "the shape code is shared with an unrelated decorative Prima product and a photo was deliberately not guessed.",
      stillMissing: unmatched,
      downloadFailures: failures,
    },
    null,
    2,
  ) + "\n",
);

const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const card = (m) =>
  `<figure><div class="pair"><div><img loading="lazy" src="${esc(m.current && !/^https?:\/\//.test(m.current) ? "../public" + m.current : (m.current ?? ""))}" alt=""><small>before</small></div>` +
  `<div><img loading="lazy" src="${esc(finalPathFor(m) ? "../public" + finalPathFor(m) : m.entry.img)}" alt=""><small>after</small></div></div>` +
  `<figcaption><b>${esc(m.v.name)}</b><br><code>${esc(m.v.code)}</code> · ${esc(m.rule)} · ${esc(m.action)}<br>${esc(m.entry.product)}</figcaption></figure>`;
writeFileSync(
  join(root, "scripts/yera-review.html"),
  `<!doctype html><meta charset="utf-8"><title>Yera official image sync</title>
<style>body{font:14px system-ui;margin:20px;background:#fafafa}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
figure{margin:0;background:#fff;border:1px solid #ddd;border-radius:10px;padding:10px}.pair{display:flex;gap:8px}.pair div{flex:1;text-align:center}
img{width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border:1px solid #eee}small{color:#888}figcaption{margin-top:8px;font-size:12px}</style>
<h1>Yera official image sync</h1><p>${todo.length} variants changed (${todo.filter((m) => m.action === "fill").length} filled, ${todo.filter((m) => m.action === "replace").length} replaced). ${unmatched.length} active variants still without a photo.</p>
<div class="grid">${todo.map(card).join("\n")}</div>`,
);

console.log(
  `\nwritten ${written.size} photos | failures ${failures.length} | still missing (active): ${unmatched.length}`,
);

if (ARGS.has("--debug")) {
  console.log("\n== rejected ==");
  for (const [code, reason] of rejected) console.log(`  ${code}: ${reason}`);
}
