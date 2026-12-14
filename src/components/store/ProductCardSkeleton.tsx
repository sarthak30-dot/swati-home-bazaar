import { cn } from "@/lib/utils";

/**
 * Height-matched loading placeholder for ProductCard, in both densities, so
 * a grid or shelf never shifts (CLS) once real cards replace the skeletons.
 */
export function ProductCardSkeleton({
  density = "default",
  className,
}: {
  density?: "default" | "compact";
  className?: string;
}) {
  const compact = density === "compact";
  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-card border border-border-subtle bg-surface-card p-[var(--card-padding)] shadow-[var(--shadow-card)]",
        className,
      )}
    >
      <div className="aspect-[4/3] animate-pulse rounded-media bg-muted" />
      <div className="mt-2 space-y-2">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
        {!compact && <div className="h-6 w-2/3 animate-pulse rounded bg-muted" />}
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        {!compact && <div className="h-8 w-full animate-pulse rounded bg-muted" />}
      </div>
    </div>
  );
}
