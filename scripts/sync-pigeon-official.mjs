// Syncs Pigeon product photography with stovekraft.com.
//
//   node scripts/sync-pigeon-official.mjs [--harvest] [--no-write]
//
// 1. harvest : walks stovekraft.com's sitemap, reads each Pigeon page's code,
//              sibling codes and cover image (cached in .image-sync/).
// 2. match   : DB variant <-> page, exact Stovekraft product code first, then
//              normalised title + size. Strict: a wrong photo is worse than none.
// 3. images  : downloads the cover, standardises it (scripts/process-images.mjs)
//              into public/images/products/pigeon/<variant_code>.webp.
//              Sibling sizes that share one official photo are written ONCE and
//              recorded in scripts/family-image-map.json.
// 4. report  : scripts/pigeon-review.html + scripts/pigeon-unmatched.json.
//
// Afterwards run `node scripts/build-image-manifest.mjs` to wire files in.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { processImage } from "./process-images.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(root, ".image-sync");
const OUT_DIR = join(root, "public/images/products/pigeon");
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
const decode = (s) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

async function get(url, binary = false, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(45000) });
      if (!res.ok) throw new Error(`${res.status}`);
      return binary ? Buffer.from(await res.arrayBuffer()) : await res.text();
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(600 * i);
    }
  }
}

// Fixed-concurrency pool with a small delay per request (rate limit).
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
const SLIDES = /slides:\s*\[(.*?)\]/s;
const IMG = /imgSrc:\s*'([^']+)'\s*,\s*imgAlt:\s*'([^']*)'/g;
const H1 = /<h1[^>]*>\s*(.*?)\s*<\/h1>/s;
const CODE = /Product Code:\s*([A-Za-z0-9-]+)/;
const SIB =
  /<h4 class="font-medium my-1">\s*<span[^>]*>(.*?)<\/span>\s*:\s*HANA Code:\s*([A-Za-z0-9-]+)/gs;

async function harvest() {
  const cachePath = join(CACHE, "pigeon-harvest.json");
  if (existsSync(cachePath) && !ARGS.has("--harvest"))
    return JSON.parse(readFileSync(cachePath, "utf8"));

  const sitemap = await get("https://www.stovekraft.com/sitemap.xml");
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) => /\/pigeon\/category\/[^/]+\/[^/]+\/[^/]+$/.test(u));
  console.log(`harvest: ${pages.length} product pages`);

  const res = await pool(pages, 4, 120, async (url, i) => {
    if (i % 80 === 0) console.log(`  ${i}/${pages.length}`);
    try {
      const h = await get(url);
      const seg = h.includes("product_info")
        ? h.slice(h.indexOf("product_info"), h.indexOf("product_info") + 9000)
        : h;
      const sl = SLIDES.exec(h);
      const imgs = sl
        ? [...sl[1].matchAll(IMG)]
            .filter((m) => m[1].includes("/storage/products/"))
            .map((m) => ({ src: "https://www.stovekraft.com" + m[1], alt: m[2] }))
        : [];
      const cover = imgs.find((x) => /cover/i.test(x.alt)) ?? imgs[0] ?? null;
      const parts = url.split("/");
      return {
        url,
        slug: parts.at(-1),
        category: parts.at(-2),
        department: parts.at(-3),
        name: H1.exec(seg) ? decode(H1.exec(seg)[1]) : null,
        code: CODE.exec(seg)?.[1] ?? null,
        siblings: [...seg.matchAll(SIB)].map((m) => ({ label: decode(m[1]), code: m[2] })),
        cover: cover?.src ?? null,
      };
    } catch (e) {
      return { url, error: String(e.message ?? e) };
    }
  });
  writeFileSync(cachePath, JSON.stringify(res, null, 1));
  return res;
}

