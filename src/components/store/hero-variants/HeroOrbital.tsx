import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import type { ProductGroup } from "@/lib/catalog";
import { ProductImage, brandClass } from "@/components/store/ProductImage";
import { HeroCopy } from "./HeroCopy";
import { defaultVariant, type HeroVariantProps } from "./types";

type Pick = { group: ProductGroup; slot: "upper" | "center" | "lower" };

const SLOT_STYLE: Record<Pick["slot"], string> = {
  upper: "left-0 top-0 z-10 w-32 sm:w-40",
  center: "left-1/2 top-1/3 z-20 w-40 sm:w-52",
  lower: "bottom-0 right-0 z-30 w-28 sm:w-36",
};
const SLOT_BASE_TRANSFORM: Record<Pick["slot"], string> = {
  upper: "",
  center: "translateX(-50%) ",
  lower: "",
};
const SLOT_DELAY: Record<Pick["slot"], string> = { upper: "0s", center: "0.9s", lower: "1.8s" };
const SLOT_DURATION: Record<Pick["slot"], string> = { upper: "6s", center: "7.2s", lower: "6.5s" };
const SLOT_DEPTH: Record<Pick["slot"], number> = { upper: 6, center: 12, lower: 18 };

function Card({ pick }: { pick: Pick }) {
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

function MobileTile({ pick }: { pick: Pick }) {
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

/** Option A — Orbit: this is the live hero's current layout (floating
 *  3-card trio over rotating rings, with pointer parallax), included so
 *  it can be compared side by side with the three new options rather than
 *  judged from memory. */
export function HeroOrbital({ pigeon, dubblin, yera, totalGroups, totalSkus }: HeroVariantProps) {
  const picks: Pick[] = [
    ...(yera ? [{ group: yera, slot: "upper" as const }] : []),
    ...(pigeon ? [{ group: pigeon, slot: "center" as const }] : []),
    ...(dubblin ? [{ group: dubblin, slot: "lower" as const }] : []),
  ];
  const orbitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = orbitRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const cards = Array.from(container.querySelectorAll<HTMLElement>(".hero-parallax-card"));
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
        <div className="lg:col-span-5">
          <HeroCopy totalGroups={totalGroups} totalSkus={totalSkus} />
        </div>

        {picks.length > 0 ? (
          <>
            <div className="grid grid-cols-3 gap-2.5 lg:hidden">
              {picks.map((pick) => (
                <MobileTile key={pick.group.groupId} pick={pick} />
              ))}
            </div>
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
                <circle
                  cx="200"
                  cy="200"
                  r="190"
                  stroke="currentColor"
                  strokeWidth="1"
                  fill="none"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="150"
                  stroke="currentColor"
                  strokeWidth="1"
                  fill="none"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="110"
                  stroke="currentColor"
                  strokeWidth="1"
                  fill="none"
                />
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
                <Card key={pick.group.groupId} pick={pick} />
              ))}
            </div>
          </>
        ) : (
          <div className={`${brandClass("")} relative hidden min-h-[320px] lg:col-span-7 lg:block`}>
            <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-card border border-border-subtle bg-surface-card" />
          </div>
        )}
      </div>
    </section>
  );
}
