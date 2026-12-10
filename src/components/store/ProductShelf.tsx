import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { ProductImage, brandClass } from "@/components/store/ProductImage";
import { PriceBlock } from "@/components/store/PriceBlock";
import { useWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";
import type { ProductGroup } from "@/lib/catalog";

const SCROLL_STEP = 640;

function defaultVariant(group: ProductGroup) {
  return group.variants.find((v) => v.id === group.defaultVariantId) ?? group.variants[0];
}

/** One shelf tile: a group's default variant, rendered straight off
 *  ProductGroup/ProductVariant rather than adapted into a CatalogVariant, so
 *  nothing here is fabricated to fit ProductCard's row-shaped prop. */
function ShelfProductCard({ group }: { group: ProductGroup }) {
  const variant = defaultVariant(group);
  const { isWishlisted, toggle } = useWishlist();
  if (!variant) return null;

  const sizesCount = group.variants.length;
  const brandSlug = group.brand.toLowerCase();

  return (
    <div className={cn(brandClass(brandSlug), "group relative")}>
      <Link
        to="/product/$slug"
        params={{ slug: group.slug }}
        search={{ variant: variant.sku }}
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        <div className="relative block aspect-square overflow-hidden">
          <ProductImage
            name={group.baseName}
            brandSlug={brandSlug}
            imageUrl={variant.media.primaryImage}
            {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
          />
          <span className="absolute left-2 top-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {group.brand}
          </span>
          {sizesCount > 1 && (
            <span className="absolute bottom-2 right-2 rounded-md bg-foreground/75 px-1.5 py-0.5 text-[10px] font-semibold text-background">
              +{sizesCount - 1} more {sizesCount === 2 ? "size" : "sizes"}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-3">
          <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-foreground sm:text-sm">
            {group.baseName}
          </h3>
          <div className="mt-auto pt-2">
            <PriceBlock
              sellingPrice={variant.pricing.sellingPrice}
              mrp={variant.pricing.mrp}
              discountPercent={variant.pricing.discountPercent}
            />
          </div>
        </div>
      </Link>

      <button
        type="button"
        aria-label={isWishlisted(variant.id) ? "Remove from wishlist" : "Add to wishlist"}
        onClick={(e) => {
          e.preventDefault();
          toggle(variant.id);
        }}
        className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-background/90 shadow-sm transition-colors hover:bg-background"
      >
        <Heart
          className={cn(
            "h-4 w-4",
            isWishlisted(variant.id) ? "fill-brand text-brand" : "text-muted-foreground",
          )}
        />
      </button>
    </div>
  );
}

function ShelfCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="aspect-square animate-pulse bg-muted" />
      <div className="space-y-2 p-3">
        <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
        <div className="h-4 w-3/5 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

/**
 * One homepage deal shelf: a white card with a title row ("VIEW ALL" linking
 * into /shop pre-filtered) and a horizontally scrollable track of product
 * tiles, with desktop chevron buttons alongside the native drag/swipe scroll.
 *
 * `viewAllHref` is a plain string, not a typed `<Link search={...}>`: the
 * shelves link with the literal `?brand=`/`?maxPrice=` query strings, which
 * aren't part of /shop's own canonical search schema, so this renders a real
 * `<a>` and lets /shop's validateSearch alias-resolve it on load.
 */
export function ProductShelf({
  title,
  viewAllHref,
  groups,
  loading,
}: {
  title: string;
  viewAllHref: string;
  groups: ProductGroup[];
  loading?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (!loading && groups.length === 0) return null;

  const scrollBy = (delta: number) =>
    trackRef.current?.scrollBy({ left: delta, behavior: "smooth" });

  return (
    <section className="rounded-[4px] border border-border-subtle bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-3">
        <h2 className="font-display text-base font-bold text-ink-primary sm:text-lg">{title}</h2>
        <a
          href={viewAllHref}
          className="shrink-0 text-xs font-bold tracking-wide text-brand-primary hover:underline"
        >
          VIEW ALL
        </a>
      </div>

      <div className="relative px-4 py-4">
        <div
          ref={trackRef}
          className="no-scrollbar flex snap-x gap-4 overflow-x-auto scroll-smooth"
        >
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-40 shrink-0 snap-start sm:w-48">
                  <ShelfCardSkeleton />
                </div>
              ))
            : groups.map((group) => (
                <div key={group.groupId} className="w-40 shrink-0 snap-start sm:w-48">
                  <ShelfProductCard group={group} />
                </div>
              ))}
        </div>

        <button
          type="button"
          aria-label={`Scroll ${title} left`}
          onClick={() => scrollBy(-SCROLL_STEP)}
          className="absolute left-1 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-border-subtle bg-surface shadow-md hover:bg-canvas lg:grid"
        >
          <ChevronLeft className="h-4 w-4 text-ink-primary" />
        </button>
        <button
          type="button"
          aria-label={`Scroll ${title} right`}
          onClick={() => scrollBy(SCROLL_STEP)}
          className="absolute right-1 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-border-subtle bg-surface shadow-md hover:bg-canvas lg:grid"
        >
          <ChevronRight className="h-4 w-4 text-ink-primary" />
        </button>
      </div>
    </section>
  );
}