// --- 2. DB ------------------------------------------------------------------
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
        `&products.brands.slug=eq.pigeon&limit=1000&offset=${off}`,
    );
    rows.push(...page);
    if (page.length < 1000) break;
  }
  return rows
    .filter((r) => r.products?.brands?.slug === "pigeon")
    .map((r) => ({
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
  // --from-git: judge "before" against the committed manifest, so the report survives a re-run after wiring in.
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

// --- matching helpers (ported from scripts/brand-image-sync/2-match.py) -----
const UNIT = {
  l: "l",
  litre: "l",
  litres: "l",
  liter: "l",
  ltr: "l",
  ml: "ml",
  cm: "cm",
  mm: "mm",
  inch: "in",
  inches: "in",
  in: "in",
  w: "w",
  watt: "w",
};
function sizes(text) {
  const out = {};
  for (const [, num, unit] of (text ?? "")
    .toLowerCase()
    .replace(/"/g, " inch ")
    .matchAll(/(\d+(?:\.\d+)?)\s*([a-z]+)/g)) {
    const u = UNIT[unit];
    if (u) (out[u] ??= new Set()).add(parseFloat(num));
  }
  return out;
}
const sizeConflict = (a, b) =>
  Object.keys(a).some((u) => b[u] && ![...a[u]].some((x) => b[u].has(x)));
const isCombo = (t) =>
  /\b(combo|set|combination|nested|pack of)\b/i.test(t ?? "") || (t ?? "").includes("+");
const COLOURS = [
  "red",
  "blue",
  "green",
  "yellow",
  "pink",
  "purple",
  "orange",
  "black",
  "white",
  "grey",
  "gray",
  "maroon",
  "navy",
  "olive",
  "coral",
  "brown",
  "silver",
  "gold",
  "peach",
  "teal",
  "beige",
  "cream",
  "wine",
  "mint",
  "lavender",
  "steel",
];
const STOP = new Set([
  "pigeon",
  "set",
  "of",
  "pack",
  "pcs",
  "pc",
  "with",
  "and",
  "the",
  "ml",
  "ltr",
  "l",
  "cm",
  "mm",
  "piece",
  "series",
]);

function pageFamilyOf(p) {
  return [p.code, ...p.siblings.map((s) => s.code)].filter(Boolean);
}

// --- main -------------------------------------------------------------------
const pages = (await harvest()).filter((p) => !p.error && p.cover && p.name);
const allPages = pages.length;
const variants = await loadVariants();
const resolve = currentImageResolver();
console.log(`pages with cover: ${allPages} | pigeon variants: ${variants.length}`);

// code -> pages (a code can sit on more than one page: stovekraft's own data bug)
const byCode = new Map();
for (const p of pages)
  for (const c of pageFamilyOf(p))
    (byCode.get(norm(c)) ?? byCode.set(norm(c), []).get(norm(c))).push(p);
const variantByCode = new Map(variants.map((v) => [norm(v.code), v]));

const matches = []; // {variant, page, rule}
const rejected = new Map(); // code -> reason

for (const v of variants) {
  // Ayush is a discontinued line (not on stovekraft.com); its codes now point at unrelated Glasstop pages.
  if (/^ayush\b/i.test(v.name)) continue;
  const code = norm(v.code);
  const vtext = `${v.name} ${v.size ?? ""}`;
  let hit = null;
  const cands = code ? (byCode.get(code) ?? []) : [];

  if (cands.length) {
    const uniq = [...new Map(cands.map((p) => [p.url, p])).values()];
    // A page that IS this code beats a page that merely lists it as a sibling size.
    const own = uniq.filter((p) => norm(p.code) === code);
    const pickFrom = own.length ? own : uniq;
    let page = pickFrom.length === 1 ? pickFrom[0] : null;
    if (!page) {
      // Same code on several pages: take the one whose title shares the most words, only if it clearly wins.
      const vw = new Set(words(v.name).filter((w) => !STOP.has(w)));
      const scored = pickFrom
        .map((p) => [p, words(p.name).filter((w) => vw.has(w)).length])
        .sort((a, b) => b[1] - a[1]);
      if (scored[0][1] > (scored[1]?.[1] ?? -1)) page = scored[0][0];
      else rejected.set(v.code, "code appears on several stovekraft pages");
    }
    if (page) {
      const primary = norm(page.code) === code;
      let ok = true;
      if (!primary) {
        // Sibling size sharing the page's cover: not safe across colours.
        const label = page.siblings.find((s) => norm(s.code) === code)?.label ?? "";
        if (COLOURS.some((c) => label.toLowerCase().includes(c))) ok = false;
        const pv = variantByCode.get(norm(page.code));
        if (v.color && pv?.color && norm(v.color) !== norm(pv.color)) ok = false;
        if (v.color && !pv) ok = false;
      }
      if (isCombo(v.name) !== isCombo(page.name)) ok = false;
      if (ok) hit = { page, rule: primary ? "A code" : "A code (sibling size)" };
      else if (!rejected.has(v.code))
        rejected.set(v.code, "sibling code but colour/combo differs from the page's photo");
    }
  }

  if (!hit) {
    const vsz = sizes(vtext);
    const vw = words(v.name).filter((w) => !STOP.has(w) && !/^\d+$/.test(w));
    if (vw.length >= 2) {
      const named = pages.filter((p) => {
        const pw = new Set(words(p.name));
        const psz = sizes(p.name);
        return (
          vw.every((w) => pw.has(w)) &&
          isCombo(p.name) === isCombo(v.name) &&
          !sizeConflict(vsz, psz) &&
          (Object.keys(vsz).length === 0 || Object.keys(psz).some((u) => vsz[u]))
        );
      });
      // Only when exactly one page fits — otherwise it's a guess.
      if (named.length === 1) hit = { page: named[0], rule: "B title+size" };
    }
  }
  if (hit) matches.push({ v, ...hit });
}

// Which matches actually change anything?
const isStudio = (path) => path && /\/pigeon\/[^/]+\.webp$/.test(path);
const todo = [];
for (const m of matches) {
  const cur = resolve(m.v);
  const curIsOfficialWebp = isStudio(cur) && !cur.includes("-");
  m.current = cur;
  // Fill gaps; replace catalogue-scan jpgs; keep anything already a sourced webp or a Supabase-hosted photo.
  if (!cur) m.action = "fill";
  else if (/\.(jpe?g|png)$/i.test(cur) && cur.startsWith("/images/")) m.action = "replace";
  else m.action = "keep";
  if (m.action !== "keep") todo.push(m);
  void curIsOfficialWebp;
}
console.log(
  `matched ${matches.length} variants -> fill ${todo.filter((m) => m.action === "fill").length}, replace ${todo.filter((m) => m.action === "replace").length}, keep ${matches.filter((m) => m.action === "keep").length}`,
);

// --- 3. images --------------------------------------------------------------
// Group by cover image: one file per official photo.
const byCover = new Map();
for (const m of todo)
  (byCover.get(m.page.cover) ?? byCover.set(m.page.cover, []).get(m.page.cover)).push(m);

mkdirSync(OUT_DIR, { recursive: true });
const written = new Map(); // cover -> public path
const failures = [];
const covers = [...byCover.keys()];
if (ARGS.has("--no-write")) {
  // Report-only: trust photos already on disk.
  for (const [cover, group] of byCover) {
    const primary = group.find((m) => norm(m.page.code) === norm(m.v.code)) ?? group[0];
    if (existsSync(join(OUT_DIR, `${primary.v.code}.webp`)))
      written.set(cover, `/images/products/pigeon/${primary.v.code}.webp`);
  }
} else {
  await pool(covers, 4, 100, async (cover, i) => {
    const group = byCover.get(cover);
    // The photo is filed under the page's own product code when it exists in the DB, else the first variant's code.
    const primary = group.find((m) => norm(m.page.code) === norm(m.v.code)) ?? group[0];
    const file = `${primary.v.code}.webp`;
    try {
      const raw = await get(cover, true);
      writeFileSync(join(OUT_DIR, file), await processImage(raw));
      written.set(cover, `/images/products/pigeon/${file}`);
    } catch (e) {
      failures.push({ cover, code: primary.v.code, error: String(e.message ?? e) });
    }
    if (i % 40 === 0) console.log(`  images ${i}/${covers.length}`);
  });
}

// Family map: variants whose file is NOT their own code (shared studio photo).
const families = {};
for (const [cover, group] of byCover) {
  const path = written.get(cover);
  if (!path) continue;
  const own = new Set(group.filter((m) => path.endsWith(`/${m.v.code}.webp`)).map((m) => m.v.code));
  const shared = group.filter((m) => !own.has(m.v.code));
  if (!shared.length) continue;
  families[group[0].page.slug] = {
    page: group[0].page.url,
    image: path,
    source: cover,
    codes: shared.map((m) => m.v.code),
  };
}
// Merge with the committed map: once photos are wired in, a re-run sees "nothing to do" and must not drop them.
const mapPath = join(root, "scripts/family-image-map.json");
const previous = existsSync(mapPath)
  ? (JSON.parse(readFileSync(mapPath, "utf8")).families ?? {})
  : {};
Object.assign(previous, families);
writeFileSync(
  mapPath,
  JSON.stringify(
    {
      _about:
        "Sibling sizes that share one official Stovekraft studio photo. Read by build-image-manifest.mjs.",
      families: previous,
    },
    null,
    2,
  ) + "\n",
);

// --- 4. report --------------------------------------------------------------
const finalPathFor = (m) => {
  const p = written.get(m.page.cover);
  return p ?? null;
};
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
      (matchedCodes.has(v.code) ? "download failed" : "no stovekraft.com match (code or title)"),
  }));
const knownCodes = new Set(variants.map((v) => norm(v.code)));
const newOnSite = pages
  .filter((p) => pageFamilyOf(p).every((c) => !knownCodes.has(norm(c))))
  .map((p) => ({ code: p.code, name: p.name, url: p.url }));

writeFileSync(
  join(root, "scripts/pigeon-unmatched.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      note: "Active Pigeon variants still without a photo. hasValidProductImage() hides a family while none of its variants has one.",
      stillMissing: unmatched,
      onStovekraftButNotInCatalogue: newOnSite,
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
  `<figure><div class="pair"><div><img loading="lazy" src="${esc(m.current ? ".." + "/public" + m.current : "")}" alt=""><small>before</small></div>` +
  `<div><img loading="lazy" src="${esc(finalPathFor(m) ? "../public" + finalPathFor(m) : m.page.cover)}" alt=""><small>after</small></div></div>` +
  `<figcaption><b>${esc(m.v.name)}</b> ${esc(m.v.size)}<br><code>${esc(m.v.code)}</code> · ${esc(m.rule)} · ${esc(m.action)}<br><a href="${esc(m.page.url)}">${esc(m.page.name)}</a></figcaption></figure>`;
writeFileSync(
  join(root, "scripts/pigeon-review.html"),
  `<!doctype html><meta charset="utf-8"><title>Pigeon official image sync</title>
<style>body{font:14px system-ui;margin:20px;background:#fafafa}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
figure{margin:0;background:#fff;border:1px solid #ddd;border-radius:10px;padding:10px}.pair{display:flex;gap:8px}.pair div{flex:1;text-align:center}
img{width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border:1px solid #eee}small{color:#888}figcaption{margin-top:8px;font-size:12px}</style>
<h1>Pigeon official image sync</h1><p>${todo.length} variants changed (${todo.filter((m) => m.action === "fill").length} filled, ${todo.filter((m) => m.action === "replace").length} replaced). ${unmatched.length} active variants still without a photo.</p>
<div class="grid">${todo.map(card).join("\n")}</div>`,
);

console.log(
  `\nwritten ${written.size} photos | families ${Object.keys(families).length} | failures ${failures.length}`,
);
console.log(
  `still missing (active): ${unmatched.length} | on stovekraft but not in catalogue: ${newOnSite.length}`,
);

if (ARGS.has("--debug")) {
  const by = {};
  for (const m of matches) (by[m.rule] ??= []).push(m);
  for (const [r, l] of Object.entries(by)) {
    console.log(`\n== ${r}: ${l.length}`);
    for (const m of l.filter((x) => x.action !== "keep").slice(0, r.startsWith("B") ? 40 : 12))
      console.log(
        `  ${m.v.code} | ${m.v.name} ${m.v.size ?? ""} | ${m.v.color ?? ""} => ${m.page.name} [${m.page.code}] (${m.action})`,
      );
  }
}
