import { rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Selling price, with MRP strike-through and discount badge when discounted. */
export function PriceBlock({
  sellingPrice,
  mrp,
  discountPercent,
  size = "sm",
  className,
}: {
  sellingPrice: number;
  mrp?: number;
  discountPercent?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const hasDiscount = Boolean(discountPercent && discountPercent > 0 && mrp && mrp > sellingPrice);

  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5", className)}>
      <span
        className={cn(
          "price-num font-display font-bold text-ink-primary",
          size === "md" ? "text-base" : "text-sm",
        )}
      >
        {rupees(sellingPrice)}
      </span>
      {hasDiscount && (
        <>
          <span className="price-num text-xs text-ink-muted line-through">{rupees(mrp)}</span>
          <span className="price-num text-xs font-bold text-status-savings">
            {discountPercent}% off
          </span>
        </>
      )}
    </div>
  );
}
