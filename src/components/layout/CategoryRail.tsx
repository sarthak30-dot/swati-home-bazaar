import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CookingPot,
  CupSoda,
  Zap,
  Package2,
  Sandwich,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { fetchCategoryCounts } from "@/lib/catalog";
import { DEPARTMENTS, type DepartmentSlug } from "@/lib/departments";

/** Icons live in the UI layer so the taxonomy module stays pure data. */
const DEPT_ICONS: Record<DepartmentSlug, LucideIcon> = {
  cookware: CookingPot,
  "drinkware-bottles": CupSoda,
  "kitchen-appliances": Zap,
  "storage-serveware": Package2,
  "lunch-boxes": Sandwich,
  "home-personal-care": Sparkles,
};

/**
 * Full-width department rail directly beneath the header, global on every
 * page. Only departments with at least one active product render — while
 * counts are still loading, the rail renders nothing rather than flashing
 * every department and then shrinking.
 */
export function CategoryRail() {
  const { data: counts } = useQuery({
    queryKey: ["category-counts"],
    queryFn: fetchCategoryCounts,
  });
  if (!counts) return null;

  const departments = DEPARTMENTS.filter(
    (d) => d.categorySlugs.reduce((n, slug) => n + (counts[slug] ?? 0), 0) > 0,
  );
  if (!departments.length) return null;

  return (
    <nav aria-label="Shop by department" className="mb-3 border-b border-border-subtle bg-surface">
      <div className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2 py-2 md:justify-center md:gap-3 md:px-4">
        {departments.map((d) => {
          const Icon = DEPT_ICONS[d.slug];
          return (
            <Link
              key={d.slug}
              to="/department/$slug"
              params={{ slug: d.slug }}
              className="flex shrink-0 flex-col items-center gap-1 rounded-lg px-3 py-1.5 text-center hover:bg-canvas"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-canvas text-ink-secondary">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap text-[11px] font-medium text-ink-primary">
                {d.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
