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
  sublabel,
  active,
  disabled,
  onClick,
  size = "default",
}: {
  label: string;
  /** Second line for size="detailed" — the live price, or "Out of stock" when disabled. */
  sublabel?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  size?: "default" | "compact" | "detailed";
}) {
  if (size === "detailed") {
    return (
      <button
        type="button"
        aria-pressed={active}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          "price-num flex min-w-[88px] flex-col items-center gap-0.5 rounded-button border px-3 py-2 text-center transition-colors",
          disabled
            ? "cursor-not-allowed border-border-subtle bg-canvas text-ink-muted opacity-60"
            : active
              ? "border-brand-primary bg-brand-primary-tint"
              : "border-border-subtle text-ink-secondary hover:border-brand-primary",
        )}
      >
        <span
          className={cn("text-sm font-semibold", active && !disabled ? "text-brand-primary" : "")}
        >
          {label}
        </span>
        {sublabel && (
          <span
            className={cn(
              "text-xs",
              disabled ? "text-ink-muted" : active ? "text-brand-primary" : "text-ink-muted",
            )}
          >
            {sublabel}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "price-num rounded-button border font-medium transition-colors",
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
