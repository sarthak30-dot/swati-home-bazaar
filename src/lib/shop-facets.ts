import type { ProductGroup } from "./catalog";
import { RAIL_DEPARTMENTS, type RailDepartmentSlug } from "./rail-departments.ts";

/**
 * Client-side facet engine over the already-fetched `ProductGroup[]`
 * (`["product-groups"]`), shared by /shop and /department/$slug so both
 * pages filter, count and sort identically.
 */

export type CapacityBandId = "under-500ml" | "500ml-1l" | "1l-plus" | "cookware-sizes";
export type SortId = "relevance" | "price_asc" | "price_desc" | "discount";

export type ShopFilterState = {
  q: string;
  /** Lowercase brand slugs: "pigeon" | "yera" | "dubblin". */
  brands: string[];
  departments: RailDepartmentSlug[];
  /** `categories.slug` values. */
  categories: string[];
  capacity: CapacityBandId | undefined;
  minPrice: number | undefined;
  maxPrice: number | undefined;
  sort: SortId;
};

export function emptyFilterState(): ShopFilterState {
  return {
    q: "",
    brands: [],
    departments: [],
    categories: [],
    capacity: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    sort: "relevance",
  };
}

export const CAPACITY_BANDS: { id: CapacityBandId; label: string }[] = [
  { id: "under-500ml", label: "Under 500 ml" },
  { id: "500ml-1l", label: "500 ml – 1 L" },
  { id: "1l-plus", label: "1 L+" },
  { id: "cookware-sizes", label: "Cookware Sizes" },
];

export type PriceBand = { id: string; label: string; min?: number; max?: number };

// Non-linear for the same reason the old shop.tsx's PRICE_BANDS were: prices
// run far wider than a shopper's mental "cheap/mid/pricey" buckets.
export const PRICE_BANDS: PriceBand[] = [
  { id: "under-299", label: "Under ₹299", max: 299 },
  { id: "300-599", label: "₹300 – ₹599", min: 300, max: 599 },
  { id: "600-1499", label: "₹600 – ₹1,499", min: 600, max: 1499 },
  { id: "1500-plus", label: "₹1,500+", min: 1500 },
];

export const SORTS: { id: SortId; label: string }[] = [
  { id: "relevance", label: "Relevance" },
  { id: "price_asc", label: "Price -- Low to High" },
  { id: "price_desc", label: "Price -- High to Low" },
  { id: "discount", label: "Biggest Discount" },
];

export const BRAND_OPTIONS: { slug: string; name: string }[] = [
  { slug: "pigeon", name: "Pigeon" },
  { slug: "yera", name: "Yera" },
  { slug: "dubblin", name: "Dubblin" },
];

/** All non-empty variant model/SKU codes in a group, lowercased, for search. */
function modelCodes(group: ProductGroup): string[] {
  return group.variants.map((v) => v.sku.toLowerCase());
}

function searchHaystack(group: ProductGroup): string {
  return `${group.baseName} ${group.brand} ${group.category} ${modelCodes(group).join(" ")}`.toLowerCase();
}

/**
 * Matches each word of the query against brand + title + model code +
 * category combined, so a multi-word search like "Dubblin Modern" (brand word
 * + title word, in either order) finds the product even though no single
 * field contains the whole phrase.
 */
function matchesQuery(group: ProductGroup, q: string): boolean {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = searchHaystack(group);
  return words.every((word) => haystack.includes(word));
}

function matchesBrands(group: ProductGroup, brands: string[]): boolean {
  return brands.length === 0 || brands.includes(group.brand.toLowerCase());
}

function matchesDepartments(group: ProductGroup, departments: RailDepartmentSlug[]): boolean {
  if (departments.length === 0) return true;
  return RAIL_DEPARTMENTS.filter((d) => departments.includes(d.slug)).some((d) =>
    d.categorySlugs.includes(group.category),
  );
}

function matchesCategories(group: ProductGroup, categories: string[]): boolean {
  return categories.length === 0 || categories.includes(group.category);
}

/** capacitySortValue values of this group's volume-based variants (ml) —
 *  empty for a group whose axis is Size (cookware dimensions) or Pack Size. */
function volumeValues(group: ProductGroup): number[] {
  if (group.variantAxisLabel !== "Capacity" && group.variantAxisLabel !== "Capacity & Color") {
    return [];
  }
  return group.variants.map((v) => v.capacitySortValue).filter((n): n is number => n != null);
}

function matchesCapacity(group: ProductGroup, band: CapacityBandId | undefined): boolean {
  if (!band) return true;
  if (band === "cookware-sizes") return group.variantAxisLabel === "Size";
  const values = volumeValues(group);
  if (values.length === 0) return false;
  if (band === "under-500ml") return values.some((v) => v < 500);
  if (band === "500ml-1l") return values.some((v) => v >= 500 && v <= 1000);
  return values.some((v) => v > 1000); // "1l-plus"
}

/** Overlap, not containment: a family qualifies if ANY of its variants could
 *  fall in the range, same semantics catalog.ts's curateGroupsForShelf value
 *  shelf already uses for "Under ₹499". */
