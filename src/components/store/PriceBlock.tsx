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
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const hasDiscount = Boolean(discountPercent && discountPercent > 0 && mrp && mrp > sellingPrice);

  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span
        className={cn(
          "price-num font-display font-bold text-ink-primary",
          size === "lg" ? "text-3xl" : size === "md" ? "text-base" : "text-sm",
        )}
      >
        {rupees(sellingPrice)}
      </span>
      {hasDiscount && (
        <>
          <span
            className={cn(
              "price-num text-ink-muted line-through",
              size === "lg" ? "text-base" : "text-xs",
            )}
          >
            {rupees(mrp)}
          </span>
          <span
            className={cn(
              "price-num font-bold text-status-savings",
              size === "lg" ? "text-base" : "text-xs",
            )}
          >
            {discountPercent}% off
          </span>
        </>
      )}
    </div>
  );
}
