import { useMemo, useState } from "react";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductCardSkeleton } from "@/components/store/ProductCardSkeleton";
import { curateGroupsForShelf, filterListableGroups, type ProductGroup } from "@/lib/catalog";

type BrandTab = "all" | "Pigeon" | "Yera" | "Dubblin";

const TABS: { id: BrandTab; label: string }[] = [
  { id: "all", label: "All Bestsellers" },
  { id: "Pigeon", label: "Pigeon" },
  { id: "Yera", label: "Yera" },
  { id: "Dubblin", label: "Dubblin" },
];

/**
 * Name fragments lifted from each brand's own official-site bestseller list
 * (stovekraft.com / yera.com / dubblin.co.in — see the milestone brief). A
 * product only counts as a match if our catalogue has it AND it has a real
 * photo (`filterListableGroups`); brands where fewer than 4 of their named
 * bestsellers are both in-catalogue and photographed fall back to this
 * brand's top-rated photographed products, so the tab is never empty or
 * showing fewer than a real shelf's worth of cards.
 */
const BESTSELLER_HINTS: Record<Exclude<BrandTab, "all">, string[]> = {
  Pigeon: [
    "titanium",
    "hard anodised",
    "inox",
    "stainless steel pressure cooker",
    "orb",
    "handy chopper",
    "otg",
    "induction",
    "non-stick kadai",
    "nonstick kadai",
  ],
  Yera: ["omega", "stackable", "classic tumbler", "t9c", "venus", "antarctic", "stylo", "conical"],
  Dubblin: [
    "bold",
    "club",
    "crest",
    "modern",
    "hiker",
    "brew",
    "drum",
  ],
};

function bestsellersForBrand(groups: ProductGroup[], brand: Exclude<BrandTab, "all">, limit: number) {
  const brandGroups = groups.filter((g) => g.brand === brand);
  const hints = BESTSELLER_HINTS[brand];
  const named = brandGroups.filter((g) => {
    const name = g.baseName.toLowerCase();
    return hints.some((hint) => name.includes(hint));
  });
  if (named.length >= limit) return curateGroupsForShelf(named, limit);
  // Top up with this brand's other top-rated, photographed products rather
  // than show a half-empty tab.
  const rest = brandGroups.filter((g) => !named.includes(g));
  return curateGroupsForShelf([...named, ...rest], limit);
}

const SHELF_SIZE = 8;

/**
 * Homepage "Official Bestsellers" section — underline-active tabs for All /
 * Pigeon / Yera / Dubblin, each showing products that match the brand's own
 * official-site bestseller list where we have both the SKU and a verified
 * photo for it.
 */
export function FeaturedProductsSection({
  groups,
  loading,
}: {
  groups: ProductGroup[];
  loading?: boolean;
}) {
  const [tab, setTab] = useState<BrandTab>("all");

  const listable = useMemo(() => filterListableGroups(groups), [groups]);

  const picksByTab = useMemo(() => {
    const pigeon = bestsellersForBrand(listable, "Pigeon", SHELF_SIZE);
    const yera = bestsellersForBrand(listable, "Yera", SHELF_SIZE);
    const dubblin = bestsellersForBrand(listable, "Dubblin", SHELF_SIZE);
    const all = curateGroupsForShelf([...pigeon, ...yera, ...dubblin], SHELF_SIZE);
    return { all, Pigeon: pigeon, Yera: yera, Dubblin: dubblin } as Record<BrandTab, ProductGroup[]>;
  }, [listable]);

  const active = picksByTab[tab];
  if (!loading && listable.length === 0) return null;

  return (
    <section className="rounded-xl border border-border-subtle bg-surface-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-4 py-3">
        <h2 className="font-display text-base font-bold text-ink-primary sm:text-lg">
          Official Bestsellers
        </h2>
        <nav aria-label="Bestsellers by brand" className="flex flex-wrap gap-4">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "true" : undefined}
              className={`relative pb-1 text-sm font-semibold transition-colors ${
                tab === t.id
                  ? "text-brand-primary after:absolute after:-bottom-[13px] after:left-0 after:h-0.5 after:w-full after:bg-action-primary"
                  : "text-ink-muted hover:text-ink-primary"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: SHELF_SIZE }).map((_, i) => (
              <ProductCardSkeleton key={i} density="compact" />
            ))
          : active.map((group) => <ProductCard key={group.groupId} group={group} density="compact" />)}
      </div>
    </section>
  );
}