function matchesPrice(
  group: ProductGroup,
  minPrice: number | undefined,
  maxPrice: number | undefined,
): boolean {
  if (minPrice != null && group.priceRange.max < minPrice) return false;
  if (maxPrice != null && group.priceRange.min > maxPrice) return false;
  return true;
}

type FacetKey = "q" | "brands" | "departments" | "categories" | "capacity" | "price";

function matchesAllExcept(group: ProductGroup, f: ShopFilterState, except?: FacetKey): boolean {
  if (except !== "q" && !matchesQuery(group, f.q)) return false;
  if (except !== "brands" && !matchesBrands(group, f.brands)) return false;
  if (except !== "departments" && !matchesDepartments(group, f.departments)) return false;
  if (except !== "categories" && !matchesCategories(group, f.categories)) return false;
  if (except !== "capacity" && !matchesCapacity(group, f.capacity)) return false;
  if (except !== "price" && !matchesPrice(group, f.minPrice, f.maxPrice)) return false;
  return true;
}

export function filterGroups(groups: ProductGroup[], f: ShopFilterState): ProductGroup[] {
  return groups.filter((g) => matchesAllExcept(g, f));
}

function maxDiscount(group: ProductGroup): number {
  return group.variants.reduce((max, v) => Math.max(max, v.pricing.discountPercent), 0);
}

function relevanceRank(group: ProductGroup, needle: string): number {
  const haystack = searchHaystack(group);
  if (haystack.startsWith(needle)) return 0;
  if (group.baseName.toLowerCase().includes(needle)) return 1;
  return 2;
}

export function sortGroups(groups: ProductGroup[], sort: SortId, q: string): ProductGroup[] {
  const arr = [...groups];
  switch (sort) {
    case "price_asc":
      return arr.sort((a, b) => a.priceRange.min - b.priceRange.min);
    case "price_desc":
      return arr.sort((a, b) => b.priceRange.min - a.priceRange.min);
    case "discount":
      return arr.sort((a, b) => maxDiscount(b) - maxDiscount(a));
    default: {
      const needle = q.trim().toLowerCase();
      if (!needle) return arr;
      return arr.sort(
        (a, b) =>
          relevanceRank(a, needle) - relevanceRank(b, needle) ||
          a.baseName.localeCompare(b.baseName),
      );
    }
  }
}

export type FacetOption<T> = { value: T; label: string; count: number };

/** Each facet's option counts are computed with every *other* dimension's
 *  filters applied but not its own — so picking one brand doesn't make the
 *  other two brands disappear from their own section, while an option that
 *  would be empty no matter what else is picked still never appears (the
 *  "zero 0-count options" rule). */
export function brandFacetOptions(
  groups: ProductGroup[],
  f: ShopFilterState,
): FacetOption<string>[] {
  const pool = groups.filter((g) => matchesAllExcept(g, f, "brands"));
  return BRAND_OPTIONS.map((b) => ({
    value: b.slug,
    label: b.name,
    count: pool.filter((g) => g.brand.toLowerCase() === b.slug).length,
  })).filter((o) => o.count > 0);
}

export function departmentFacetOptions(
  groups: ProductGroup[],
  f: ShopFilterState,
): FacetOption<RailDepartmentSlug>[] {
  const pool = groups.filter((g) => matchesAllExcept(g, f, "departments"));
  return RAIL_DEPARTMENTS.map((d) => ({
    value: d.slug,
    label: d.name,
    count: pool.filter((g) => d.categorySlugs.includes(g.category)).length,
  })).filter((o) => o.count > 0);
}

export function categoryFacetOptions(
  groups: ProductGroup[],
  f: ShopFilterState,
  categoryNames: Record<string, string>,
): FacetOption<string>[] {
  const pool = groups.filter((g) => matchesAllExcept(g, f, "categories"));
  const counts = new Map<string, number>();
  for (const g of pool) counts.set(g.category, (counts.get(g.category) ?? 0) + 1);
  return [...counts.entries()]
    .map(([slug, count]) => ({ value: slug, label: categoryNames[slug] ?? slug, count }))
    .filter((o) => o.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function capacityFacetOptions(
  groups: ProductGroup[],
  f: ShopFilterState,
): FacetOption<CapacityBandId>[] {
  const pool = groups.filter((g) => matchesAllExcept(g, f, "capacity"));
  return CAPACITY_BANDS.map((b) => ({
    value: b.id,
    label: b.label,
    count: pool.filter((g) => matchesCapacity(g, b.id)).length,
  })).filter((o) => o.count > 0);
}

export function priceFacetOptions(
  groups: ProductGroup[],
  f: ShopFilterState,
): FacetOption<PriceBand>[] {
  const pool = groups.filter((g) => matchesAllExcept(g, f, "price"));
  return PRICE_BANDS.map((b) => ({
    value: b,
    label: b.label,
    count: pool.filter((g) => matchesPrice(g, b.min, b.max)).length,
  })).filter((o) => o.count > 0);
}

export function activeFilterCount(f: ShopFilterState): number {
  return (
    f.brands.length +
    f.departments.length +
    f.categories.length +
    (f.capacity ? 1 : 0) +
    (f.minPrice != null || f.maxPrice != null ? 1 : 0)
  );
}
