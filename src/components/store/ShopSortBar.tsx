import { SORTS, type SortId } from "@/lib/shop-facets";
import { cn } from "@/lib/utils";

/** Flipkart-style horizontal sort bar: each option is a plain text button,
 *  the active one underlined in brand blue — no dropdown. */
export function ShopSortBar({
  value,
  onChange,
  className,
}: {
  value: SortId;
  onChange: (sort: SortId) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-5 overflow-x-auto", className)}>
      {SORTS.map((s) => {
        const active = value === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onChange(s.id)}
            className={cn(
              "shrink-0 whitespace-nowrap border-b-2 py-3 text-sm font-medium transition-colors",
              active
                ? "border-[#2874F0] font-semibold text-[#2874F0]"
                : "border-transparent text-ink-secondary hover:text-ink-primary",
            )}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
