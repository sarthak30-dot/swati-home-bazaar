import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Heart } from "lucide-react";
import { toast } from "sonner";
import {
  curateGroupsForShelf,
  fetchCategories,
  fetchProductBySku,
  fetchProductGroups,
  type ProductGroup,
  type ProductVariant,
} from "@/lib/catalog";
import { departmentForCategory } from "@/lib/departments";
import { ProductImage, brandClass } from "@/components/store/ProductImage";
import { PriceBlock } from "@/components/store/PriceBlock";
import { VariantChip } from "@/components/store/VariantChip";
import { ProductShelf } from "@/components/store/ProductShelf";
import { RatingChip } from "@/components/store/RatingChip";
import { ReviewSection } from "@/components/store/ReviewSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { rupees } from "@/lib/format";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";

const ADDED_FLASH_MS = 1200;

const VARIANT_AXIS_HEADING: Record<string, string> = {
  Capacity: "Capacity",
  Size: "Size",
  "Pack Size": "Pack size",
  "Capacity & Color": "Capacity & colour",
};

type ProductSearch = {
  /** The selected variant's SKU, shallow-synced on every capacity switch
   *  (`?variant=`) so a size selection is itself shareable. */
  variant?: string | undefined;
};

export const Route = createFileRoute("/product/$slug")({
  validateSearch: (search: Record<string, unknown>): ProductSearch => ({
    variant: search["variant"] ? String(search["variant"]) : undefined,
  }),
  // No loader on this route (this app has no SSR data loader anywhere yet —
  // see the JSON-LD note below), so head() only has the raw URL segment to
  // work with, not the resolved product name.
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug} — Swati Enterprises` },
      {
        name: "description",
        content: `Product details, price and availability at Swati Enterprises Delhi.`,
      },
      { property: "og:title", content: `${params.slug} — Swati Enterprises` },
      {
        property: "og:description",
        content: "Genuine stock with brand warranty and fast Delhi delivery.",
      },
    ],
  }),
  component: ProductPage,
});

function findVariantBySkuOrId(group: ProductGroup, value: string): ProductVariant | undefined {
  return group.variants.find((v) => v.sku === value || v.id === value);
}

function ProductPage() {
  const { slug: routeSlug } = Route.useParams();
  const { variant: variantSearch } = Route.useSearch();
  const navigate = useNavigate();
  const { add } = useCart();
  const { isWishlisted, toggle } = useWishlist();

  const { data: productGroups, isLoading: groupsLoading } = useQuery({
    queryKey: ["product-groups"],
    queryFn: fetchProductGroups,
  });

  // Unified routing: `routeSlug` is either a ProductGroup's own canonical
  // slug ("yera-venus-serving-bowl") or a legacy flat SKU every pre-existing
  // internal link still points at ("19003985") — resolve whichever it is.
  const group = useMemo(() => {
    if (!productGroups) return undefined;
    return (
      productGroups.find((g) => g.slug === routeSlug) ??
      productGroups.find((g) => g.variants.some((v) => v.sku === routeSlug))
    );
  }, [productGroups, routeSlug]);

  const isLegacyUrl = group !== undefined && group.slug !== routeSlug;

  // A legacy SKU resolves and renders immediately (so there's no flash of a
  // 404 or a blank page), then canonicalizes in place — same route, same
  // component, `replace: true` so the legacy URL never lands in history and
  // `resetScroll: false` so the shopper's scroll position never jumps.
  useEffect(() => {
    if (!isLegacyUrl || !group) return;
    void navigate({
      to: "/product/$slug",
      params: { slug: group.slug },
      search: { variant: routeSlug },
      replace: true,
      resetScroll: false,
    });
  }, [isLegacyUrl, group, routeSlug, navigate]);

  const activeVariant = useMemo(() => {
    if (!group) return undefined;
    // On a bare legacy URL (no `?variant=` yet — the redirect above adds one),
    // the legacy SKU itself is what should be pre-selected.
    const requested = variantSearch ?? (isLegacyUrl ? routeSlug : undefined);
    const bySearch = requested ? findVariantBySkuOrId(group, requested) : undefined;
    return (
      bySearch ?? group.variants.find((v) => v.id === group.defaultVariantId) ?? group.variants[0]
    );
  }, [group, variantSearch, isLegacyUrl, routeSlug]);

  const selectVariant = (variant: ProductVariant) => {
    if (!group) return;
    void navigate({
      to: "/product/$slug",
      params: { slug: group.slug },
      search: { variant: variant.sku },
      replace: true,
      resetScroll: false,
    });
  };

  const { data: categories } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const categoryName = useMemo(
    () => categories?.find((c) => c.slug === group?.category)?.name,
    [categories, group],
  );
  const dept = group ? departmentForCategory(group.category) : undefined;

  // `product_id` (needed by ReviewSection, keyed on the DB product rather
  // than any one variant) lives only on the flat row, not on ProductGroup/
  // ProductVariant — fetched solely for that, same query fetchProductBySku
  // always used.
  const { data: activeRow } = useQuery({
    queryKey: ["product", activeVariant?.sku],
    enabled: Boolean(activeVariant),
    queryFn: () => fetchProductBySku(activeVariant!.sku),
  });

  const similarGroups = useMemo(() => {
    if (!group || !productGroups) return [];
    const pool = productGroups.filter(
      (g) => g.groupId !== group.groupId && g.department === group.department,
    );
    return curateGroupsForShelf(pool, 6);
  }, [group, productGroups]);

  const [galleryIndex, setGalleryIndex] = useState(0);
  useEffect(() => setGalleryIndex(0), [activeVariant?.id]);

  const [added, setAdded] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(flashTimer.current), []);

  if (groupsLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="aspect-square animate-pulse rounded-xl bg-muted lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <div className="h-6 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-10 w-1/2 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!group || !activeVariant) throw notFound();

  const unavailable = activeVariant.inventory.status === "out_of_stock";
  const bulkOnly = activeVariant.inventory.status === "bulk_inquiry";
  const brandSlug = group.brand.toLowerCase();
  const gallery =
    activeVariant.media.gallery.length > 0
      ? activeVariant.media.gallery
      : activeVariant.media.primaryImage
        ? [activeVariant.media.primaryImage]
        : [];

  const handleAddToCart = async () => {
    if (unavailable || bulkOnly) return;
    await add(activeVariant.id);
    toast.success("Added to cart");
    setAdded(true);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setAdded(false), ADDED_FLASH_MS);
  };

  const handleBuyNow = async () => {
    if (bulkOnly) {
      void navigate({
        to: "/bulk-orders",
        search: { sku: activeVariant.sku, capacity: activeVariant.label },
      });
      return;
    }
    if (unavailable) return;
    await add(activeVariant.id);
    void navigate({ to: "/cart" });
  };

  const specRows: [string, string][] = [
    ["Brand", group.brand],
    ...Object.entries(activeVariant.specs).map(
      ([k, v]) => [k.charAt(0).toUpperCase() + k.slice(1), v] as [string, string],
    ),
    ...(activeVariant.packSize > 1
      ? ([["Pack Size", String(activeVariant.packSize)]] as [string, string][])
      : []),
    ["Model / SKU", activeVariant.sku],
  ];

  return (
    <div className={brandClass(brandSlug)}>
      <ProductJsonLd group={group} variant={activeVariant} />
      <div className="mx-auto max-w-7xl px-4 py-6 pb-24 lg:pb-6">
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left sticky column: gallery + pinned actions */}
          <div className="lg:sticky lg:top-20 lg:col-span-5 lg:self-start">
            <div className="relative rounded-xl border border-border-subtle bg-white p-4">
              <button
                type="button"
                aria-label={
                  isWishlisted(activeVariant.id) ? "Remove from wishlist" : "Add to wishlist"
                }
                onClick={() => toggle(activeVariant.id)}
                className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-border-subtle bg-white/90 hover:bg-canvas"
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    isWishlisted(activeVariant.id)
                      ? "fill-brand-primary text-brand-primary"
                      : "text-ink-muted",
                  )}
                />
              </button>

              <div className="flex gap-3">
                {gallery.length > 1 && (
                  <div className="hidden w-16 shrink-0 flex-col gap-2 lg:flex">
                    {gallery.map((src, i) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setGalleryIndex(i)}
                        className={cn(
                          "aspect-square overflow-hidden rounded-button border-2",
                          i === galleryIndex ? "border-brand-primary" : "border-border-subtle",
                        )}
                      >
                        <img src={src} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="aspect-square overflow-hidden rounded-xl bg-media">
                    <ProductImage
                      name={group.baseName}
                      brandSlug={brandSlug}
                      imageUrl={gallery[galleryIndex] ?? activeVariant.media.primaryImage}
                      {...(activeVariant.capacity !== undefined
                        ? { capacity: activeVariant.capacity }
                        : {})}
                    />
                  </div>
                  {gallery.length > 1 && (
                    <div className="mt-2 flex gap-2 overflow-x-auto lg:hidden">
                      {gallery.map((src, i) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setGalleryIndex(i)}
                          className={cn(
                            "aspect-square w-14 shrink-0 overflow-hidden rounded-button border-2",
                            i === galleryIndex ? "border-brand-primary" : "border-border-subtle",
                          )}
                        >
                          <img src={src} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 hidden grid-cols-2 gap-3 lg:grid">
                <Button
                  type="button"
                  variant="cart"
                  size="lg"
                  disabled={unavailable || bulkOnly}
                  onClick={handleAddToCart}
                >
                  {unavailable ? "Out of stock" : added ? "Added ✓" : "ADD TO CART"}
                </Button>
                <Button
                  type="button"
                  variant="buy"
                  size="lg"
                  disabled={unavailable}
                  onClick={handleBuyNow}
                >
                  BUY NOW / BULK QUOTE
                </Button>
              </div>
              <Link
                to="/bulk-orders"
                search={{ sku: activeVariant.sku, capacity: activeVariant.label }}
                className="mt-3 hidden text-center text-xs font-medium text-ink-muted hover:text-brand-primary hover:underline lg:block"
              >
                Request Wholesale / Bulk Quote
              </Link>
            </div>
          </div>

          {/* Right scrolling column: breadcrumb, title, price, selector, specs */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-xl border border-border-subtle bg-white p-5 md:p-6">
              <nav className="flex flex-wrap items-center gap-1 text-xs text-ink-muted">
                <Link to="/" className="hover:text-brand-primary">
                  Home
                </Link>
                {dept && (
                  <>
                    <span>/</span>
                    <Link
                      to="/department/$slug"
                      params={{ slug: dept.slug }}
                      className="hover:text-brand-primary"
                    >
                      {dept.name}
                    </Link>
                  </>
                )}
                {categoryName && (
                  <>
                    <span>/</span>
                    <Link
                      to="/shop"
                      search={{ category: group.category }}
                      className="hover:text-brand-primary"
                    >
                      {categoryName}
                    </Link>
                  </>
                )}
                <span>/</span>
                <Link
                  to="/brand/$slug"
                  params={{ slug: brandSlug }}
                  className="hover:text-brand-primary"
                >
                  {group.brand}
                </Link>
              </nav>

              <span className="mt-3 inline-block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                {group.brand}
              </span>
              <h1 className="mt-1 font-display text-xl font-bold text-ink-primary sm:text-2xl">
                {group.baseName} ({activeVariant.label})
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {activeVariant.rating != null && activeVariant.ratingCount ? (
                  <RatingChip rating={activeVariant.rating} count={activeVariant.ratingCount} />
                ) : null}
                <span className="text-xs text-ink-muted">SKU: {activeVariant.sku}</span>
              </div>

              <div className="mt-4">
                <PriceBlock
                  size="lg"
                  sellingPrice={activeVariant.pricing.sellingPrice}
                  mrp={activeVariant.pricing.mrp}
                  discountPercent={activeVariant.pricing.discountPercent}
                />
                <p className="mt-1 text-xs text-ink-muted">Inclusive of all taxes</p>
              </div>

              {group.variants.length > 1 && (
                <div className="mt-5">
                  <p className="mb-2.5 text-sm text-ink-secondary">
                    {VARIANT_AXIS_HEADING[group.variantAxisLabel]}:{" "}
                    <span className="font-bold text-ink-primary">{activeVariant.label}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.variants.map((v) => {
                      const vOut = v.inventory.status === "out_of_stock";
                      return (
                        <VariantChip
                          key={v.id}
                          size="detailed"
                          label={v.capacity ?? v.label}
                          sublabel={vOut ? "Out of stock" : rupees(v.pricing.sellingPrice)}
                          active={v.id === activeVariant.id}
                          disabled={vOut}
                          onClick={() => selectVariant(v)}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-5 flex items-center gap-2 rounded-xl border border-border-subtle bg-canvas px-3 py-2.5">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#388E3C]" />
                <p className="text-sm text-ink-secondary">{activeVariant.inventory.dispatchNote}</p>
              </div>
              <Badge
                variant="outline"
                className="mt-2 border-border-subtle text-[11px] font-medium text-ink-secondary"
              >
                100% Genuine {group.brand} Product
              </Badge>

              {group.description.summary && (
                <div className="mt-5">
                  <h2 className="text-sm font-bold text-ink-primary">Product highlights</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    {group.description.summary}
                  </p>
                </div>
              )}
              {group.description.highlights.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {group.description.highlights.map((h) => (
                    <li key={h} className="flex gap-2 text-sm text-ink-secondary">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-status-savings"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-border-subtle bg-white p-5 md:p-6">
              <h2 className="text-base font-bold text-ink-primary">Specifications</h2>
              <div className="mt-3 overflow-hidden rounded-button border border-border-subtle">
                {specRows.map(([k, v], i) => (
                  <div
                    key={k}
                    className={cn(
                      "grid grid-cols-[30%_70%]",
                      i > 0 && "border-t border-border-subtle",
                    )}
                  >
                    <dt className="bg-canvas px-3 py-2.5 text-sm text-ink-muted">{k}</dt>
                    <dd className="px-3 py-2.5 text-sm text-ink-primary">{v}</dd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {similarGroups.length > 0 && (
          <section className="mt-8">
            <ProductShelf
              title="Similar Products"
              viewAllHref={dept ? `/department/${dept.slug}` : "/shop"}
              groups={similarGroups}
            />
          </section>
        )}

        {activeRow && <ReviewSection productId={activeRow.product_id} />}
      </div>

      {/* Mobile sticky action bar, mirrors the desktop pinned pair. */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border-subtle bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <Button
          type="button"
          variant="cart"
          size="lg"
          disabled={unavailable || bulkOnly}
          onClick={handleAddToCart}
          className="flex-1 rounded-none"
        >
          {unavailable ? "Out of stock" : added ? "Added ✓" : "ADD TO CART"}
        </Button>
        <Button
          type="button"
          variant="buy"
          size="lg"
          disabled={unavailable}
          onClick={handleBuyNow}
          className="flex-1 rounded-none"
        >
          BUY NOW / BULK QUOTE
        </Button>
      </div>
    </div>
  );
}

/**
 * Product/Offer/AggregateRating structured data, as a single @graph so
 * Google can pick up rich results (price + rating in search) for this
 * variant. Rendered client-side once the group/variant resolve — this app
 * has no SSR data loader on any route yet, so nothing on this page, JSON-LD
 * included, is present in the very first server-rendered HTML today.
 *
 * Uses `<script>` + `.textContent` (imperatively, via a ref) rather than
 * `dangerouslySetInnerHTML`: the payload is JSON, never parsed as markup,
 * but this avoids the XSS-shaped pattern entirely instead of relying on the
 * "escape every '<'" argument for why it's safe here.
 */
function ProductJsonLd({ group, variant }: { group: ProductGroup; variant: ProductVariant }) {
  const ref = useRef<HTMLScriptElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const url = window.location.href;

    const product: Record<string, unknown> = {
      "@type": "Product",
      name: `${group.baseName} (${variant.label})`,
      sku: variant.sku,
      brand: { "@type": "Brand", name: group.brand },
      ...(group.description.summary ? { description: group.description.summary } : {}),
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: variant.pricing.sellingPrice,
        availability:
          variant.inventory.status === "out_of_stock"
            ? "https://schema.org/OutOfStock"
            : "https://schema.org/InStock",
        url,
      },
    };
    if (variant.rating != null && variant.ratingCount) {
      product["aggregateRating"] = {
        "@type": "AggregateRating",
        ratingValue: variant.rating,
        reviewCount: variant.ratingCount,
      };
    }

    ref.current.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [product],
    });
  }, [group, variant]);

  return <script ref={ref} type="application/ld+json" />;
}
