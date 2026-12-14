import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useWishlist } from "@/hooks/useWishlist";
import { fetchProductGroups } from "@/lib/catalog";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductCardSkeleton } from "@/components/store/ProductCardSkeleton";
import { PRODUCT_GRID_WIDE } from "@/lib/layout";

export const Route = createFileRoute("/account/wishlist")({
  component: Wishlist,
});

function Wishlist() {
  const { ids, loading } = useWishlist();

  // Same ["product-groups"] query key every other grid uses, so this is one
  // shared cache entry for the whole app rather than a refetch per route.
  const { data: productGroups, isLoading } = useQuery({
    queryKey: ["product-groups"],
    queryFn: fetchProductGroups,
  });

  // Each wishlisted id is a specific variant, not a family — resolve each to
  // its containing ProductGroup, pinned via initialVariantId so the card
  // shows exactly the size the shopper saved, not the family's own default.
  const entries = useMemo(() => {
    if (!productGroups) return [];
    return ids
      .map((id) => {
        const group = productGroups.find((g) => g.variants.some((v) => v.id === id));
        return group ? { group, variantId: id } : null;
      })
      .filter((e): e is { group: (typeof productGroups)[number]; variantId: string } => e !== null);
  }, [productGroups, ids]);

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
      {entries.map(({ group, variantId }) => (
        <ProductCard key={variantId} group={group} initialVariantId={variantId} />
      ))}
    </div>
  );
}
