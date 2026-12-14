import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { CapacityBandId, FacetOption, PriceBand } from "@/lib/shop-facets";
import type { RailDepartmentSlug } from "@/lib/rail-departments";

export type ActivePill = { key: string; label: string; onRemove: () => void };

/**
 * Flipkart-style facet sidebar, shared by /shop (full taxonomy) and
 * /department/$slug (department pinned by the route, so that section is
 * omitted via `showDepartment={false}`).
 */
export function ShopFilterSidebar({
  brandOptions,
  departmentOptions,
  categoryOptions,
  capacityOptions,
  priceOptions,
  selectedBrands,
  selectedDepartments,
  selectedCategories,
  selectedCapacity,
  selectedPriceBandId,
  onToggleBrand,
  onToggleDepartment,
  onToggleCategory,
  onSetCapacity,
  onSetPriceBand,
  activePills,
  onClearAll,
  showDepartment = true,
  className,
}: {
  brandOptions: FacetOption<string>[];
  departmentOptions: FacetOption<RailDepartmentSlug>[];
  categoryOptions: FacetOption<string>[];
  capacityOptions: FacetOption<CapacityBandId>[];
  priceOptions: FacetOption<PriceBand>[];
  selectedBrands: string[];
  selectedDepartments: RailDepartmentSlug[];
  selectedCategories: string[];
  selectedCapacity: CapacityBandId | undefined;
  selectedPriceBandId: string | undefined;
  onToggleBrand: (slug: string) => void;
  onToggleDepartment: (slug: RailDepartmentSlug) => void;
  onToggleCategory: (slug: string) => void;
  onSetCapacity: (id: CapacityBandId | undefined) => void;
  onSetPriceBand: (band: PriceBand | undefined) => void;
  activePills: ActivePill[];
  onClearAll: () => void;
  showDepartment?: boolean;
  className?: string;
}) {
  const defaultOpen = showDepartment
    ? ["brand", "department", "category", "capacity", "price"]
    : ["brand", "category", "capacity", "price"];

  return (
    <div className={cn("bg-white border border-border-subtle rounded-xl", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle px-4 py-3">
        <h2 className="text-sm font-bold text-ink-primary">Filters</h2>
        {activePills.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-bold tracking-wide text-brand-primary hover:underline"
          >
            CLEAR ALL
          </button>
        )}
      </div>

      {activePills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-b border-border-subtle px-4 py-3">
          {activePills.map((pill) => (
            <button
              key={pill.key}
              type="button"
              onClick={pill.onRemove}
              className="flex items-center gap-1 rounded-full border border-border-subtle bg-canvas px-2.5 py-1 text-xs text-ink-secondary hover:border-brand-primary hover:text-brand-primary"
            >
              {pill.label}
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}

      <Accordion type="multiple" defaultValue={defaultOpen} className="px-4">
        <AccordionItem value="brand">
          <AccordionTrigger className="text-sm font-semibold text-ink-primary">
            Brand
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 pb-2">
              {brandOptions.map((opt) => (
                <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={selectedBrands.includes(opt.value)}
                    onCheckedChange={() => onToggleBrand(opt.value)}
                  />
                  <span className="flex-1 text-ink-secondary">{opt.label}</span>
                  <span className="text-xs text-ink-muted">{opt.count}</span>
                </label>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {showDepartment && (
          <AccordionItem value="department">
            <AccordionTrigger className="text-sm font-semibold text-ink-primary">
              Department
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pb-2">
                {departmentOptions.map((opt) => (
                  <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox
                      checked={selectedDepartments.includes(opt.value)}
                      onCheckedChange={() => onToggleDepartment(opt.value)}
                    />
                    <span className="flex-1 text-ink-secondary">{opt.label}</span>
                    <span className="text-xs text-ink-muted">{opt.count}</span>
                  </label>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        <AccordionItem value="category">
          <AccordionTrigger className="text-sm font-semibold text-ink-primary">
            Category
          </AccordionTrigger>
          <AccordionContent>
            <div className="max-h-56 space-y-2 overflow-y-auto pb-2 pr-1">
              {categoryOptions.map((opt) => (
                <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={selectedCategories.includes(opt.value)}
                    onCheckedChange={() => onToggleCategory(opt.value)}
                  />
                  <span className="min-w-0 flex-1 truncate text-ink-secondary">{opt.label}</span>
                  <span className="text-xs text-ink-muted">{opt.count}</span>
                </label>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="capacity">
          <AccordionTrigger className="text-sm font-semibold text-ink-primary">
            Capacity / Size
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-1.5 pb-2">
              {capacityOptions.map((opt) => {
                const active = selectedCapacity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSetCapacity(active ? undefined : opt.value)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-button border px-3 py-1.5 text-left text-sm",
                      active
                        ? "border-brand-primary bg-brand-primary-tint font-semibold text-brand-primary"
                        : "border-border-subtle text-ink-secondary",
                    )}
                  >
                    <span>{opt.label}</span>
                    <span className="text-xs text-ink-muted">{opt.count}</span>
                  </button>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="price" className="border-b-0">
          <AccordionTrigger className="text-sm font-semibold text-ink-primary">
            Price
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-1.5 pb-2">
              {priceOptions.map((opt) => {
                const active = selectedPriceBandId === opt.value.id;
                return (
                  <button
                    key={opt.value.id}
                    type="button"
                    onClick={() => onSetPriceBand(active ? undefined : opt.value)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-button border px-3 py-1.5 text-left text-sm",
                      active
                        ? "border-brand-primary bg-brand-primary-tint font-semibold text-brand-primary"
                        : "border-border-subtle text-ink-secondary",
                    )}
                  >
                    <span>{opt.label}</span>
                    <span className="text-xs text-ink-muted">{opt.count}</span>
                  </button>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
