import { Link } from "@tanstack/react-router";
import { Star, CheckCircle2 } from "lucide-react";
import type { ProductGroup } from "@/lib/catalog";
import { ProductImage, brandClass } from "@/components/store/ProductImage";
import { BrandPill } from "@/components/store/BrandPill";
import { rupees } from "@/lib/format";

const TRUST_ITEMS = [
  "100% Genuine Products",
  "Authorised Distributor Pricing",
  "Pan-India Bulk Shipping",
];

type HeroPick = {
  group: ProductGroup;
  /** Grid slot: upper-left, center (largest, foreground) or lower-right. */
  slot: "upper" | "center" | "lower";
};

function defaultVariant(group: ProductGroup) {
  return group.variants.find((v) => v.id === group.defaultVariantId) ?? group.variants[0]!;
}

const SLOT_STYLE: Record<HeroPick["slot"], string> = {
  upper: "left-0 top-0 z-10 w-36 animate-float sm:w-40",
  center: "left-1/2 top-1/3 z-20 w-44 -translate-x-1/2 animate-float sm:w-52",
  lower: "bottom-0 right-0 z-30 w-32 animate-float sm:w-36",
};

const SLOT_DELAY: Record<HeroPick["slot"], string> = {
  upper: "0s",
  center: "0.9s",
  lower: "1.8s",
};

const SLOT_DURATION: Record<HeroPick["slot"], string> = {
  upper: "6s",
  center: "7.2s",
  lower: "6.5s",
};

