import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Star, CheckCircle2 } from "lucide-react";
import type { ProductGroup } from "@/lib/catalog";
import { ProductImage, brandClass } from "@/components/store/ProductImage";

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
  upper: "left-0 top-0 z-10 w-32 sm:w-40",
  center: "left-1/2 top-1/3 z-20 w-40 sm:w-52",
  lower: "bottom-0 right-0 z-30 w-28 sm:w-36",
};

// Each slot's static transform, composed with the pointer-parallax
// translate (set via --hero-parallax) as a second transform function —
// the center slot needs its -50% recentring to survive the composition,
// which a Tailwind `-translate-x-1/2` utility can't do once this element
// also carries an inline `transform`.
const SLOT_BASE_TRANSFORM: Record<HeroPick["slot"], string> = {
  upper: "",
  center: "translateX(-50%) ",
  lower: "",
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

/** Desktop-only pointer depth: upper/center/lower track the cursor at
 *  increasing offsets so the trio reads as floating at different heights.
 *  `data-depth` is consumed by the parallax effect below. */
const SLOT_DEPTH: Record<HeroPick["slot"], number> = {
  upper: 6,
  center: 12,
  lower: 18,
};

/** One floating product tile in the hero's orbit — image only, no name,
 *  price or rating on the tile itself.
 *
 *  Two layers: the outer div carries the slot position and the pointer-
 *  parallax translate (set imperatively via --hero-parallax, see the effect
 *  in HomeHero below); the inner Link carries the `animate-float` bob.
 *  They can't share one element because a CSS animation's `transform`
 *  overrides any inline `transform` on the same property every frame. */
function HeroProductCard({ pick }: { pick: HeroPick }) {
  const variant = defaultVariant(pick.group);

  return (
    <div
      data-depth={SLOT_DEPTH[pick.slot]}
      className={`hero-parallax-card absolute transition-transform ${SLOT_STYLE[pick.slot]}`}
      style={{
        transform: `${SLOT_BASE_TRANSFORM[pick.slot]}var(--hero-parallax, translate3d(0,0,0))`,
      }}
    >
      <Link
        to="/product/$slug"
        params={{ slug: pick.group.slug }}
        search={{ variant: variant.sku }}
        aria-label={pick.group.displayName}
        className="animate-float block overflow-hidden rounded-card border border-border-subtle bg-surface-card p-2 shadow-xl transition-transform hover:-translate-y-1"
        style={{
          animationDelay: SLOT_DELAY[pick.slot],
          animationDuration: SLOT_DURATION[pick.slot],
        }}
      >
        <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-media bg-surface-media p-2">
          <ProductImage
            name={pick.group.displayName}
            brandSlug={pick.group.brand.toLowerCase()}
            imageUrl={variant.media.primaryImage}
            {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
            className="h-full max-h-full w-full max-w-full object-contain"
          />
        </div>
      </Link>
    </div>
  );
}

/** Mobile/tablet (< lg): same three tiles, laid out in a plain responsive
 *  row instead of absolute floating slots, so nothing clips on narrow
 *  screens. */
function HeroMobileTile({ pick }: { pick: HeroPick }) {
  const variant = defaultVariant(pick.group);
  return (
    <Link
      to="/product/$slug"
      params={{ slug: pick.group.slug }}
      search={{ variant: variant.sku }}
      aria-label={pick.group.displayName}
      className="flex aspect-square w-full items-center justify-center rounded-media border border-border-subtle bg-surface-media p-2"
    >
      <ProductImage
        name={pick.group.displayName}
        brandSlug={pick.group.brand.toLowerCase()}
        imageUrl={variant.media.primaryImage}
        {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
        className="max-h-full max-w-full w-auto h-auto object-contain"
      />
    </Link>
  );
}

/**
 * Split hero: copy + trust signals on the left, three real product photos
 * floating over a slowly rotating ring motif on the right (desktop), or a
 * plain 3-up row (mobile/tablet) — no name, price or rating on the tiles.
 *
 * Picks are the best-rated, photographed product from each brand shelf
 * (already curated by `curateGroupsForShelf`).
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

  const orbitRef = useRef<HTMLDivElement>(null);

  // Desktop-only pointer parallax: nudges each floating card by its
  // data-depth (6/12/18px) toward the cursor. Skipped entirely for touch
  // pointers and for prefers-reduced-motion.
  useEffect(() => {
    const container = orbitRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const cards = Array.from(
      container.querySelectorAll<HTMLElement>(".hero-parallax-card"),
    );

    function handleMove(e: PointerEvent) {
      const rect = container!.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      for (const card of cards) {
        const depth = Number(card.dataset["depth"] ?? 0);
        card.style.setProperty(
          "--hero-parallax",
          `translate3d(${(relX * depth).toFixed(1)}px, ${(relY * depth).toFixed(1)}px, 0)`,
        );
      }
    }

    function reset() {
      for (const card of cards) card.style.setProperty("--hero-parallax", "translate3d(0,0,0)");
    }

    container.addEventListener("pointermove", handleMove);
    container.addEventListener("pointerleave", reset);
    return () => {
      container.removeEventListener("pointermove", handleMove);
      container.removeEventListener("pointerleave", reset);
    };
  }, []);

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
              Shop all products →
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

        {/* ---- right column: orbit (lg+) / plain 3-up row (mobile) ---- */}
        {picks.length > 0 ? (
          <>
            {/* Mobile & tablet: no absolute positioning, no orbit rings — a
                clean 3-up row so no PNG is ever cropped on a narrow screen. */}
            <div className="grid grid-cols-3 gap-2.5 lg:hidden">
              {picks.map((pick) => (
                <HeroMobileTile key={pick.group.groupId} pick={pick} />
              ))}
            </div>

            {/* Desktop: orbital rings + 3D floating trio with pointer parallax. */}
            <div
              ref={orbitRef}
              className="animate-rise relative hidden min-h-[440px] lg:col-span-7 lg:block"
              style={{ animationDelay: "0.3s" }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 400 400"
                className="animate-orbit pointer-events-none absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 text-border-subtle"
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
                <circle cx="200" cy="10" r="4" fill="var(--cta-cart)" fillOpacity="0.6" />
                <circle cx="390" cy="200" r="4" fill="var(--cta-cart)" fillOpacity="0.6" />
                <circle cx="200" cy="390" r="4" fill="var(--cta-cart)" fillOpacity="0.35" />
              </svg>

              {picks.map((pick) => (
                <HeroProductCard key={pick.group.groupId} pick={pick} />
              ))}
            </div>
          </>
        ) : (
          <div
            className={`${brandClass("")} relative hidden min-h-[320px] lg:col-span-7 lg:block`}
          >
            <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-card border border-border-subtle bg-surface-card" />
          </div>
        )}
      </div>
    </section>
  );
}
