import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useWishlist } from "@/hooks/useWishlist";
import { fetchProductGroups, fetchVariantsByIds } from "@/lib/catalog";
import { variantCountBySku } from "@/lib/variant-grouping";
import { ProductCard, ProductCardSkeleton } from "@/components/store/ProductCard";
import { PRODUCT_GRID_WIDE } from "@/lib/layout";

export const Route = createFileRoute("/account/wishlist")({
  component: Wishlist,
});

function Wishlist() {
  const { ids, loading } = useWishlist();

  const { data, isLoading } = useQuery({
    queryKey: ["wishlist-items", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: () => fetchVariantsByIds(ids),
  });

  // Same ["product-groups"] query key every other grid uses, so this is one
  // shared cache entry for the whole app rather than a refetch per route.
  const { data: productGroups } = useQuery({
    queryKey: ["product-groups"],
    queryFn: fetchProductGroups,
  });
  const variantCounts = useMemo(
    () => (productGroups ? variantCountBySku(productGroups) : {}),
    [productGroups],
  );

  if (loading || (ids.length > 0 && isLoading)) {
    return (
      <div className={PRODUCT_GRID_WIDE}>
        {Array.from({ length: 4 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!ids.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border py-16 text-center">
        <p className="font-display text-lg font-semibold">Your wishlist is empty</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Tap the heart on any product to save it here.
        </p>
        <Link to="/shop" className="mt-4 inline-block text-sm font-semibold text-gold">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className={PRODUCT_GRID_WIDE}>
      {(data ?? []).map((item) => {
        const variantCount = variantCounts[item.sku_id];
        return (
          <ProductCard
            key={item.id}
            item={item}
            {...(variantCount != null ? { variantCount } : {})}
          />
        );
      })}
    </div>
  );
}
