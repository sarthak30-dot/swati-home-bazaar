import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchCategories, fetchProductGroups, filterListableGroups } from "@/lib/catalog";
import {
  BRAND_OPTIONS,
  CAPACITY_BANDS,
  PRICE_BANDS,
  activeFilterCount,
  brandFacetOptions,
  capacityFacetOptions,
  categoryFacetOptions,
  departmentFacetOptions,
  emptyFilterState,
  filterGroups,
  priceFacetOptions,
  sortGroups,
  type CapacityBandId,
  type PriceBand,
  type ShopFilterState,
  type SortId,
} from "@/lib/shop-facets";
import { RAIL_DEPARTMENTS, type RailDepartmentSlug } from "@/lib/rail-departments";
import { matchBulkOnlyBrands } from "@/lib/company-profile";
import { ShopFilterSidebar, type ActivePill } from "@/components/store/ShopFilterSidebar";
import { ShopSortBar } from "@/components/store/ShopSortBar";
import { ProductGroupGrid } from "@/components/store/ProductGroupGrid";
import { MobileShopBar } from "@/components/store/MobileShopBar";

type ShopSearch = {
  q?: string | undefined;
  brand?: string | undefined;
  department?: string | undefined;
  category?: string | undefined;
  capacity?: string | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
  sort?: string | undefined;
};

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>): ShopSearch => ({
    q: search["q"] ? String(search["q"]) : undefined,
    brand: search["brand"] ? String(search["brand"]) : undefined,
    department: search["department"] ? String(search["department"]) : undefined,
    category: search["category"] ? String(search["category"]) : undefined,
    capacity: search["capacity"] ? String(search["capacity"]) : undefined,
    minPrice: search["minPrice"] != null ? Number(search["minPrice"]) : undefined,
    maxPrice: search["maxPrice"] != null ? Number(search["maxPrice"]) : undefined,
    sort: search["sort"] ? String(search["sort"]) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop all products — Swati Enterprises" },
      {
        name: "description",
        content:
          "Browse the full Swati Enterprises catalogue: Pigeon cookware, Dubblin bottles and Yera glassware with filters for brand, department, capacity and price.",
      },
      { property: "og:title", content: "Shop all products — Swati Enterprises" },
      {
        property: "og:description",
        content:
          "Filter the full home and kitchen catalogue by brand, category, capacity and price.",
      },
    ],
  }),
  component: Shop,
});

function splitParam(value: string | undefined): string[] {
  return value ? value.split(",").filter(Boolean) : [];
}

function joinParam(values: string[]): string | undefined {
  return values.length ? values.join(",") : undefined;
}

