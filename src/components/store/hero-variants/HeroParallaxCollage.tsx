import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import type { ProductGroup } from "@/lib/catalog";
import { ProductImage } from "@/components/store/ProductImage";
import { HeroCopy } from "./HeroCopy";
import { defaultVariant, type HeroVariantProps } from "./types";

type CollageSlot = {
  className: string;
  depth: number;
  tilt: number;
  delay: string;
  duration: string;
};

/** Five scattered, overlapping tiles of varying size/rotation — desktop
 *  only. Each carries its own pointer-parallax depth and float timing so
 *  the collage reads as a loose stack of photos rather than a grid. */
const SLOTS: CollageSlot[] = [
  {
    className: "left-[4%] top-[6%] z-20 w-28 sm:w-36",
    depth: 10,
    tilt: -6,
    delay: "0s",
    duration: "7.5s",
  },
  {
    className: "left-[34%] top-0 z-30 w-36 sm:w-48",
    depth: 16,
    tilt: 4,
    delay: "0.6s",
    duration: "6.8s",
  },
  {
    className: "right-[6%] top-[12%] z-10 w-24 sm:w-32",
    depth: 8,
    tilt: 8,
    delay: "1.1s",
    duration: "7.2s",
  },
  {
    className: "left-[10%] bottom-[4%] z-10 w-24 sm:w-32",
    depth: 14,
    tilt: 5,
    delay: "1.7s",
    duration: "7s",
  },
  {
    className: "right-[14%] bottom-0 z-20 w-32 sm:w-40",
    depth: 20,
    tilt: -4,
    delay: "0.3s",
    duration: "6.4s",
  },
];

function CollageTile({ group, slot }: { group: ProductGroup; slot: CollageSlot }) {
  const variant = defaultVariant(group);
  return (
    <div
      data-depth={slot.depth}
      className={`hero-collage-card absolute transition-transform ${slot.className}`}
      style={{ transform: "var(--hero-parallax, translate3d(0,0,0))" }}
    >
      <Link
        to="/product/$slug"
        params={{ slug: group.slug }}
        search={{ variant: variant.sku }}
        aria-label={group.displayName}
        className="animate-collage-drift block overflow-hidden rounded-card border border-border-subtle bg-surface-card p-2 shadow-xl transition-transform hover:-translate-y-1 hover:scale-[1.03]"
        style={
          {
            animationDelay: slot.delay,
            animationDuration: slot.duration,
            "--tilt": `${slot.tilt}deg`,
            transform: `rotate(${slot.tilt}deg)`,
          } as React.CSSProperties
        }
      >
        <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-media bg-surface-media p-2">
          <ProductImage
            name={group.displayName}
            brandSlug={group.brand.toLowerCase()}
            imageUrl={variant.media.primaryImage}
            {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
            className="h-full max-h-full w-full max-w-full object-contain"
          />
        </div>
      </Link>
    </div>
  );
}

function MobileTile({ group }: { group: ProductGroup }) {
  const variant = defaultVariant(group);
  return (
    <Link
      to="/product/$slug"
      params={{ slug: group.slug }}
      search={{ variant: variant.sku }}
      aria-label={group.displayName}
      className="flex aspect-square w-full items-center justify-center rounded-media border border-border-subtle bg-surface-media p-2"
    >
      <ProductImage
        name={group.displayName}
        brandSlug={group.brand.toLowerCase()}
        imageUrl={variant.media.primaryImage}
        {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
        className="max-h-full max-w-full w-auto h-auto object-contain"
      />
    </Link>
  );
}

/** Option C — Parallax collage: a loose stack of five product photos at
 *  different depths/rotations over soft forest-emerald / warm-brass blobs,
 *  each tile drifting independently and nudging toward the pointer at its
 *  own depth. Mobile drops the absolute collage entirely for a plain 2x2+1
 *  grid, same as the other options' mobile fallback — nothing here is ever
 *  cropped on a narrow screen. */
export function HeroParallaxCollage({
  pigeon,
  dubblin,
  yera,
  gallery,
  totalGroups,
  totalSkus,
}: HeroVariantProps) {
  const groups = (
    gallery.length >= 5 ? gallery : [pigeon, yera, dubblin].filter((g): g is ProductGroup => !!g)
  ).slice(0, 5);
  const collageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = collageRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const cards = Array.from(container.querySelectorAll<HTMLElement>(".hero-collage-card"));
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
      {/* decorative blurred blobs behind the collage, desktop only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-10 hidden h-72 w-72 rounded-full bg-brand-primary-tint blur-3xl lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 hidden h-80 w-80 rounded-full bg-action-primary/10 blur-3xl lg:block"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-5">
          <HeroCopy totalGroups={totalGroups} totalSkus={totalSkus} />
        </div>

        {groups.length > 0 ? (
          <>
            <div className="grid grid-cols-3 gap-2.5 lg:hidden">
              {groups.slice(0, 3).map((g) => (
                <MobileTile key={g.groupId} group={g} />
              ))}
            </div>
            <div
              ref={collageRef}
              className="animate-rise relative hidden min-h-[460px] lg:col-span-7 lg:block"
              style={{ animationDelay: "0.3s" }}
            >
              {groups.map((g, i) => (
                <CollageTile key={g.groupId} group={g} slot={SLOTS[i % SLOTS.length]!} />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
