import { Link } from "@tanstack/react-router";
import { Star, CheckCircle2 } from "lucide-react";
import type { ProductGroup } from "@/lib/catalog";
import { ProductImage, brandClass } from "@/components/store/ProductImage";

const TRUST_ITEMS = [
  "100% Genuine Products",
  "Authorised Distributor Pricing",
  "Pan-India Bulk Shipping",
];

/** Grid slot: four tiles orbiting the ring motif, largest in the centre. */
const SLOT_STYLE = [
  "left-0 top-0 z-10 w-28 animate-float sm:w-36",
  "right-0 top-4 z-10 w-24 animate-float sm:w-32",
  "left-1/2 top-1/3 z-20 w-40 -translate-x-1/2 animate-float sm:w-52",
  "bottom-0 left-4 z-30 w-24 animate-float sm:w-32",
  "bottom-2 right-0 z-30 w-28 animate-float sm:w-36",
] as const;

const SLOT_DELAY = ["0s", "0.6s", "0.9s", "1.3s", "1.8s"] as const;
const SLOT_DURATION = ["6s", "6.8s", "7.2s", "6.3s", "6.5s"] as const;

function defaultVariant(group: ProductGroup) {
  return group.variants.find((v) => v.id === group.defaultVariantId) ?? group.variants[0]!;
}

/** One floating best-seller tile — photo only, no name, price or rating. */
function HeroBestSellerTile({ group, index }: { group: ProductGroup; index: number }) {
  const variant = defaultVariant(group);

  return (
    <Link
      to="/product/$slug"
      params={{ slug: group.slug }}
      search={{ variant: variant.sku }}
      aria-label={group.baseName}
      className={`absolute aspect-square overflow-hidden rounded-card border border-border-subtle bg-surface-card shadow-xl transition-transform hover:-translate-y-1 ${SLOT_STYLE[index]}`}
      style={{
        animationDelay: SLOT_DELAY[index],
        animationDuration: SLOT_DURATION[index],
      }}
    >
      <ProductImage
        name={group.baseName}
        brandSlug={group.brand.toLowerCase()}
        imageUrl={variant.media.primaryImage}
        {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
        className="h-full w-full"
      />
    </Link>
  );
}

/**
 * Split hero: copy + trust signals on the left, our best-selling products
 * floating over a slowly rotating ring motif on the right — photos only, no
 * names, prices or ratings on the tiles themselves.
 */
export function HomeHero({
  bestSellers,
  totalGroups,
  totalSkus,
}: {
  bestSellers: ProductGroup[];
  totalGroups: number;
  totalSkus: number;
}) {
  const picks = bestSellers.slice(0, SLOT_STYLE.length);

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
            Our Best Sellers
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
            picks.map((group, index) => (
              <HeroBestSellerTile key={group.groupId} group={group} index={index} />
            ))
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