function toggled<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function Shop() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/shop" });

  const filters: ShopFilterState = useMemo(
    () => ({
      q: search.q ?? "",
      brands: splitParam(search.brand).map((b) => b.toLowerCase()),
      departments: splitParam(search.department) as RailDepartmentSlug[],
      categories: splitParam(search.category),
      capacity: (search.capacity as CapacityBandId) || undefined,
      minPrice: search.minPrice,
      maxPrice: search.maxPrice,
      sort: (search.sort as SortId) || "relevance",
    }),
    [search],
  );

  const setSearch = (patch: Partial<ShopSearch>) =>
    navigate({ search: (prev: ShopSearch) => ({ ...prev, ...patch }) });

  const { data: categories } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const categoryNames = useMemo(
    () => Object.fromEntries((categories ?? []).map((c) => [c.slug, c.name])),
    [categories],
  );

  // Same ["product-groups"] query key every other grid page uses, so this is
  // one shared cache entry for the whole app rather than a refetch per route.
  const { data: productGroups, isLoading } = useQuery({
    queryKey: ["product-groups"],
    queryFn: fetchProductGroups,
  });
  const allGroups = useMemo(() => filterListableGroups(productGroups ?? []), [productGroups]);

  const filtered = useMemo(() => filterGroups(allGroups, filters), [allGroups, filters]);
  const sorted = useMemo(
    () => sortGroups(filtered, filters.sort, filters.q),
    [filtered, filters.sort, filters.q],
  );

  const brandOptions = useMemo(() => brandFacetOptions(allGroups, filters), [allGroups, filters]);
  const departmentOptions = useMemo(
    () => departmentFacetOptions(allGroups, filters),
    [allGroups, filters],
  );
  const categoryOptions = useMemo(
    () => categoryFacetOptions(allGroups, filters, categoryNames),
    [allGroups, filters, categoryNames],
  );
  const capacityOptions = useMemo(
    () => capacityFacetOptions(allGroups, filters),
    [allGroups, filters],
  );
  const priceOptions = useMemo(() => priceFacetOptions(allGroups, filters), [allGroups, filters]);

  const activePriceBand = PRICE_BANDS.find(
    (b) => b.min === filters.minPrice && b.max === filters.maxPrice,
  );

  const toggleBrand = (slug: string) =>
    setSearch({ brand: joinParam(toggled(filters.brands, slug)) });
  const toggleDepartment = (slug: RailDepartmentSlug) =>
    setSearch({ department: joinParam(toggled(filters.departments, slug)) });
  const toggleCategory = (slug: string) =>
    setSearch({ category: joinParam(toggled(filters.categories, slug)) });
  const setCapacity = (id: CapacityBandId | undefined) => setSearch({ capacity: id });
  const setPriceBand = (band: PriceBand | undefined) =>
    setSearch({ minPrice: band?.min, maxPrice: band?.max });

  // CLEAR ALL resets the five filter facets but, same precedent as the old
  // shop page, leaves the search term and sort order alone — those aren't
  // "filters" a shopper thinks of clearing from this button.
  const clearAllFilters = () =>
    setSearch({
      brand: undefined,
      department: undefined,
      category: undefined,
      capacity: undefined,
      minPrice: undefined,
      maxPrice: undefined,
    });
  const resetEverything = () => navigate({ search: {} });

  const activePills: ActivePill[] = [
    ...filters.brands.map((slug) => ({
      key: `brand-${slug}`,
      label: BRAND_OPTIONS.find((b) => b.slug === slug)?.name ?? slug,
      onRemove: () => toggleBrand(slug),
    })),
    ...filters.departments.map((slug) => ({
      key: `dept-${slug}`,
      label: RAIL_DEPARTMENTS.find((d) => d.slug === slug)?.name ?? slug,
      onRemove: () => toggleDepartment(slug),
    })),
    ...filters.categories.map((slug) => ({
      key: `cat-${slug}`,
      label: categoryNames[slug] ?? slug,
      onRemove: () => toggleCategory(slug),
    })),
    ...(filters.capacity
      ? [
          {
            key: "capacity",
            label: CAPACITY_BANDS.find((b) => b.id === filters.capacity)!.label,
            onRemove: () => setCapacity(undefined),
          },
        ]
      : []),
    ...(activePriceBand
      ? [{ key: "price", label: activePriceBand.label, onRemove: () => setPriceBand(undefined) }]
      : []),
  ];

  const activeCount = activeFilterCount(filters);
  const totalVariants = sorted.reduce((n, g) => n + g.variants.length, 0);
  const bulkOnlyMatches = matchBulkOnlyBrands(search.q ?? "");

  const selectedBrandNames = filters.brands
    .map((b) => BRAND_OPTIONS.find((o) => o.slug === b)?.name)
    .filter((n): n is string => Boolean(n));
  const selectedCategoryNames = filters.categories
    .map((c) => categoryNames[c])
    .filter((n): n is string => Boolean(n));

  let heading = "All Products";
  if (search.q) heading = `Search results for "${search.q}"`;
  else if (selectedBrandNames.length === 1 && selectedCategoryNames.length === 1) {
    heading = `${selectedBrandNames[0]} · ${selectedCategoryNames[0]}`;
  } else if (
    selectedBrandNames.length === 1 &&
    filters.categories.length === 0 &&
    filters.departments.length === 0
  ) {
    heading = selectedBrandNames[0]!;
  } else if (filters.departments.length === 1) {
    heading = RAIL_DEPARTMENTS.find((d) => d.slug === filters.departments[0])?.name ?? heading;
  }

  const sidebar = (
    <ShopFilterSidebar
      brandOptions={brandOptions}
      departmentOptions={departmentOptions}
      categoryOptions={categoryOptions}
      capacityOptions={capacityOptions}
      priceOptions={priceOptions}
      selectedBrands={filters.brands}
      selectedDepartments={filters.departments}
      selectedCategories={filters.categories}
      selectedCapacity={filters.capacity}
      selectedPriceBandId={activePriceBand?.id}
      onToggleBrand={toggleBrand}
      onToggleDepartment={toggleDepartment}
      onToggleCategory={toggleCategory}
      onSetCapacity={setCapacity}
      onSetPriceBand={setPriceBand}
      activePills={activePills}
      onClearAll={clearAllFilters}
    />
  );

  return (
    <div className="mx-auto max-w-[1280px] px-3 py-4 md:px-4">
      <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-3">
        <aside className="hidden lg:block lg:sticky lg:top-20 lg:self-start">{sidebar}</aside>

        <div>
          <div className="rounded-xl border border-border-subtle bg-white px-4 py-3">
            <h1 className="truncate font-display text-lg font-bold text-ink-primary sm:text-xl">
              {heading}
            </h1>
            <p className="price-num mt-0.5 text-xs text-ink-secondary">
              {isLoading
                ? "Loading catalogue…"
                : `Showing ${sorted.length.toLocaleString("en-IN")} product families (${totalVariants.toLocaleString("en-IN")} total variants)`}
            </p>
            <ShopSortBar
              value={filters.sort}
              onChange={(sort) => setSearch({ sort })}
              className="mt-1 border-t border-border-subtle"
            />
          </div>

          {bulkOnlyMatches.length > 0 && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {bulkOnlyMatches.map((brand) => (
                <Link
                  key={brand.slug}
                  to="/bulk-orders"
                  search={{ brand: brand.name }}
                  className="rounded-xl border border-border-subtle bg-white p-4 hover:border-brand-primary"
                >
                  <span className="inline-block rounded-button bg-status-warning/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-status-warning">
                    Bulk order only
                  </span>
                  <p className="mt-1.5 font-display text-base font-bold text-ink-primary">
                    {brand.name}
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    No retail SKUs — wholesale enquiry only. Tap to send your requirement.
                  </p>
                </Link>
              ))}
            </div>
          )}

          <ProductGroupGrid
            groups={sorted}
            loading={isLoading}
            onResetFilters={resetEverything}
            className="mt-3 pb-16 lg:pb-0"
          />
        </div>
      </div>

      <MobileShopBar
        sortValue={filters.sort}
        onSortChange={(sort) => setSearch({ sort })}
        activeCount={activeCount}
        resultCount={sorted.length}
        filterContent={sidebar}
      />
    </div>
  );
}
