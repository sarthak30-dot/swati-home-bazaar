import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { ProductImage } from "@/components/store/ProductImage";
import { Badge } from "@/components/ui/badge";
import { rupees } from "@/lib/format";
import { fetchProductGroups, type ProductGroup } from "@/lib/catalog";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — Swati Enterprises" },
      {
        name: "description",
        content: "Review the items in your Swati Enterprises cart before checkout.",
      },
      { property: "og:title", content: "Your cart — Swati Enterprises" },
      {
        property: "og:description",
        content: "Review your kitchen and home essentials before checkout.",
      },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, loading } = useCart();

  // Cart lines are already keyed one-per-variant (cart_items.product_variant_id
  // = catalog_variants.id), so two capacities of the same product are already
  // two distinct lines with their own price/MRP/thumbnail — this query is only
  // to recover each line's ProductGroup, for its canonical slug and formatted
  // capacity label (the flat row only carries the raw capacity_or_size string).
  const { data: productGroups } = useQuery({
    queryKey: ["product-groups"],
    queryFn: fetchProductGroups,
  });

  const lines = useMemo(() => {
    return items.map(({ variant, qty }) => {
      const group = productGroups?.find((g) => g.variants.some((v) => v.id === variant.id));
      const groupVariant = group?.variants.find((v) => v.id === variant.id);
      return { variant, qty, group, capacityLabel: groupVariant?.capacity ?? groupVariant?.label };
    });
  }, [items, productGroups]);

  const totalQty = lines.reduce((n, l) => n + l.qty, 0);
  const priceTotal = lines.reduce((sum, l) => sum + Number(l.variant.mrp) * l.qty, 0);
  const sellingTotal = lines.reduce((sum, l) => sum + Number(l.variant.selling_price) * l.qty, 0);
  const discountTotal = priceTotal - sellingTotal;

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-muted-foreground">
        Loading cart...
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse Pigeon cookware, Dubblin bottles and Yera glassware to get started.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-xl bg-gold px-6 py-3 text-sm font-semibold text-white"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-2xl font-bold">Your cart ({items.length})</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          {lines.map(({ variant, qty, group, capacityLabel }) => (
            <CartLineCard
              key={variant.id}
              variant={variant}
              qty={qty}
              group={group}
              capacityLabel={capacityLabel}
              onDecrease={() => setQty(variant.id, qty - 1)}
              onIncrease={() => setQty(variant.id, qty + 1)}
              onRemove={() => remove(variant.id)}
            />
          ))}
        </div>

        <aside className="h-fit rounded-[4px] border border-[#E0E0E0] bg-white p-5 lg:sticky lg:top-28">
          <h2 className="border-b border-border-subtle pb-3 text-sm font-bold uppercase tracking-wide text-ink-muted">
            Price Details
          </h2>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-secondary">
                Price ({totalQty} item{totalQty === 1 ? "" : "s"})
              </dt>
              <dd className="price-num font-medium text-ink-primary">{rupees(priceTotal)}</dd>
            </div>
            {discountTotal > 0 && (
              <div className="flex justify-between">
                <dt className="text-ink-secondary">Discount</dt>
                <dd className="price-num font-medium text-status-savings">
                  − {rupees(discountTotal)}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-secondary">Delivery Charges</dt>
              <dd className="text-right text-xs font-medium text-ink-secondary">
                Calculated at dispatch / Delhi pickup available
              </dd>
            </div>
            <div className="flex justify-between border-t border-border-subtle pt-3 text-base font-bold text-ink-primary">
              <dt>Total Amount</dt>
              <dd className="price-num">{rupees(sellingTotal)}</dd>
            </div>
          </dl>
          {discountTotal > 0 && (
            <p className="mt-3 rounded-[4px] bg-status-savings/10 px-3 py-2 text-xs font-semibold text-status-savings">
              You will save {rupees(discountTotal)} on this order
            </p>
          )}
          <Link
            to="/checkout"
            className="mt-5 block rounded-xl bg-gold py-3 text-center text-sm font-semibold text-white"
          >
            Proceed to checkout
          </Link>
          <Link
            to="/shop"
            className="mt-2 block py-2 text-center text-sm font-medium text-muted-foreground hover:text-gold"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}

function CartLineCard({
  variant,
  qty,
  group,
  capacityLabel,
  onDecrease,
  onIncrease,
  onRemove,
}: {
  variant: import("@/lib/catalog").CatalogVariant;
  qty: number;
  group: ProductGroup | undefined;
  capacityLabel: string | undefined;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}) {
  // A legacy flat sku_id still resolves on the PDP route (it tries a slug
  // lookup first, then falls back to a legacy-SKU lookup and redirects), so
  // this link degrades gracefully for the rare line whose group hasn't
  // resolved yet (still loading, or a product removed from the catalogue).
  const productLinkParams = group ? { slug: group.slug } : { slug: variant.sku_id };

  return (
    <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-4 rounded-2xl border border-border p-3 sm:grid-cols-[100px_minmax(0,1fr)]">
      <Link
        to="/product/$slug"
        params={productLinkParams}
        search={{ variant: variant.id }}
        className="aspect-square overflow-hidden rounded-xl"
      >
        <ProductImage
          name={variant.product_name}
          capacity={variant.capacity_or_size}
          brandSlug={variant.brand_slug}
          imageUrl={variant.image_url}
          variantCode={variant.variant_code}
          productSlug={variant.product_slug}
        />
      </Link>
      <div className="min-w-0">
        <Link to="/product/$slug" params={productLinkParams} search={{ variant: variant.id }}>
          <h2 className="line-clamp-2 text-sm font-semibold">
            {group?.baseName ?? variant.product_name}
          </h2>
        </Link>
        <div className="mt-1 flex items-center gap-1.5">
          {capacityLabel && (
            <Badge
              variant="outline"
              className="border-border-subtle px-1.5 py-0 text-[10px] font-medium text-ink-secondary"
            >
              {capacityLabel}
            </Badge>
          )}
          <span className="text-[11px] text-muted-foreground">SKU: {variant.sku_id}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
          <span className="price-num font-display text-base font-bold">
            {rupees(variant.selling_price)}
          </span>
          {variant.mrp > variant.selling_price && (
            <span className="price-num text-xs text-muted-foreground line-through">
              {rupees(variant.mrp)}
            </span>
          )}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-border">
            <button type="button" aria-label="Decrease" onClick={onDecrease} className="p-2">
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-7 text-center text-sm font-semibold">{qty}</span>
            <button type="button" aria-label="Increase" onClick={onIncrease} className="p-2">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove
          </button>
        </div>
      </div>
    </div>
  );
}