/** One floating product tile in the hero's orbit — real catalogue data only. */
function HeroProductCard({ pick }: { pick: HeroPick }) {
  const variant = defaultVariant(pick.group);
  const hasDiscount =
    variant.pricing.discountPercent > 0 && variant.pricing.mrp > variant.pricing.sellingPrice;

  return (
    <Link
      to="/product/$slug"
      params={{ slug: pick.group.slug }}
      search={{ variant: variant.sku }}
      className={`absolute rounded-card border border-border-subtle bg-surface-card p-3 shadow-xl transition-transform hover:-translate-y-1 ${SLOT_STYLE[pick.slot]}`}
      style={
        {
          "--tilt": "0deg",
          animationDelay: SLOT_DELAY[pick.slot],
          animationDuration: SLOT_DURATION[pick.slot],
        } as React.CSSProperties
      }
    >
      <div className="aspect-square overflow-hidden rounded-media bg-surface-media">
        <ProductImage
          name={pick.group.baseName}
          brandSlug={pick.group.brand.toLowerCase()}
          imageUrl={variant.media.primaryImage}
          {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
        />
      </div>
      <BrandPill brand={pick.group.brand} className="mt-2" />
      <p className="line-clamp-1 text-xs font-semibold text-ink-primary">{pick.group.baseName}</p>
      {variant.rating != null && (
        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted">
          <Star className="h-3 w-3 fill-action-primary text-action-primary" />
          {variant.rating.toFixed(1)}
          {variant.ratingCount ? ` (${variant.ratingCount.toLocaleString("en-IN")} reviews)` : null}
        </p>
      )}
      <p className="price-num mt-1 flex items-baseline gap-1.5">
        <span className="text-sm font-bold text-ink-primary">
          {rupees(variant.pricing.sellingPrice)}
        </span>
        {hasDiscount && (
          <span className="rounded bg-action-primary/10 px-1 text-[10px] font-bold text-action-primary">
            {variant.pricing.discountPercent}% OFF
          </span>
        )}
      </p>
    </Link>
  );
}

/**
 * Split hero: copy + trust signals on the left, three real floating product
 * cards orbiting over a slowly rotating ring motif on the right.
 *
 * Picks are the best-rated, photographed product from each brand shelf
 * (already curated by `curateGroupsForShelf`) — no invented prices, ratings
 * or review counts, unlike a generic mock.
 */
export function HomeHero({
  pigeon,
  dubblin,
  yera,
  totalGroups,
  totalSkus,
}: {
  pigeon?: ProductGroup;
  dubblin?: ProductGroup;
  yera?: ProductGroup;
  totalGroups: number;
  totalSkus: number;
}) {
  const picks: HeroPick[] = [
    ...(yera ? [{ group: yera, slot: "upper" as const }] : []),
    ...(pigeon ? [{ group: pigeon, slot: "center" as const }] : []),
    ...(dubblin ? [{ group: dubblin, slot: "lower" as const }] : []),
  ];

  return (
    <section className="relative overflow-hidden border-b border-border-subtle bg-surface-canvas">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 lg:grid-cols-12 lg:py-16">
        {/* ---- copy ---- */}
        <div className="lg:col-span-5">
          <span
            className="animate-rise inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-body"
            style={{ animationDelay: "0.05s" }}
          >
            <Star
              className="h-3.5 w-3.5 fill-action-primary text-action-primary"
              aria-hidden="true"
            />
            Authorised Distributor
          </span>

          <h1
            className="animate-rise mt-5 font-display text-4xl font-bold leading-[1.1] text-brand-primary sm:text-5xl lg:text-6xl"
            style={{ animationDelay: "0.15s" }}
          >
            Genuine Pigeon,{" "}
            <span className="relative inline-block">
              Dubblin
              <svg
                aria-hidden="true"
                viewBox="0 0 120 14"
                className="absolute -bottom-1.5 left-0 h-3 w-full text-action-primary"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 11C20 2 100 2 118 11"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </span>{" "}
            &amp; Yera
          </h1>

          <p
            className="animate-rise mt-5 max-w-xl text-base text-ink-body sm:text-lg"
            style={{ animationDelay: "0.25s" }}
          >
            {totalSkus > 0 ? `${totalSkus.toLocaleString("en-IN")}+` : "900+"} genuine SKUs across{" "}
            {totalGroups > 0 ? totalGroups.toLocaleString("en-IN") : "our"} product lines — retail
            delivery across Delhi, wholesale &amp; bulk orders shipped pan-India.
          </p>

          <div
            className="animate-rise mt-7 flex flex-wrap gap-3"
            style={{ animationDelay: "0.35s" }}
          >
            <Link
              to="/shop"
              className="rounded-button bg-action-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-action-primary/25 transition hover:-translate-y-0.5 hover:bg-action-primary-hover"
            >
              Shop all products
            </Link>
            <Link
              to="/bulk-orders"
              className="rounded-button border border-brand-primary px-6 py-3 text-sm font-semibold text-brand-primary transition hover:-translate-y-0.5 hover:bg-brand-primary-tint"
            >
              Bulk Quote
            </Link>
          </div>

          <ul className="animate-rise mt-8 space-y-2" style={{ animationDelay: "0.45s" }}>
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-ink-body">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-brand-emerald-accent"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* ---- orbit ---- */}
        <div
          className="animate-rise relative min-h-[320px] lg:col-span-7 lg:min-h-[440px]"
          style={{ animationDelay: "0.3s" }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 400 400"
            className="animate-orbit absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 text-border-subtle sm:h-[32rem] sm:w-[32rem]"
          >
            <circle cx="200" cy="200" r="190" stroke="currentColor" strokeWidth="1" fill="none" />
            <circle cx="200" cy="200" r="150" stroke="currentColor" strokeWidth="1" fill="none" />
            <circle cx="200" cy="200" r="110" stroke="currentColor" strokeWidth="1" fill="none" />
            <path
              d="M200 10 A190 190 0 0 1 390 200"
              stroke="var(--cta-cart)"
              strokeOpacity="0.45"
              strokeWidth="2"
              fill="none"
            />
          </svg>

          {picks.length > 0 ? (
            picks.map((pick) => <HeroProductCard key={pick.group.groupId} pick={pick} />)
          ) : (
            <div
              className={`${brandClass("")} absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-card border border-border-subtle bg-surface-card`}
            />
          )}
        </div>
      </div>
    </section>
  );
}
