import { Link } from "@tanstack/react-router";
import type { ProductGroup } from "@/lib/catalog";
import { ProductImage } from "@/components/store/ProductImage";
import { HeroCopy } from "./HeroCopy";
import { defaultVariant, type HeroVariantProps } from "./types";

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

/** Option B — Marquee: copy is centered up top, a full-bleed strip of
 *  product photos scrolls continuously underneath. Different structure
 *  from the split two-column heroes (stacked, not side by side), and the
 *  track never uses absolute positioning so nothing can clip on mobile —
 *  it is simply a horizontally overflowing flex row. */
export function HeroMarquee({
  pigeon,
  dubblin,
  yera,
  gallery,
  totalGroups,
  totalSkus,
}: HeroVariantProps) {
  const tiles = (
    gallery.length > 0 ? gallery : [pigeon, yera, dubblin].filter((g): g is ProductGroup => !!g)
  ).slice(0, 10);

  return (
    <section className="relative overflow-hidden border-b border-border-subtle bg-surface-canvas">
      <div className="mx-auto max-w-4xl px-4 pt-10 lg:pt-16">
        <HeroCopy totalGroups={totalGroups} totalSkus={totalSkus} align="center" />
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
