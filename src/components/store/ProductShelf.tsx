import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductCardSkeleton } from "@/components/store/ProductCardSkeleton";
import { SectionHeader } from "@/components/store/SectionHeader";
import type { ProductGroup } from "@/lib/catalog";

const SCROLL_STEP = 640;

/**
 * One homepage deal shelf: a SectionHeader ("VIEW ALL" linking into /shop
 * pre-filtered) and a horizontally scrollable track of fixed-width
 * `ProductCard`s in `density="compact"`, with desktop chevron buttons
 * alongside the native drag/swipe scroll. The compact card is the same
 * single-source ProductCard the PLP grid uses, so the card chrome (radius,
 * image framing, brand pill, locked height) stays identical everywhere —
 * only the width and the trimmed-down footer differ.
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
    <section className="rounded-xl border border-border-subtle bg-surface-card">
      <SectionHeader title={title} viewAllHref={viewAllHref} />

      <div className="relative px-4 py-4">
        <div
          ref={trackRef}
          className="no-scrollbar flex snap-x gap-4 overflow-x-auto scroll-smooth"
        >
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-40 shrink-0 snap-start sm:w-[var(--card-carousel-width)]">
                  <ProductCardSkeleton density="compact" />
                </div>
              ))
            : groups.map((group) => (
                <div
                  key={group.groupId}
                  className="w-40 shrink-0 snap-start sm:w-[var(--card-carousel-width)]"
                >
                  <ProductCard group={group} density="compact" />
                </div>
              ))}
        </div>

        <button
          type="button"
          aria-label={`Scroll ${title} left`}
          onClick={() => scrollBy(-SCROLL_STEP)}
          className="absolute left-1 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-border-subtle bg-surface-card shadow-md hover:bg-surface-canvas lg:grid"
        >
          <ChevronLeft className="h-4 w-4 text-ink-primary" />
        </button>
        <button
          type="button"
          aria-label={`Scroll ${title} right`}
          onClick={() => scrollBy(SCROLL_STEP)}
          className="absolute right-1 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-border-subtle bg-surface-card shadow-md hover:bg-surface-canvas lg:grid"
        >
          <ChevronRight className="h-4 w-4 text-ink-primary" />
        </button>
      </div>
    </section>
  );
}
