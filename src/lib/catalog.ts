import { supabase } from "@/integrations/supabase/client";
import { groupCatalogVariants } from "@/lib/variant-grouping";
import { resolveProductImage } from "@/components/store/ProductImage";

export type CatalogVariant = {
  id: string;
  sku_id: string;
  variant_code: string | null;
  capacity_or_size: string | null;
  color: string | null;
  mrp: number;
  selling_price: number;
  stock_qty: number;
  pack_or_carton_qty: number | null;
  image_url: string | null;
  created_at: string;
  discount_pct: number;
  product_id: string;
  product_name: string;
  product_slug: string;
  description: string | null;
  /** Scalar spec values, plus a `features` array of bullet points sourced
   *  from the manufacturer's page. */
  specifications: Record<string, string | string[]> | null;
  is_active: boolean;
  /** Sourcing state for the resolved photo: `verified` (has a real photo),
   *  `variant_shared` (shares a sibling's photo), `missing` / `needs_shoot`
   *  (no safe photo exists) or `needs_recrop` (current photo is wrong/unusable
   *  — e.g. multi-product exploded shot, full-bleed, no isolating background).
   *  The last three are excluded from every storefront listing query below. */
  image_status: string | null;
  brand_id: string;
  brand_name: string;
  brand_slug: string;
  color_hex: string;
  light_color_hex: string;
  category_id: string | null;
  category_name: string | null;
  category_slug: string | null;
  /** Real average from `reviews`, rounded to 1 decimal. `null` when the product has no reviews yet. */
  rating: number | null;
  rating_count: number;
};

/**
 * Flipkart-style Main FSN + Variant FSN shape, built on top of the flat
 * `catalog_variants` rows by src/lib/variant-grouping.ts, using the grouping
 * rules verified by scripts/analyze-variant-groups.mjs's dry run (483 groups
 * across 756 active SKUs, 2 unresolved collisions — see reports/variant-groups-preview.json).
 * Additive: fetchShop/fetchProductBySku/fetchSiblings etc. below are untouched,
 * so the existing storefront keeps working on the flat model until it's wired
 * over to this one.
 */
export type ProductVariant = {
  id: string; // catalog_variants.id (uuid) — what cart_items/wishlist_items already key on
  sku: string; // catalog_variants.sku_id — the route param and display code
  label: string; // e.g. "350 ml", "1.5 L", "200 mm", "1.5 L · Blue"
  capacity?: string;
  capacitySortValue?: number;
  color?: string;
  packSize: number;
  pricing: {
    mrp: number;
    sellingPrice: number;
    discountPercent: number;
    currency: "INR";
  };
  inventory: {
    status: "in_stock" | "low_stock" | "bulk_inquiry" | "out_of_stock";
    dispatchNote: string;
  };
  media: {
    primaryImage: string | null;
    gallery: string[];
    /** True when `primaryImage` is a real product photo, not the brand-tinted
     *  name-tile placeholder ProductImage renders for a null image. */
    hasVerifiedImage: boolean;
  };
  /** Real average from `reviews`, carried through from the underlying row.
   *  `undefined` when the product has no reviews yet. */
  rating?: number;
  ratingCount?: number;
  specs: Record<string, string>;
};

export type ProductGroup = {
  groupId: string;
  slug: string;
  brand: "Pigeon" | "Yera" | "Dubblin";
  baseName: string;
  /** Storefront title ("Pigeon Orb 750W 3-Jar Mixer Grinder", "Yera Omega
   *  Stackable Jars"). baseName stays the stored name and keeps driving the
   *  URL slug; use this for anything shown. */
  displayName: string;
  department: string;
  category: string;
  variantAxisLabel: "Capacity" | "Size" | "Pack Size" | "Capacity & Color";
  defaultVariantId: string;
  priceRange: {
    min: number;
    max: number;
  };
  description: {
    summary: string;
    highlights: string[];
  };
  variants: ProductVariant[];
};

/**
 * True when at least one variant in the group resolves to a real product
 * photo (not the brand-tinted name-tile placeholder). Used to keep the
 * catalogue JSON/TS data intact (nothing is deleted) while excluding
 * unphotographed products from customer-facing listings, counts and search —
 * see `filterListableGroups` below for where this actually gets applied.
 */
export function hasValidProductImage(group: ProductGroup): boolean {
  return group.variants.some((v) => v.media.hasVerifiedImage);
}

