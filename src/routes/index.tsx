import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { curateGroupsForShelf, fetchProductGroups, type ProductGroup } from "@/lib/catalog";
import { ProductShelf } from "@/components/store/ProductShelf";
import { FeaturedProductsSection } from "@/components/store/FeaturedProductsSection";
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
  // Interleaved brand picks (Pigeon, Yera, Dubblin, ...) for the hero's
  // scrolling marquee, so it never shows three same-brand photos in a row.
  const heroGallery = useMemo(() => {
    const out: ProductGroup[] = [];
    for (let i = 0; i < 4; i++) {
      if (pigeonShelf[i]) out.push(pigeonShelf[i]!);
      if (yeraShelf[i]) out.push(yeraShelf[i]!);
      if (dubblinShelf[i]) out.push(dubblinShelf[i]!);
    }
    return out;
  }, [pigeonShelf, yeraShelf, dubblinShelf]);
  const valueShelf = useMemo(
    () =>
      curateGroupsForShelf(
        (productGroups ?? []).filter((g) => g.priceRange.min <= VALUE_PICK_MAX_PRICE),
        SHELF_SIZE,
      ),
    [productGroups],
  );

  return (
    <div>
      <HomeHero
        {...(pigeonShelf[0] ? { pigeon: pigeonShelf[0] } : {})}
        {...(dubblinShelf[0] ? { dubblin: dubblinShelf[0] } : {})}
        {...(yeraShelf[0] ? { yera: yeraShelf[0] } : {})}
        gallery={heroGallery}
      />

      <div className="mx-auto max-w-7xl space-y-3 px-2 pb-10 pt-6 md:px-4">
        <FeaturedProductsSection groups={productGroups ?? []} loading={isLoading} />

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
