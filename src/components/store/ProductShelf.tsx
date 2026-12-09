import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard, ProductCardSkeleton } from "@/components/store/ProductCard";
import type { CatalogVariant } from "@/lib/catalog";

const SCROLL_STEP = 640;

/**
 * One homepage deal shelf: a white card with a title row ("VIEW ALL" linking
 * into /shop pre-filtered) and a horizontally scrollable track of product
 * tiles, with desktop chevron buttons alongside the native drag/swipe scroll.
 */
export function ProductShelf({
  title,
  viewAllSearch,
  items,
  variantCounts,
  loading,
}: {
  title: string;
  viewAllSearch?: { brands?: string; max?: number };
  items: CatalogVariant[];
  variantCounts: Record<string, number>;
  loading?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (!loading && items.length === 0) return null;

  const scrollBy = (delta: number) =>
    trackRef.current?.scrollBy({ left: delta, behavior: "smooth" });

  return (
    <section className="rounded-[4px] border border-border-subtle bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-3">
        <h2 className="font-display text-base font-bold text-ink-primary sm:text-lg">{title}</h2>
        <Link
          to="/shop"
          search={viewAllSearch ?? {}}
          className="shrink-0 text-xs font-bold tracking-wide text-brand-primary hover:underline"
        >
          VIEW ALL
        </Link>
      </div>

      <div className="relative px-4 py-4">
        <div
          ref={trackRef}
          className="no-scrollbar flex snap-x gap-4 overflow-x-auto scroll-smooth"
        >
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-40 shrink-0 snap-start sm:w-48">
                  <ProductCardSkeleton />
                </div>
              ))
            : items.map((item) => {
                const variantCount = variantCounts[item.sku_id];
                return (
                  <div key={item.id} className="w-40 shrink-0 snap-start sm:w-48">
                    <ProductCard item={item} {...(variantCount != null ? { variantCount } : {})} />
                  </div>
                );
              })}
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
