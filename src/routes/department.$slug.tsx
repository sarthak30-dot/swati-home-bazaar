import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchCategories, fetchProductGroups, filterListableGroups } from "@/lib/catalog";
import { departmentBySlug } from "@/lib/departments";
import {
  BRAND_OPTIONS,
  CAPACITY_BANDS,
  PRICE_BANDS,
  activeFilterCount,
  brandFacetOptions,
  capacityFacetOptions,
  categoryFacetOptions,
  filterGroups,
  priceFacetOptions,
  sortGroups,
  type CapacityBandId,
  type PriceBand,
  type ShopFilterState,
  type SortId,
} from "@/lib/shop-facets";
import { ShopFilterSidebar, type ActivePill } from "@/components/store/ShopFilterSidebar";
import { ShopSortBar } from "@/components/store/ShopSortBar";
import { ProductGroupGrid } from "@/components/store/ProductGroupGrid";
import { MobileShopBar } from "@/components/store/MobileShopBar";

type DeptSearch = {
  q?: string | undefined;
  brand?: string | undefined;
  category?: string | undefined;
  capacity?: string | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
  sort?: string | undefined;
};

export const Route = createFileRoute("/department/$slug")({
  validateSearch: (search: Record<string, unknown>): DeptSearch => ({
    q: search["q"] ? String(search["q"]) : undefined,
    brand: search["brand"] ? String(search["brand"]) : undefined,
    category: search["category"] ? String(search["category"]) : undefined,
    capacity: search["capacity"] ? String(search["capacity"]) : undefined,
    minPrice: search["minPrice"] != null ? Number(search["minPrice"]) : undefined,
    maxPrice: search["maxPrice"] != null ? Number(search["maxPrice"]) : undefined,
    sort: search["sort"] ? String(search["sort"]) : undefined,
  }),
  head: ({ params }) => {
    const dept = departmentBySlug(params.slug);
    const name = dept?.name ?? "Shop";
    return {
      meta: [
        { title: `${name} — Swati Enterprises` },
        {
          name: "description",
          content: dept
            ? `${dept.blurb}. Shop ${name.toLowerCase()} from Pigeon, Dubblin and Yera at Swati Enterprises, Delhi.`
            : "Shop home and kitchen essentials at Swati Enterprises, Delhi.",
        },
        { property: "og:title", content: `${name} — Swati Enterprises` },
      ],
    };
  },
  component: DepartmentPage,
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

function DepartmentPage() {
  const { slug } = Route.useParams();
  const dept = departmentBySlug(slug);
  if (!dept) throw notFound();

  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/department/$slug" });

  const filters: ShopFilterState = useMemo(
    () => ({
      q: search.q ?? "",
      brands: splitParam(search.brand).map((b) => b.toLowerCase()),
      departments: [],
      categories: splitParam(search.category),
      capacity: (search.capacity as CapacityBandId) || undefined,
      minPrice: search.minPrice,
      maxPrice: search.maxPrice,
      sort: (search.sort as SortId) || "relevance",
    }),
    [search],
  );

  const setSearch = (patch: Partial<DeptSearch>) =>
    navigate({ search: (prev: DeptSearch) => ({ ...prev, ...patch }) });

  const { data: categories } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const categoryNames = useMemo(
    () => Object.fromEntries((categories ?? []).map((c) => [c.slug, c.name])),
    [categories],
  );

  // Same ["product-groups"] query key every other grid page uses.
  const { data: productGroups, isLoading } = useQuery({
    queryKey: ["product-groups"],
    queryFn: fetchProductGroups,
  });

  // Pinned to this department's categories before any of the shopper's own
  // facets apply — the department itself isn't a filter on this page, it's
  // the page's scope, so it never shows as a removable pill or a sidebar
  // section (ShopFilterSidebar's showDepartment={false} below).
  const scopedGroups = useMemo(
    () =>
      filterListableGroups(productGroups ?? []).filter((g) =>
        dept.categorySlugs.includes(g.category),
      ),
    [productGroups, dept],
  );

  const filtered = useMemo(() => filterGroups(scopedGroups, filters), [scopedGroups, filters]);
  const sorted = useMemo(
    () => sortGroups(filtered, filters.sort, filters.q),
    [filtered, filters.sort, filters.q],
  );

  const brandOptions = useMemo(
    () => brandFacetOptions(scopedGroups, filters),
    [scopedGroups, filters],
  );
  const categoryOptions = useMemo(
    () => categoryFacetOptions(scopedGroups, filters, categoryNames),
    [scopedGroups, filters, categoryNames],
  );
  const capacityOptions = useMemo(
    () => capacityFacetOptions(scopedGroups, filters),
    [scopedGroups, filters],
  );
  const priceOptions = useMemo(
    () => priceFacetOptions(scopedGroups, filters),
    [scopedGroups, filters],
  );

  const activePriceBand = PRICE_BANDS.find(
    (b) => b.min === filters.minPrice && b.max === filters.maxPrice,
  );

  const toggleBrand = (slug_: string) =>
    setSearch({ brand: joinParam(toggled(filters.brands, slug_)) });
  const toggleCategory = (slug_: string) =>
    setSearch({ category: joinParam(toggled(filters.categories, slug_)) });
  const setCapacity = (id: CapacityBandId | undefined) => setSearch({ capacity: id });
  const setPriceBand = (band: PriceBand | undefined) =>
    setSearch({ minPrice: band?.min, maxPrice: band?.max });

  const clearAllFilters = () =>
    setSearch({
      brand: undefined,
      category: undefined,
      capacity: undefined,
      minPrice: undefined,
      maxPrice: undefined,
    });
  const resetEverything = () => navigate({ search: {} });

  const activePills: ActivePill[] = [
    ...filters.brands.map((b) => ({
      key: `brand-${b}`,
      label: BRAND_OPTIONS.find((o) => o.slug === b)?.name ?? b,
      onRemove: () => toggleBrand(b),
    })),
    ...filters.categories.map((c) => ({
      key: `cat-${c}`,
      label: categoryNames[c] ?? c,
      onRemove: () => toggleCategory(c),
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

  const sidebar = (
    <ShopFilterSidebar
      brandOptions={brandOptions}
      departmentOptions={[]}
      categoryOptions={categoryOptions}
      capacityOptions={capacityOptions}
      priceOptions={priceOptions}
      selectedBrands={filters.brands}
      selectedDepartments={[]}
      selectedCategories={filters.categories}
      selectedCapacity={filters.capacity}
      selectedPriceBandId={activePriceBand?.id}
      onToggleBrand={toggleBrand}
      onToggleDepartment={() => {}}
      onToggleCategory={toggleCategory}
      onSetCapacity={setCapacity}
      onSetPriceBand={setPriceBand}
      activePills={activePills}
      onClearAll={clearAllFilters}
      showDepartment={false}
    />
  );

  return (
    <div>
      <section className="border-b border-border bg-gold-tint">
        <div className="mx-auto max-w-[1280px] px-3 py-10 md:px-4">
          <nav className="text-xs text-muted-foreground">
            <Link to="/" className="hover:text-gold">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-foreground">{dept.name}</span>
          </nav>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{dept.name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-foreground/80 sm:text-base">{dept.blurb}</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-3 py-4 md:px-4">
        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-3">
          <aside className="hidden lg:block lg:sticky lg:top-20 lg:self-start">{sidebar}</aside>

          <div>
            <div className="rounded-xl border border-border-subtle bg-white px-4 py-3">
              <h2 className="truncate font-display text-lg font-bold text-ink-primary sm:text-xl">
                All {dept.name}
              </h2>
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
    </div>
  );
}
