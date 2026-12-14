import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { curateGroupsForShelf, fetchProductGroups } from "@/lib/catalog";
import { ProductShelf } from "@/components/store/ProductShelf";
import { HomeAboutSection } from "@/components/store/HomeAboutSection";
import { HomeHero } from "@/components/store/HomeHero";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Swati Enterprises — Cookware, Bottles & Glassware, Delhi" },
      {
        name: "description",
        content:
          "Shop genuine Pigeon cookware, Dubblin bottles and Yera glassware. Retail delivery across Delhi, bulk orders shipped pan-India.",
      },
      { property: "og:title", content: "Swati Enterprises — Home & Kitchen essentials" },
      {
        property: "og:description",
        content: "Authorised Delhi retailer for Pigeon, Dubblin and Yera Glassware.",
      },
    ],
  }),
  component: Home,
});

const SHELF_SIZE = 10;
const VALUE_PICK_MAX_PRICE = 499;

function Home() {
  // Same ["product-groups"] query key every grid page uses, so this is one
  // shared cache entry for the whole app rather than a refetch per route.
  const { data: productGroups, isLoading } = useQuery({
    queryKey: ["product-groups"],
    queryFn: fetchProductGroups,
  });
  const totalSkus = useMemo(
    () => (productGroups ?? []).reduce((n, g) => n + g.variants.length, 0),
    [productGroups],
  );

  const pigeonShelf = useMemo(
    () =>
      curateGroupsForShelf(
        (productGroups ?? []).filter((g) => g.brand === "Pigeon"),
        SHELF_SIZE,
      ),
    [productGroups],
  );
  const yeraShelf = useMemo(
    () =>
      curateGroupsForShelf(
        (productGroups ?? []).filter((g) => g.brand === "Yera"),
        SHELF_SIZE,
      ),
    [productGroups],
  );
  const dubblinShelf = useMemo(
    () =>
      curateGroupsForShelf(
        (productGroups ?? []).filter((g) => g.brand === "Dubblin"),
        SHELF_SIZE,
      ),
    [productGroups],
  );
  const valueShelf = useMemo(
    () =>
      curateGroupsForShelf(
        (productGroups ?? []).filter((g) => g.priceRange.min <= VALUE_PICK_MAX_PRICE),
        SHELF_SIZE,
      ),
    [productGroups],
  );
  // No orders/reviews data exists yet to rank real sales, so this is a
  // provisional "best sellers" pick: the best-photographed, best-rated item
  // across each brand shelf. Swap in real sales data once it exists.
  const bestSellers = useMemo(
    () =>
      [pigeonShelf[0], yeraShelf[0], dubblinShelf[0], pigeonShelf[1], dubblinShelf[1]].filter(
        (g): g is NonNullable<typeof g> => g != null,
      ),
    [pigeonShelf, yeraShelf, dubblinShelf],
  );

  return (
    <div>
      <HomeHero
        bestSellers={bestSellers}
        totalGroups={productGroups?.length ?? 0}
        totalSkus={totalSkus}
      />

      <div className="mx-auto max-w-7xl space-y-3 px-2 pb-10 pt-6 md:px-4">
        <ProductShelf
          title="Best of Pigeon Cookware & Appliances"
          viewAllHref="/shop?brand=Pigeon"
          groups={pigeonShelf}
          loading={isLoading}
        />
        <ProductShelf
          title="Yera Glassware & Serving Bowls"
          viewAllHref="/shop?brand=Yera"
          groups={yeraShelf}
          loading={isLoading}
        />
        <ProductShelf
          title="Dubblin Bottles, Flasks & Lunch Boxes"
          viewAllHref="/shop?brand=Dubblin"
          groups={dubblinShelf}
          loading={isLoading}
        />
        <ProductShelf
          title="Everyday Value Picks Under ₹499"
          viewAllHref="/shop?maxPrice=499"
          groups={valueShelf}
          loading={isLoading}
        />

        <HomeAboutSection />
      </div>
    </div>
  );
}