/**
 * Listing-surface guard: homepage, /shop grid (and its facet counts),
 * /department and /brand pages, and header search all read through this
 * before rendering, so an unphotographed product never shows a broken/
 * placeholder block on any of them. Product detail pages, cart and
 * wishlist deliberately do NOT filter through this — a product already in
 * someone's cart must still resolve.
 */
export function filterListableGroups(groups: ProductGroup[]): ProductGroup[] {
  return groups.filter(hasValidProductImage);
}

export type Review = {
  id: string;
  customer_id: string;
  product_id: string;
  order_item_id: string;
  rating: number;
  title: string | null;
  body: string | null;
  created_at: string;
  updated_at: string;
};

export type Brand = {
  id: string;
  name: string;
  slug: string;
  color_hex: string;
  light_color_hex: string;
  tagline: string | null;
  description: string | null;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  brand_id: string | null;
};

// Each property admits `undefined` explicitly: callers build this object with
// ternaries that yield `undefined`, which `exactOptionalPropertyTypes: true`
// rejects against a bare `?:`.
export type ShopFilters = {
  brands?: string[] | undefined;
  categories?: string[] | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
  minRating?: number | undefined;
  minDiscount?: number | undefined;
  q?: string | undefined;
  sort?: string | undefined;
  page?: number | undefined;
};

export const PAGE_SIZE = 24;

export async function fetchBrands(): Promise<Brand[]> {
  const { data, error } = await supabase
    .from("brands")
    .select("id,name,slug,color_hex,light_color_hex,tagline,description")
    .order("sort_order");
  if (error) throw error;
  return (data ?? []) as Brand[];
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id,name,slug,brand_id")
    .order("name");
  if (error) throw error;
  return (data ?? []) as Category[];
}

const SELECT = "*";

/**
 * Variants whose CURRENT resolved photo is confirmed actively wrong — a
 * multi-product exploded shot, a colour/size mismatch, a full-bleed photo
 * with no isolating background, etc. (`image_status = 'needs_recrop'`).
 *
 * This is deliberately NOT used to catch "no photo at all": `image_status`
 * ('missing' / 'needs_shoot') is a point-in-time sourcing label in Supabase
 * that goes stale the moment a photo is added to the local image manifest
 * without a matching Supabase write (see scripts/build-image-manifest.mjs
 * and project history — PR #16/#17 added hundreds of local photos this way).
 * Whether a variant actually has NO photo is already correctly computed live
 * from the manifest via `media.hasVerifiedImage` / `hasValidProductImage` /
 * `filterListableGroups` below — that's the reliable signal, not this column.
 * `needs_recrop` is different: it means a photo DOES resolve (so
 * `hasVerifiedImage` is true) but is known to be the wrong one, which only a
 * deliberate manual flag like this can catch.
 */
const CONFIRMED_WRONG_IMAGE_STATUSES = ["needs_recrop"] as const;

/** Applies the `image_status` exclusion above to a `catalog_variants` query builder. */
function excludeConfirmedWrongImages<T extends { or: (filter: string) => T }>(query: T): T {
  return query.or(
    `image_status.is.null,image_status.not.in.(${CONFIRMED_WRONG_IMAGE_STATUSES.join(",")})`,
  );
}

/**
 * Variant count per category slug, for the department landing pages.
 *
 * Supabase's REST API has no GROUP BY, and an RPC for this would be a schema
 * change. Selecting a single column across the whole catalogue is ~920 short
 * strings, so counting client-side is cheaper than it looks — and React Query
 * caches the result for the session.
 */
export async function fetchCategoryCounts(): Promise<Record<string, number>> {
  const { data, error } = await excludeConfirmedWrongImages(
    supabase.from("catalog_variants").select("category_slug").eq("is_active", true),
  );
  if (error) throw error;

  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    const slug = (row as { category_slug: string | null }).category_slug;
    if (slug) counts[slug] = (counts[slug] ?? 0) + 1;
  }
  return counts;
}

