/**
 * Display-layer copy clean-up for Yera (yera.com) products: titles, feature
 * bullets and overview text. Pure functions, no imports, so the bare
 * `node --test` runner can load it. Stored names are untouched, so URL slugs
 * (which derive from the stored name) never change.
 */

const ACRONYMS: Record<string, string> = {
  bpa: "BPA",
  uv: "UV",
  led: "LED",
  isi: "ISI",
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
 * Storefront title for a Yera product family: "Yera <name>", pluralized and with
 * the official pack count folded in when every variant in the group ships as a
 * set ("Omega Stackable Jar" + packSize 2 -> "Yera Omega Stackable Jars"). The
 * capacity itself is NOT part of this string — it comes from the variant label
 * — so it can never appear twice.
 */
export function displayName(brand: string, baseName: string, packSize: number): string {
  if (brand !== "Yera") return baseName;
  let name = baseName.replace(/\s+/g, " ").trim();
  if (packSize > 1) name = pluralizeTrailingNoun(name);
  return /^yera\b/i.test(name) ? name : `Yera ${name}`;
}

/** Suffix after the name for the active variant: "580 ml · Set of 2". "Standard"
 *  (no real axis) is never shown. */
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

/** Full H1: "Yera Omega Stackable Jars — 580 ml · Set of 2". */
export function titleWithVariant(name: string, label: string): string {
  const suffix = variantSuffix(name, label);
  return suffix ? `${name} — ${suffix}` : name;
}

/** Feature bullet: proper Title Case (minor words lower, acronyms upper), no stray asterisks. */
export function cleanBullet(text: string): string {
  let t = text.replace(/\*+/g, "").replace(/\s+/g, " ").trim();
  let first = true;
  t = t.replace(/[A-Za-z][A-Za-z']*/g, (w, offset: number) => {
    const lower = w.toLowerCase();
    const isFirst = first && offset === 0;
    first = false;
    if (ACRONYMS[lower]) return ACRONYMS[lower]!;
    if (!isFirst && MINOR.has(lower)) return lower;
    if (/[A-Z].*[A-Z]/.test(w.slice(1)) || (w !== lower && w === w.toUpperCase() && w.length > 1))
      return w;
    return w.charAt(0).toUpperCase() + lower.slice(1);
  });
  return t;
}

/** De-duplicated, cleaned bullets, in their original order. */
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
  return out;
}

/** Overview: trims stray asterisks/whitespace left over from the source copy. */
export function cleanOverview(text: string): string {
  return text.replace(/\*+/g, "").replace(/\s+/g, " ").trim();
}

/** Rows that duplicate the PDP's own "Model / SKU" line. */
export const isModelRow = (key: string) =>
  /^model(\s*(code|no\.?|number))?(\s*\/\s*sku)?$/i.test(key.trim());
