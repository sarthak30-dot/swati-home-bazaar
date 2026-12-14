import { cn } from "@/lib/utils";
import type { ProductGroup } from "@/lib/catalog";

const BRAND_PILL_CLASS: Record<ProductGroup["brand"], string> = {
  Pigeon: "bg-brand-pigeon-bg text-brand-pigeon-text",
  Yera: "bg-brand-yera-bg text-brand-yera-text",
  Dubblin: "bg-brand-dubblin-bg text-brand-dubblin-text",
};

/** Soft-pastel brand identity chip shown on every product card, grid or
 *  carousel — one place controlling how a brand reads across the catalogue. */
export function BrandPill({
  brand,
  className,
}: {
  brand: ProductGroup["brand"];
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-pill px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        BRAND_PILL_CLASS[brand],
        className,
      )}
    >
      {brand}
    </span>
  );
}
