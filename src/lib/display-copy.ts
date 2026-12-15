/**
 * Display-layer copy clean-up for Pigeon (Stovekraft) and Yera (yera.com) products:
 * titles, feature bullets, overview text and derived spec rows. Pure functions, no
 * imports, so the bare `node --test` runner can load it. Stored names are untouched,
 * so URL slugs (which derive from the stored name) never change.
 */

const ACRONYMS: Record<string, string> = {
  abs: "ABS",
  isi: "ISI",
  ss: "SS",
  led: "LED",
  bldc: "BLDC",
  pu: "PU",
  ib: "IB",
  otg: "OTG",
  bpa: "BPA",
  uv: "UV",
  usb: "USB",
  rpm: "RPM",
  ptc: "PTC",
  epc: "EPC",
  dx: "DX",
  sdx: "SDX",
  sabaf: "SABAF",
  hob: "Hob",
  ha: "HA",
};
const MINOR = new Set([
  "of",
  "for",
  "with",
  "to",
  "and",
  "in",
  "on",
  "a",
  "an",
  "the",
  "or",
  "at",
  "by",
]);

/** Anodized -> Anodised, so spelling is consistent across titles, intros and bullets. */
export function ukSpelling(text: string): string {
  return text.replace(/\bAnodized\b/g, "Anodised").replace(/\banodized\b/g, "anodised");
}

// Product-type noun per category, added only when the stored name does not already say it.
const TYPE_BY_CATEGORY: { category: RegExp; noun: string; has: RegExp }[] = [
  {
    category: /^pressure cookers$/i,
    noun: "Pressure Cooker",
    has: /cooker|lid|combo|combi|kit|pan\b|set\b/i,
  },
  { category: /^mixer grinders/i, noun: "Mixer Grinder", has: /grinder|blender|juicer|mixer/i },
  { category: /^chimneys$/i, noun: "Chimney", has: /chimney/i },
  { category: /^induction cooktops$/i, noun: "Induction Cooktop", has: /cooktop|hob|stove/i },
  { category: /^air fryers$/i, noun: "Air Fryer", has: /air fryer|orbitron/i },
  { category: /^rice cookers$/i, noun: "Rice Cooker", has: /cooker/i },
  { category: /^water bottles/i, noun: "Water Bottle", has: /bottle|flask|cup|hydra|bullet/i },
  { category: /^gas cooktops/i, noun: "Gas Cooktop", has: /cooktop|hob|stove/i },
];

/** "3 Jar" -> "3-Jar", "4 Burner" -> "4-Burner" (hyphenated compound modifiers). */
function hyphenateCounts(name: string): string {
  return name.replace(/\b(\d+) (Jar|Burner|Plate)(s?)\b/g, (m, n, unit, s) =>
    unit === "Plate" ? m : `${n}-${unit}${s}`,
  );
}

/** Plural form of the trailing product-type noun, for "Set of N" titles. Only
 *  covers nouns that actually appear as Yera's final word — unknown nouns are
 *  left singular rather than guessed. */
const PLURALS: Record<string, string> = {
  jar: "Jars",
  bowl: "Bowls",
  tumbler: "Tumblers",
  mug: "Mugs",
  cup: "Cups",
  glass: "Glasses",
  set: "Sets",
  bottle: "Bottles",
  jug: "Jugs",
};

/** "Mug/Cup" -> "Mugs/Cups": pluralize every slash-joined alternative. */
function pluralizeTrailingNoun(name: string): string {
  const trimmed = name.trim();
  const lastSpace = trimmed.lastIndexOf(" ");
  const head = lastSpace === -1 ? "" : trimmed.slice(0, lastSpace + 1);
  const tail = lastSpace === -1 ? trimmed : trimmed.slice(lastSpace + 1);
  const alts = tail.split("/");
  const plural = alts.map((w) => PLURALS[w.toLowerCase()]).filter(Boolean);
  if (plural.length !== alts.length) return name; // an unknown noun — don't guess
  return `${head}${plural.join("/")}`;
}

/**
 * Storefront title for a product family.
 * - Pigeon: "Pigeon <series> <type>". The capacity is NOT part of this string (it
 *   comes from the variant label), so it can never appear twice.
 * - Yera: "Yera <name>", pluralized and with the official pack count folded in
 *   when every variant in the group ships as a set ("Omega Stackable Jar" +
 *   packSize 2 -> "Yera Omega Stackable Jars"). Same no-duplicate-capacity rule.
 * - Any other brand: the stored base name, unchanged.
 */
