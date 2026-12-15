import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { ProductGroup } from "@/lib/catalog";
import { ProductImage } from "@/components/store/ProductImage";
import { HeroCopy } from "./HeroCopy";
import { defaultVariant, type HeroVariantProps } from "./types";

const AUTO_ADVANCE_MS = 3200;

function CarouselCard({
  group,
  isActive,
  stackIndex,
}: {
  group: ProductGroup;
  isActive: boolean;
  stackIndex: number;
}) {
  const variant = defaultVariant(group);
  return (
    <Link
      to="/product/$slug"
      params={{ slug: group.slug }}
      search={{ variant: variant.sku }}
      aria-label={group.displayName}
      aria-hidden={!isActive}
      tabIndex={isActive ? 0 : -1}
      className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-card border border-border-subtle bg-surface-card p-4 shadow-xl transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        opacity: isActive ? 1 : 0,
        transform: isActive
          ? "translateY(0) scale(1)"
          : `translateY(${8 + stackIndex * 6}px) scale(${1 - stackIndex * 0.03})`,
        zIndex: isActive ? 20 : 10 - stackIndex,
        pointerEvents: isActive ? "auto" : "none",
      }}
    >
      <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-media bg-surface-media p-3">
        <ProductImage
          name={group.displayName}
          brandSlug={group.brand.toLowerCase()}
          imageUrl={variant.media.primaryImage}
          {...(variant.capacity !== undefined ? { capacity: variant.capacity } : {})}
          className="h-full max-h-full w-full max-w-full object-contain"
        />
      </div>
    </Link>
  );
}

/** Option D — Stacked carousel: one card at a time, crossfading into the
 *  next with a slight stacked-deck offset behind it. Auto-advances every
 *  ~3.2s, pauses on hover/focus, and the dots let a visitor jump straight
 *  to a product. `prefers-reduced-motion` turns off the auto-advance and
 *  the crossfade so the deck is browsed by dot clicks alone. */
export function HeroStackedCarousel({
  pigeon,
  dubblin,
  yera,
  gallery,
  totalGroups,
  totalSkus,
}: HeroVariantProps) {
  const groups = (
    gallery.length > 0 ? gallery : [pigeon, yera, dubblin].filter((g): g is ProductGroup => !!g)
  ).slice(0, 6);

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (groups.length <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % groups.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [groups.length, paused]);

  return (
    <section className="relative overflow-hidden border-b border-border-subtle bg-surface-canvas">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-5">
          <HeroCopy totalGroups={totalGroups} totalSkus={totalSkus} />
        </div>

        {groups.length > 0 && (
          <div
            className="animate-rise relative mx-auto aspect-square w-full max-w-sm lg:col-span-7 lg:max-w-md"
            style={{ animationDelay: "0.3s" }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            {groups.map((group, i) => {
              const isActive = i === active;
              const stackIndex = (i - active + groups.length) % groups.length;
              return (
                <CarouselCard
                  key={group.groupId}
                  group={group}
                  isActive={isActive}
                  stackIndex={stackIndex}
                />
              );
            })}

            {groups.length > 1 && (
              <div className="absolute -bottom-9 left-1/2 flex -translate-x-1/2 gap-2">
                {groups.map((group, i) => (
                  <button
                    key={group.groupId}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Show ${group.displayName}`}
                    aria-current={i === active}
                    className={`h-2.5 rounded-full transition-all ${
                      i === active
                        ? "w-6 bg-action-primary"
                        : "w-2.5 bg-border-subtle hover:bg-action-primary/50"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
