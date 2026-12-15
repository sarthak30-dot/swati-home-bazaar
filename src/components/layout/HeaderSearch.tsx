import { useEffect, useId, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  fetchProductGroups,
  filterListableGroups,
  searchProductGroups,
  type ProductGroup,
} from "@/lib/catalog";
import { ProductImage } from "@/components/store/ProductImage";
import { PriceBlock } from "@/components/store/PriceBlock";
import { cn } from "@/lib/utils";
import { matchBulkOnlyBrands } from "@/lib/company-profile";

const DEBOUNCE_MS = 150;

function defaultVariant(group: ProductGroup) {
  return group.variants.find((v) => v.id === group.defaultVariantId) ?? group.variants[0];
}

/**
 * Predictive search box: typeahead over the already-fetched `["product-groups"]`
 * cache (no extra network round trip per keystroke), with full keyboard
 * navigation. Rendered twice by Header — once in the desktop center slot, once
 * full-width on the mobile second row — each instance is self-contained.
 */
export function HeaderSearch({
  className,
  inputClassName,
}: {
  className?: string;
  inputClassName?: string;
}) {
  const navigate = useNavigate();
  const { data: groups } = useQuery({ queryKey: ["product-groups"], queryFn: fetchProductGroups });

  const [term, setTerm] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const inputId = useId();

  useEffect(() => {
    const id = setTimeout(() => setDebounced(term), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [term]);

  const results =
    debounced.trim() && groups
      ? searchProductGroups(filterListableGroups(groups), debounced, 6)
      : [];
  const bulkOnlyMatches = matchBulkOnlyBrands(debounced);

  const goToGroup = (group: ProductGroup) => {
    const variant = defaultVariant(group);
    if (!variant) return;
    setOpen(false);
    setTerm("");
    void navigate({
      to: "/product/$slug",
      params: { slug: group.slug },
      search: { variant: variant.sku },
    });
  };

  const submitSearch = () => {
    setOpen(false);
    void navigate({ to: "/shop", search: { q: term || undefined } });
  };

  return (
    <div
      className={cn("relative", className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (open && highlighted >= 0 && results[highlighted]) goToGroup(results[highlighted]);
          else submitSearch();
        }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          id={inputId}
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={`${inputId}-listbox`}
          aria-autocomplete="list"
          value={term}
          onChange={(e) => {
            setTerm(e.target.value);
            setHighlighted(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setHighlighted((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setHighlighted((i) => Math.max(i - 1, -1));
            } else if (e.key === "Escape") {
              setOpen(false);
              setHighlighted(-1);
            }
          }}
          placeholder="Search for Pigeon, Yera, Dubblin, bottles, cookware..."
          aria-label="Search products"
          autoComplete="off"
          className={cn(
            "h-9 w-full rounded-pill border border-border-subtle bg-surface pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary md:h-10",
            inputClassName,
          )}
        />
      </form>

      {open && (results.length > 0 || bulkOnlyMatches.length > 0) && (
        <ul
          id={`${inputId}-listbox`}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[70vh] overflow-y-auto rounded-button border border-border-subtle bg-surface py-1 text-left shadow-lg"
        >
          {bulkOnlyMatches.map((brand) => (
            <li key={brand.slug} role="option" aria-selected={false}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  setTerm("");
                  void navigate({ to: "/bulk-orders", search: { brand: brand.name } });
                }}
                className="flex w-full items-center gap-3 border-b border-border-subtle bg-status-warning/5 px-3 py-2 text-left hover:bg-status-warning/10"
              >
                <span className="shrink-0 rounded-button bg-status-warning/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-status-warning">
                  Bulk order only
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-primary">
                  {brand.name}
                </span>
              </button>
            </li>
          ))}
          {results.map((group, index) => {
            const variant = defaultVariant(group);
            if (!variant) return null;
            const sizesCount = group.variants.length;
            return (
              <li key={group.groupId} role="option" aria-selected={index === highlighted}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    goToGroup(group);
                  }}
                  onMouseEnter={() => setHighlighted(index)}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2 text-left",
                    index === highlighted ? "bg-canvas" : "hover:bg-canvas",
                  )}
                >
                  <span className="h-10 w-10 shrink-0 overflow-hidden rounded-button">
                    <ProductImage
                      name={group.displayName}
                      brandSlug={group.brand.toLowerCase()}
                      imageUrl={variant.media.primaryImage}
                      {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink-primary">
                      {group.displayName}
                    </span>
                    {sizesCount > 1 && (
                      <span className="text-[11px] text-ink-muted">{sizesCount} sizes</span>
                    )}
                  </span>
                  <PriceBlock sellingPrice={group.priceRange.min} className="shrink-0" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