export async function fetchShop(filters: ShopFilters) {
  let query = excludeConfirmedWrongImages(
    supabase.from("catalog_variants").select(SELECT, { count: "exact" }).eq("is_active", true),
  );

  if (filters.brands?.length) query = query.in("brand_slug", filters.brands);
  if (filters.categories?.length) query = query.in("category_slug", filters.categories);
  if (filters.minPrice != null) query = query.gte("selling_price", filters.minPrice);
  if (filters.maxPrice != null) query = query.lte("selling_price", filters.maxPrice);
  if (filters.minRating != null) query = query.gte("rating", filters.minRating);
  if (filters.minDiscount != null) query = query.gte("discount_pct", filters.minDiscount);
  if (filters.q) query = query.ilike("product_name", `%${filters.q}%`);

  switch (filters.sort) {
    case "price_asc":
      query = query.order("selling_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("selling_price", { ascending: false });
      break;
    case "discount":
      query = query.order("discount_pct", { ascending: false });
      break;
    case "rating":
      // Products with no reviews yet have rating = NULL — sink them to the
      // bottom rather than letting Postgres's default NULLS FIRST (for DESC)
      // put unrated products ahead of a genuine 5-star item.
      query = query.order("rating", { ascending: false, nullsFirst: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }
  query = query.order("sku_id", { ascending: true });

  const page = filters.page ?? 1;
  const from = (page - 1) * PAGE_SIZE;
  const { data, error, count } = await query.range(from, from + PAGE_SIZE - 1);
  if (error) throw error;
  return { items: (data ?? []) as CatalogVariant[], total: count ?? 0 };
}

/**
 * Full active catalogue, grouped into ProductGroups. A full scan rather than a
 * filtered query — same precedent as fetchCategoryCounts above: ~756 short
 * rows is cheap client-side, and the group boundaries (parsed base names) only
 * make sense computed over the whole catalogue at once.
 */
export async function fetchProductGroups(): Promise<ProductGroup[]> {
  const { data, error } = await excludeConfirmedWrongImages(
    supabase.from("catalog_variants").select(SELECT).eq("is_active", true),
  );
  if (error) throw error;
  return groupCatalogVariants((data ?? []) as CatalogVariant[], {
    resolveImage: resolveProductImage,
  });
}

export async function fetchProductGroupBySlug(slug: string): Promise<ProductGroup | null> {
  const groups = await fetchProductGroups();
  return groups.find((g) => g.slug === slug) ?? null;
}

/**
 * Client-side typeahead over an already-fetched `ProductGroup[]` (the header
 * search box reuses the same `["product-groups"]` cache every grid page
 * warms, rather than issuing its own query per keystroke).
 */
export function searchProductGroups(
  groups: ProductGroup[],
  query: string,
  limit = 6,
): ProductGroup[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return groups
    .map((group) => {
      const haystack =
        `${group.baseName} ${group.displayName} ${group.brand} ${group.category}`.toLowerCase();
      if (!haystack.includes(q)) return null;
      const rank = group.baseName.toLowerCase().startsWith(q) ? 0 : haystack.startsWith(q) ? 1 : 2;
      return { group, rank };
    })
    .filter((entry): entry is { group: ProductGroup; rank: number } => entry !== null)
    .sort((a, b) => a.rank - b.rank || a.group.baseName.localeCompare(b.group.baseName))
    .slice(0, limit)
    .map((entry) => entry.group);
}

/**
 * Curation guardrail for a homepage shelf: keeps only `ProductGroup`s whose
 * default variant has a real, resolvable photo (`media.hasVerifiedImage`,
 * not the brand-tinted name-tile placeholder), drops repeats of the same
 * `primaryImage`, and ranks the rest by real rating data carried through
 * from the underlying rows — so a shelf never shows a broken box, the same
 * picture twice, or a worse-rated item ahead of a better one.
 */
export function curateGroupsForShelf(groups: ProductGroup[], limit: number): ProductGroup[] {
  const defaultVariantOf = (g: ProductGroup) =>
    g.variants.find((v) => v.id === g.defaultVariantId) ?? g.variants[0];

  const ranked = groups
    .map((g) => ({ group: g, variant: defaultVariantOf(g) }))
    .filter(
      (entry): entry is { group: ProductGroup; variant: NonNullable<typeof entry.variant> } =>
        entry.variant != null && entry.variant.media.hasVerifiedImage === true,
    )
    .sort(
      (a, b) =>
        (b.variant.rating ?? 0) - (a.variant.rating ?? 0) ||
        (b.variant.ratingCount ?? 0) - (a.variant.ratingCount ?? 0),
    );

  const seenImages = new Set<string>();
  const curated: ProductGroup[] = [];
  for (const { group, variant } of ranked) {
    const image = variant.media.primaryImage;
    if (!image || seenImages.has(image)) continue;
    seenImages.add(image);
    curated.push(group);
    if (curated.length >= limit) break;
  }
  return curated;
}

export async function fetchRail(kind: "deals" | "bestsellers" | "new", limit = 12) {
  let query = excludeConfirmedWrongImages(
    supabase.from("catalog_variants").select(SELECT).eq("is_active", true).gt("stock_qty", 0),
  );
  if (kind === "deals") query = query.order("discount_pct", { ascending: false });
  else if (kind === "bestsellers") query = query.order("rating_count", { ascending: false });
  else query = query.order("created_at", { ascending: false });
  const { data, error } = await query.limit(limit);
  if (error) throw error;
  return (data ?? []) as CatalogVariant[];
}

/**
 * Candidate "hero" variants for one brand, best first.
 *
 * Returns a pool rather than a single row because whether a variant actually
 * renders a photo depends on the generated image manifest, which lives in the
 * UI layer and is invisible to Postgres. The caller picks the first candidate
 * that resolves to an image.
 */
export async function fetchBrandBest(brandSlug: string, limit = 24) {
  let query = excludeConfirmedWrongImages(
    supabase
      .from("catalog_variants")
      .select(SELECT)
      .eq("is_active", true)
      .eq("brand_slug", brandSlug)
      .gt("stock_qty", 0),
  );
  query = query.order("rating", { ascending: false }).order("rating_count", { ascending: false });
  const { data, error } = await query.limit(limit);
  if (error) throw error;
  return (data ?? []) as CatalogVariant[];
}

export async function fetchProductBySku(sku: string) {
  const { data, error } = await supabase
    .from("catalog_variants")
    .select(SELECT)
    .eq("sku_id", sku)
    .maybeSingle();
  if (error) throw error;
  return data as CatalogVariant | null;
}

export async function fetchSiblings(productId: string) {
  const { data, error } = await supabase
    .from("catalog_variants")
    .select(SELECT)
    .eq("product_id", productId)
    .order("selling_price");
  if (error) throw error;
  return (data ?? []) as CatalogVariant[];
}

export async function fetchRelated(categorySlug: string | null, excludeProductId: string) {
  if (!categorySlug) return [];
  const { data, error } = await supabase
    .from("catalog_variants")
    .select(SELECT)
    .eq("category_slug", categorySlug)
    .neq("product_id", excludeProductId)
    .limit(10);
  if (error) throw error;
  return (data ?? []) as CatalogVariant[];
}

export async function fetchVariantsByIds(ids: string[]) {
  if (!ids.length) return [];
  const { data, error } = await supabase.from("catalog_variants").select(SELECT).in("id", ids);
  if (error) throw error;
  return (data ?? []) as CatalogVariant[];
}

export async function fetchReviews(productId: string) {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Review[];
}

export async function fetchMyReview(productId: string, customerId: string) {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", productId)
    .eq("customer_id", customerId)
    .maybeSingle();
  if (error) throw error;
  return data as Review | null;
}

/**
 * The order_item that would back a new review for this product by this
 * customer: a delivered order_item for the product, chosen arbitrarily when
 * more than one qualifies. `undefined` when the customer hasn't bought this
 * product or it hasn't been delivered yet — RLS enforces the same rule
 * server-side, this is only for deciding whether to show the review form.
 */
export async function fetchReviewEligibility(
  productId: string,
  customerId: string,
): Promise<string | undefined> {
  const { data, error } = await supabase
    .from("order_items")
    .select("id, orders!inner(status,customer_id), product_variants!inner(product_id)")
    .eq("orders.customer_id", customerId)
    .eq("orders.status", "delivered")
    .eq("product_variants.product_id", productId)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data?.id;
}

export async function submitReview(input: {
  productId: string;
  customerId: string;
  orderItemId: string;
  rating: number;
  title: string | null;
  body: string | null;
}) {
  const { error } = await supabase.from("reviews").insert({
    product_id: input.productId,
    customer_id: input.customerId,
    order_item_id: input.orderItemId,
    rating: input.rating,
    title: input.title,
    body: input.body,
  });
  if (error) throw error;
}

export async function updateReview(
  reviewId: string,
  input: { rating: number; title: string | null; body: string | null },
) {
  const { error } = await supabase.from("reviews").update(input).eq("id", reviewId);
  if (error) throw error;
}
