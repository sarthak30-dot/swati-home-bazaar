import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { curateForShelf, fetchBrandBest, fetchProductGroups, fetchValuePicks } from "@/lib/catalog";
import { variantCountBySku } from "@/lib/variant-grouping";
import { ProductShelf } from "@/components/store/ProductShelf";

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

function Home() {
  // Same ["product-groups"] query key every grid page uses, so this is one
  // shared cache entry for the whole app rather than a refetch per route.
  const { data: productGroups } = useQuery({
    queryKey: ["product-groups"],
    queryFn: fetchProductGroups,
  });
  const variantCounts = useMemo(
    () => (productGroups ? variantCountBySku(productGroups) : {}),
    [productGroups],
  );
  const totalSkus = useMemo(
    () => (productGroups ?? []).reduce((n, g) => n + g.variants.length, 0),
    [productGroups],
  );

  const { data: pigeonPool, isLoading: pigeonLoading } = useQuery({
    queryKey: ["brand-best", "pigeon"],
    queryFn: () => fetchBrandBest("pigeon"),
  });
  const { data: yeraPool, isLoading: yeraLoading } = useQuery({
    queryKey: ["brand-best", "yera"],
    queryFn: () => fetchBrandBest("yera"),
  });
  const { data: dubblinPool, isLoading: dubblinLoading } = useQuery({
    queryKey: ["brand-best", "dubblin"],
    queryFn: () => fetchBrandBest("dubblin"),
  });
  const { data: valuePool, isLoading: valueLoading } = useQuery({
    queryKey: ["value-picks", 499],
    queryFn: () => fetchValuePicks(499),
  });

  // Curation guardrail: only rows with a real, resolvable photo, deduped by
  // that photo, so no broken boxes or repeated pictures reach the homepage.
  const pigeonItems = useMemo(
    () => (pigeonPool ? curateForShelf(pigeonPool, SHELF_SIZE) : []),
    [pigeonPool],
  );
  const yeraItems = useMemo(
    () => (yeraPool ? curateForShelf(yeraPool, SHELF_SIZE) : []),
    [yeraPool],
  );
  const dubblinItems = useMemo(
    () => (dubblinPool ? curateForShelf(dubblinPool, SHELF_SIZE) : []),
    [dubblinPool],
  );
  const valueItems = useMemo(
    () => (valuePool ? curateForShelf(valuePool, SHELF_SIZE) : []),
    [valuePool],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-3 px-2 pb-10 pt-3 md:px-4">
      <section className="overflow-hidden rounded-[4px] bg-brand-primary px-6 py-8 text-white md:px-10 md:py-10">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/70">
          Chandni Chowk, Delhi
        </p>
        <h1 className="mt-2 max-w-2xl font-display text-2xl font-bold sm:text-3xl">
          Genuine Pigeon, Yera &amp; Dubblin — wholesale and retail pricing
        </h1>
        <p className="price-num mt-3 text-sm text-white/85 sm:text-base">
          {(productGroups?.length ?? 0).toLocaleString("en-IN")} Product Lines &middot;{" "}
          {totalSkus.toLocaleString("en-IN")} Genuine SKUs
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/shop"
            className="rounded-[2px] bg-white px-5 py-2.5 text-sm font-bold text-brand-primary hover:bg-white/90"
          >
            Shop all products
          </Link>
          <Link
            to="/bulk-orders"
            className="rounded-[2px] border border-white/40 px-5 py-2.5 text-sm font-bold hover:bg-white/10"
          >
            Enquire about bulk orders
          </Link>
        </div>
      </section>

      <ProductShelf
        title="Best of Pigeon Cookware & Appliances"
        viewAllSearch={{ brands: "pigeon" }}
        items={pigeonItems}
        variantCounts={variantCounts}
        loading={pigeonLoading}
      />
      <ProductShelf
        title="Yera Glassware & Serving Bowls"
        viewAllSearch={{ brands: "yera" }}
        items={yeraItems}
        variantCounts={variantCounts}
        loading={yeraLoading}
      />
      <ProductShelf
        title="Dubblin Bottles, Flasks & Lunch Boxes"
        viewAllSearch={{ brands: "dubblin" }}
        items={dubblinItems}
        variantCounts={variantCounts}
        loading={dubblinLoading}
      />
      <ProductShelf
        title="Everyday Value Picks Under ₹499"
        viewAllSearch={{ max: 499 }}
        items={valueItems}
        variantCounts={variantCounts}
        loading={valueLoading}
      />
    </div>
  );
}
