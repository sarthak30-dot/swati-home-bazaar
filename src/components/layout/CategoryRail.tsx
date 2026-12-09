import { useQuery } from "@tanstack/react-query";
import { CookingPot, Wine, CupSoda, Zap, Package2, Sandwich, type LucideIcon } from "lucide-react";
import { fetchCategoryCounts } from "@/lib/catalog";
import { RAIL_DEPARTMENTS, type RailDepartmentSlug } from "@/lib/rail-departments";

/** Icons live in the UI layer so the taxonomy module stays pure data. */
const RAIL_ICONS: Record<RailDepartmentSlug, LucideIcon> = {
  cookware: CookingPot,
  "glassware-bowls": Wine,
  "bottles-flasks": CupSoda,
  "lunch-boxes": Sandwich,
  "kitchen-appliances": Zap,
  "storage-jars": Package2,
};

/**
 * Full-width department rail directly beneath the header, global on every
 * page. Only departments with at least one active product render — while
 * counts are still loading, the rail renders nothing rather than flashing
 * every department and then shrinking.
 *
 * Links are plain anchors to `/shop?department=<slug>` (not a typed
 * `<Link search={...}>`) because this rail's six slugs are a dedicated
 * taxonomy (see lib/rail-departments.ts) that /shop's own validated search
 * schema only recognises via this literal query string, which it resolves
 * into its real `categories` filter.
 */
export function CategoryRail() {
  const { data: counts } = useQuery({
    queryKey: ["category-counts"],
    queryFn: fetchCategoryCounts,
  });
  if (!counts) return null;

  const departments = RAIL_DEPARTMENTS.filter(
    (d) => d.categorySlugs.reduce((n, slug) => n + (counts[slug] ?? 0), 0) > 0,
  );
  if (!departments.length) return null;

  return (
    <nav aria-label="Shop by department" className="mb-3 border-b border-border-subtle bg-surface">
      <div className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2 py-2 md:justify-center md:gap-3 md:px-4">
        {departments.map((d) => {
          const Icon = RAIL_ICONS[d.slug];
          return (
            <a
              key={d.slug}
              href={`/shop?department=${d.slug}`}
              className="flex shrink-0 flex-col items-center gap-1 rounded-lg px-3 py-1.5 text-center hover:bg-canvas"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-canvas text-ink-secondary">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap text-[11px] font-medium text-ink-primary">
                {d.name}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
