import { Link } from "@tanstack/react-router";
import { Star, CheckCircle2 } from "lucide-react";
import type { ProductGroup } from "@/lib/catalog";
import { ProductImage } from "@/components/store/ProductImage";

const TRUST_ITEMS = [
  "100% Genuine Products",
  "Authorised Distributor Pricing",
  "Pan-India Bulk Shipping",
];

function defaultVariant(group: ProductGroup) {
  return group.variants.find((v) => v.id === group.defaultVariantId) ?? group.variants[0]!;
}

function MarqueeTile({ group }: { group: ProductGroup }) {
  const variant = defaultVariant(group);
  return (
    <Link
      to="/product/$slug"
      params={{ slug: group.slug }}
      search={{ variant: variant.sku }}
      aria-label={group.displayName}
      className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-card border border-border-subtle bg-surface-card p-2 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:h-36 sm:w-36"
    >
      <ProductImage
        name={group.displayName}
        brandSlug={group.brand.toLowerCase()}
        imageUrl={variant.media.primaryImage}
        {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
        className="h-full max-h-full w-full max-w-full object-contain"
      />
    </Link>
  );
}

/**
 * Centered copy up top, a full-bleed strip of real product photos
 * scrolling continuously underneath (image only — no name, price or
 * rating on a tile). The track never uses absolute positioning, so
 * nothing can clip on mobile; it is simply a horizontally overflowing
 * flex row, duplicated once for a seamless loop.
 */
export function HomeHero({
  pigeon,
  dubblin,
  yera,
  gallery,
}: {
  pigeon?: ProductGroup;
  dubblin?: ProductGroup;
  yera?: ProductGroup;
  gallery: ProductGroup[];
}) {
  const tiles = (
    gallery.length > 0 ? gallery : [pigeon, yera, dubblin].filter((g): g is ProductGroup => !!g)
  ).slice(0, 12);

  return (
    <section className="relative overflow-hidden border-b border-border-subtle bg-surface-canvas">
      <div className="mx-auto max-w-4xl px-4 pt-10 lg:pt-16">
        <div className="mx-auto flex flex-col items-center text-center">
          <span
            className="animate-rise inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-body"
            style={{ animationDelay: "0.05s" }}
          >
            <Star
              className="h-3.5 w-3.5 fill-action-primary text-action-primary"
              aria-hidden="true"
            />
            Authorised Pan-India Distributor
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
            Retail delivery across Delhi, wholesale &amp; bulk orders shipped pan-India.
          </p>

          <div
            className="animate-rise mt-7 flex flex-wrap justify-center gap-3"
            style={{ animationDelay: "0.35s" }}
          >
            <Link
              to="/shop"
              className="rounded-button bg-action-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-action-primary/25 transition hover:-translate-y-0.5 hover:bg-action-primary-hover"
            >
              Shop all products →
            </Link>
            <Link
              to="/bulk-orders"
              className="rounded-button border border-brand-primary px-6 py-3 text-sm font-semibold text-brand-primary transition hover:-translate-y-0.5 hover:bg-brand-primary-tint"
            >
              Bulk Quote
            </Link>
          </div>

          <ul
            className="animate-rise mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2"
            style={{ animationDelay: "0.45s" }}
          >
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
      </div>

      {tiles.length > 0 && (
        <div
          className="animate-rise relative mt-10 overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="flex w-max gap-4 animate-marquee hover:[animation-play-state:paused]">
            {[...tiles, ...tiles].map((group, i) => (
              <MarqueeTile key={`${group.groupId}-${i}`} group={group} />
            ))}
          </div>
        </div>
      )}

      <div className="h-6 lg:h-10" />
    </section>
  );
}
