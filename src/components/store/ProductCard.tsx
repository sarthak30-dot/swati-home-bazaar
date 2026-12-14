import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { ProductGroup, ProductVariant } from "@/lib/catalog";
import { ProductImage, brandClass } from "@/components/store/ProductImage";
import { PriceBlock } from "@/components/store/PriceBlock";
import { VariantChip } from "@/components/store/VariantChip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";

const ADDED_FLASH_MS = 1200;

/** "Pack of N" for Pigeon, "Set of N" for Yera/Dubblin — matches the phrasing
 *  each brand's own site uses for its retail multi-packs (see format.ts's
 *  isRetailPack comment). */
function packLabel(brand: ProductGroup["brand"], packSize: number): string | null {
  if (packSize <= 1) return null;
  return brand === "Pigeon" ? `Pack of ${packSize}` : `Set of ${packSize}`;
}

function findVariant(group: ProductGroup, id: string | undefined): ProductVariant {
  return group.variants.find((v) => v.id === id) ?? group.variants[0]!;
}

/**
 * One family's card: a single product tile that lets a shopper switch
 * capacity/size inline (updating price, MRP, discount and photo without
 * leaving the grid) instead of a separate card per SKU.
 */
export function ProductCard({
  group,
  initialVariantId,
  className,
}: {
  group: ProductGroup;
  /** Pins the card to a specific SKU on first render — e.g. the wishlist
   *  page, where the shopper wishlisted one particular size, not just the
   *  family's default. Falls back to the family's own default variant. */
  initialVariantId?: string;
  className?: string;
}) {
  const [selectedVariantId, setSelectedVariantId] = useState(
    initialVariantId ?? group.defaultVariantId,
  );
  const activeVariant = findVariant(group, selectedVariantId);

  const { add } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const [added, setAdded] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const out = activeVariant.inventory.status === "out_of_stock";
  const pack = packLabel(group.brand, activeVariant.packSize);
  const chips = group.variants.slice(0, 3);
  const overflow = group.variants.length - chips.length;

  const handleAddToCart = async () => {
    if (out) return;
    await add(activeVariant.id);
    toast.success("Added to cart");
    setAdded(true);
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setAdded(false), ADDED_FLASH_MS);
  };

  return (
    <div
      className={cn(
        brandClass(group.brand.toLowerCase()),
        "flex h-full flex-col rounded-card border border-border-subtle bg-surface p-3.5 transition-shadow hover:shadow-[var(--shadow-card-hover)]",
        className,
      )}
    >
      <Link
        to="/product/$slug"
        params={{ slug: group.slug }}
        search={{ variant: activeVariant.sku }}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-media border border-border-subtle bg-media p-3">
          <ProductImage
            name={group.baseName}
            brandSlug={group.brand.toLowerCase()}
            imageUrl={activeVariant.media.primaryImage}
            {...(activeVariant.capacity !== undefined ? { capacity: activeVariant.capacity } : {})}
          />
          {out && (
            <span className="absolute inset-x-0 bottom-0 bg-ink-primary/80 py-1 text-center text-[11px] font-semibold text-white">
              Out of stock
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            {group.brand.toUpperCase()}
          </span>
          {pack && (
            <Badge
              variant="outline"
              className="border-border-subtle px-1.5 py-0 text-[10px] font-medium text-ink-muted"
            >
              {pack}
            </Badge>
          )}
        </div>
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium text-ink-primary hover:text-brand-primary">
          {group.baseName}
        </h3>
      </Link>

      <div className="mt-2 flex min-h-[2rem] flex-wrap items-center gap-1.5">
        {group.variants.length > 1 ? (
          <>
            {chips.map((variant) => (
              <VariantChip
                key={variant.id}
                label={variant.capacity ?? variant.label}
                active={variant.id === activeVariant.id}
                size="compact"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedVariantId(variant.id);
                }}
              />
            ))}
            {overflow > 0 && (
              <Link
                to="/product/$slug"
                params={{ slug: group.slug }}
                search={{ variant: activeVariant.sku }}
                className="px-1 text-[11px] font-semibold text-brand-primary hover:underline"
              >
                +{overflow}
              </Link>
            )}
          </>
        ) : (
          (activeVariant.capacity ?? pack) && (
            <Badge
              variant="outline"
              className="border-border-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary"
            >
              {activeVariant.capacity ?? pack}
            </Badge>
          )
        )}
      </div>

      <div className="mt-2">
        <PriceBlock
          size="sm"
          sellingPrice={activeVariant.pricing.sellingPrice}
          mrp={activeVariant.pricing.mrp}
          discountPercent={activeVariant.pricing.discountPercent}
        />
      </div>

      <div className="mt-auto flex items-center gap-2 pt-3">
        <Button
          type="button"
          variant="cart"
          size="sm"
          disabled={out}
          onClick={handleAddToCart}
          className="w-full"
        >
          {out ? "Out of stock" : added ? "Added ✓" : "Add to Cart"}
        </Button>
        <button
          type="button"
          aria-label={isWishlisted(activeVariant.id) ? "Remove from wishlist" : "Add to wishlist"}
          onClick={() => toggle(activeVariant.id)}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border-subtle hover:bg-canvas"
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
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-card border border-border-subtle bg-surface p-3.5">
      <div className="aspect-[4/3] animate-pulse rounded-media bg-muted" />
      <div className="mt-2 space-y-2">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
        <div className="h-6 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-8 w-full animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
