import { useState, type ReactNode } from "react";
import { Check, ListFilter, SlidersHorizontal } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { SORTS, type SortId } from "@/lib/shop-facets";
import { cn } from "@/lib/utils";

/**
 * Sticky bottom action bar for small screens: Sort | Filter, each opening a
 * slide-up sheet so the mobile grid itself stays uncluttered (no sidebar, no
 * inline sort bar below lg).
 */
export function MobileShopBar({
  sortValue,
  onSortChange,
  activeCount,
  resultCount,
  filterContent,
}: {
  sortValue: SortId;
  onSortChange: (sort: SortId) => void;
  activeCount: number;
  resultCount: number;
  filterContent: ReactNode;
}) {
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <div className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border-subtle bg-white">
        <button
          type="button"
          onClick={() => setSortOpen(true)}
          className="flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold text-ink-primary"
        >
          <ListFilter className="h-4 w-4" />
          Sort
        </button>
        <div className="w-px bg-border-subtle" />
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold text-ink-primary"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filter{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>
      </div>
      {/* Spacer so the fixed bar never covers the last grid row. */}
      <div className="h-14" />

      <Sheet open={sortOpen} onOpenChange={setSortOpen}>
        <SheetContent side="bottom" className="max-h-[70vh] overflow-y-auto rounded-t-2xl">
          <h2 className="mb-2 text-base font-bold text-ink-primary">Sort by</h2>
          <div className="divide-y divide-border-subtle">
            {SORTS.map((s) => {
              const active = sortValue === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onSortChange(s.id);
                    setSortOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between py-3 text-left text-sm",
                    active ? "font-semibold text-brand-primary" : "text-ink-secondary",
                  )}
                >
                  {s.label}
                  {active && <Check className="h-4 w-4" />}
                </button>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent
          side="bottom"
          className="flex max-h-[85vh] flex-col gap-0 overflow-hidden rounded-t-2xl p-0"
        >
          <div className="flex-1 overflow-y-auto">{filterContent}</div>
          <div className="border-t border-border-subtle bg-white p-3">
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="w-full rounded-button bg-brand-primary py-3 text-sm font-bold text-white"
            >
              Show {resultCount.toLocaleString("en-IN")} products
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
