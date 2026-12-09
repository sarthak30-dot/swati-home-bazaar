import { cn } from "@/lib/utils";

/**
 * One capacity/size pill on a grouped ProductCard. Deliberately a plain
 * button, not nested inside the card's image/title <Link> — toggling a
 * variant must not trigger navigation, and a <button> inside an <a> is
 * invalid HTML whose click-suppression behaves inconsistently across
 * browsers. preventDefault/stopPropagation are still called by the caller
 * for defense in depth if this is ever placed inside an anchor.
 */
export function VariantChip({
  label,
  active,
  onClick,
  size = "default",
}: {
  label: string;
  active?: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  size?: "default" | "compact";
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "price-num rounded-[2px] border font-medium transition-colors",
        size === "compact" ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-sm",
        active
          ? "border-brand-primary bg-brand-primary-tint font-semibold text-brand-primary"
          : "border-border-subtle text-ink-secondary hover:border-brand-primary",
      )}
    >
      {label}
    </button>
  );
}