export function displayName(
  brand: string,
  baseName: string,
  categoryName: string | null,
  packSize: number,
): string {
  if (brand === "Pigeon") {
    let name = ukSpelling(baseName).replace(/^HA\b/, "Hard Anodised").replace(/\s+/g, " ").trim();
    name = hyphenateCounts(name);
    const rule = TYPE_BY_CATEGORY.find((r) => categoryName && r.category.test(categoryName));
    if (rule && !rule.has.test(name)) name = `${name} ${rule.noun}`;
    return /^pigeon\b/i.test(name) ? name : `Pigeon ${name}`;
  }
  if (brand === "Yera") {
    let name = baseName.replace(/\s+/g, " ").trim();
    if (packSize > 1) name = pluralizeTrailingNoun(name);
    return /^yera\b/i.test(name) ? name : `Yera ${name}`;
  }
  return baseName;
}

/** Suffix after the name for the active variant. "Standard" (no real axis) is never shown. */
export function variantSuffix(name: string, label: string): string {
  const clean = label.trim();
  if (!clean || /^standard$/i.test(clean)) return "";
  const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const parts = clean
    .split("·")
    .map((p) => p.trim())
    .filter(Boolean);
  const fresh = parts.filter((p) => !squash(name).includes(squash(p)));
  return fresh.length ? fresh.join(" · ") : "";
}

/** Full H1: "Pigeon Titanium Hard Anodised Pressure Cooker — 3 L" or
 *  "Yera Omega Stackable Jars — 580 ml · Set of 2". */
export function titleWithVariant(name: string, label: string): string {
  const suffix = variantSuffix(name, label);
  return suffix ? `${name} — ${suffix}` : name;
}

/** Feature bullet: proper Title Case (minor words lower, acronyms upper), no stray asterisks. */
export function cleanBullet(text: string): string {
  let t = ukSpelling(text).replace(/\*+/g, "").replace(/\s+/g, " ").trim();
  t = t.replace(/\b(\d+)-Years\b/gi, "$1-Year");
  t = t.replace(
    /\b(\d+)-Year Warranty on Manufacturing Defects\b/i,
    "$1-Year Manufacturer Warranty",
  );
  let first = true;
  t = t.replace(/[A-Za-z][A-Za-z']*/g, (w, offset: number) => {
    const lower = w.toLowerCase();
    const isFirst = first && offset === 0;
    first = false;
    if (ACRONYMS[lower]) return ACRONYMS[lower]!;
    if (!isFirst && MINOR.has(lower)) return lower;
    // Leave words that carry their own capitals (iPhone, BLDC, 3-in-1) alone.
    if (/[A-Z].*[A-Z]/.test(w.slice(1)) || (w !== lower && w === w.toUpperCase() && w.length > 1))
      return w;
    return w.charAt(0).toUpperCase() + lower.slice(1);
  });
  return t;
}

/** 4-6 bullets: cleaned, de-duplicated, the warranty line always kept. */
export function cleanBullets(bullets: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const b of bullets) {
    const c = cleanBullet(b);
    const key = c.toLowerCase();
    if (c && !seen.has(key)) {
      seen.add(key);
      out.push(c);
    }
  }
  if (out.length <= 6) return out;
  const warranty = out.find((b) => /warranty/i.test(b));
  const rest = out.filter((b) => b !== warranty);
  return warranty ? [...rest.slice(0, 5), warranty] : rest.slice(0, 6);
}

/** Overview: the first two sentences, UK spelling. */
export function cleanOverview(text: string): string {
  const t = ukSpelling(text).replace(/\*+/g, "").replace(/\s+/g, " ").trim();
  const sentences = t.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) ?? [t];
  return sentences
    .slice(0, 2)
    .map((s) => s.trim())
    .join(" ");
}

/** Spec rows the official page states in its title/bullets, so the table is never emptier than the page. */
export function derivedSpecs(name: string, features: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  const watt = /\b(\d{2,4})\s?W\b/i.exec(name);
  if (watt) out["Wattage"] = `${watt[1]} W`;
  const jars = /\b(\d)[- ]Jars?\b/i.exec(name);
  if (jars) out["Number of Jars"] = jars[1]!;
  const warranty = features
    .map((f) => /(\d+)-Years?\b.*warranty|warranty.*?(\d+)[- ]Years?/i.exec(f))
    .find(Boolean);
  const years = warranty ? (warranty[1] ?? warranty[2]) : undefined;
  if (years) out["Warranty"] = `${years} Year${years === "1" ? "" : "s"}`;
  if (
    /\bIB\b|induction base|induction compatible|induction friendly/i.test(
      `${name} ${features.join(" ")}`,
    )
  ) {
    out["Induction Base"] = "Compatible";
  }
  const material =
    /hard anodised|stainless steel|cast iron|aluminium|tri-?ply|ceramic|borosilicate|glass/i.exec(
      name,
    );
  if (material) out["Material"] = material[0].replace(/\b\w/g, (c) => c.toUpperCase());
  return out;
}

/** Rows that duplicate the PDP's own "Model / SKU" line. */
export const isModelRow = (key: string) =>
  /^model(\s*(code|no\.?|number))?(\s*\/\s*sku)?$/i.test(key.trim());
