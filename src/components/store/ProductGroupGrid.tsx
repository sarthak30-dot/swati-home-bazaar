import { ProductCard } from "@/components/store/ProductCard";
import { ProductCardSkeleton } from "@/components/store/ProductCardSkeleton";
import type { ProductGroup } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export const PRODUCT_GRID_PLP =
  "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 items-stretch";

/** Grouped-family grid shared by /shop and /department/$slug: one card per
 *  ProductGroup, a loading skeleton row, and a "no results" empty state with
 *  a reset action. */
export function ProductGroupGrid({
  groups,
  loading,
  onResetFilters,
  className,
}: {
  groups: ProductGroup[];
  loading?: boolean;
  onResetFilters?: () => void;
  className?: string;
}) {
  if (loading) {
    return (
      <div className={cn(PRODUCT_GRID_PLP, className)}>
        {Array.from({ length: 12 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border-subtle bg-surface-card py-20 text-center">
        <p className="font-display text-lg font-semibold text-ink-primary">
          No products match these filters
        </p>
        <p className="mt-1 text-sm text-ink-body">
          Try widening your price range or clearing a filter.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 rounded-button border border-brand-primary px-5 py-2 text-sm font-semibold text-brand-primary hover:bg-brand-primary-tint"
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={cn(PRODUCT_GRID_PLP, className)}>
      {groups.map((group) => (
        <ProductCard key={group.groupId} group={group} />
      ))}
    </div>
  );
}
