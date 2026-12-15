import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { curateGroupsForShelf, fetchProductGroups, type ProductGroup } from "@/lib/catalog";
import { HeroOrbital } from "@/components/store/hero-variants/HeroOrbital";
import { HeroMarquee } from "@/components/store/hero-variants/HeroMarquee";
import { HeroParallaxCollage } from "@/components/store/hero-variants/HeroParallaxCollage";
import { HeroStackedCarousel } from "@/components/store/hero-variants/HeroStackedCarousel";
import type { HeroVariantProps } from "@/components/store/hero-variants/types";

export const Route = createFileRoute("/hero-preview")({
  head: () => ({
    meta: [{ title: "Hero option preview — internal" }],
  }),
  component: HeroPreview,
});

const GALLERY_SIZE_PER_BRAND = 4;

type OptionId = "orbit" | "marquee" | "collage" | "carousel";

const OPTIONS: {
  id: OptionId;
  label: string;
  blurb: string;
}[] = [
  {
    id: "orbit",
    label: "A — Orbit (current live hero)",
    blurb:
      "Three photos float over slowly rotating rings with desktop pointer parallax. This is what's live today, included as the baseline to compare against.",
  },
  {
    id: "marquee",
    label: "B — Marquee",
    blurb:
      "Copy sits centered up top; a continuous horizontal strip of product photos scrolls underneath (pauses on hover). Reads as a wide, busy catalogue teaser rather than a split hero.",
  },
  {
    id: "collage",
    label: "C — Parallax collage",
    blurb:
      "Five overlapping photos scattered at different sizes/rotations over soft brand-colour blobs, each drifting at its own depth and nudging toward the cursor. The most editorial/visual option.",
  },
  {
    id: "carousel",
    label: "D — Stacked carousel",
    blurb:
      "One product card at a time, crossfading into the next every ~3s with a faint stacked deck behind it, plus dots to jump directly to a product. The calmest, most focused option.",
  },
];

function HeroPreview() {
  const [active, setActive] = useState<OptionId>("orbit");

  const { data: productGroups, isLoading } = useQuery({
    queryKey: ["product-groups"],
    queryFn: fetchProductGroups,
  });

  const totalSkus = useMemo(
    () => (productGroups ?? []).reduce((n, g) => n + g.variants.length, 0),
    [productGroups],
  );

  const pigeonShelf = useMemo(
    () =>
      curateGroupsForShelf(
        (productGroups ?? []).filter((g) => g.brand === "Pigeon"),
        GALLERY_SIZE_PER_BRAND,
      ),
    [productGroups],
  );
  const yeraShelf = useMemo(
    () =>
      curateGroupsForShelf(
        (productGroups ?? []).filter((g) => g.brand === "Yera"),
        GALLERY_SIZE_PER_BRAND,
      ),
    [productGroups],
  );
  const dubblinShelf = useMemo(
    () =>
      curateGroupsForShelf(
        (productGroups ?? []).filter((g) => g.brand === "Dubblin"),
        GALLERY_SIZE_PER_BRAND,
      ),
    [productGroups],
  );

  // Interleave brands (Pigeon, Yera, Dubblin, Pigeon, Yera, Dubblin, ...) so
  // the wider options never show three Pigeon photos in a row.
  const gallery = useMemo(() => {
    const out: ProductGroup[] = [];
    for (let i = 0; i < GALLERY_SIZE_PER_BRAND; i++) {
      if (pigeonShelf[i]) out.push(pigeonShelf[i]!);
      if (yeraShelf[i]) out.push(yeraShelf[i]!);
      if (dubblinShelf[i]) out.push(dubblinShelf[i]!);
    }
    return out;
  }, [pigeonShelf, yeraShelf, dubblinShelf]);

  const variantProps: HeroVariantProps = {
    ...(pigeonShelf[0] ? { pigeon: pigeonShelf[0] } : {}),
    ...(dubblinShelf[0] ? { dubblin: dubblinShelf[0] } : {}),
    ...(yeraShelf[0] ? { yera: yeraShelf[0] } : {}),
    gallery,
    totalGroups: productGroups?.length ?? 0,
    totalSkus,
  };

  const current = OPTIONS.find((o) => o.id === active)!;

  return (
    <div className="min-h-screen bg-surface-canvas pb-16">
      <div className="border-b border-border-subtle bg-surface-card">
        <div className="mx-auto max-w-7xl px-4 py-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Internal preview — not linked from the live site
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-brand-primary">
            Homepage hero: 4 options to choose from
          </h1>

          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Hero layout option">
            {OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active === option.id}
                onClick={() => setActive(option.id)}
                className={`rounded-button border px-4 py-2 text-sm font-semibold transition ${
                  active === option.id
                    ? "border-action-primary bg-action-primary text-white shadow-sm"
                    : "border-border-subtle bg-surface-canvas text-ink-body hover:border-action-primary/50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <p className="mt-3 max-w-3xl text-sm text-ink-body">{current.blurb}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="mx-auto max-w-7xl px-4 py-20 text-center text-ink-muted">
          Loading products…
        </div>
      ) : (
        <>
          {active === "orbit" && <HeroOrbital {...variantProps} />}
          {active === "marquee" && <HeroMarquee {...variantProps} />}
          {active === "collage" && <HeroParallaxCollage {...variantProps} />}
          {active === "carousel" && <HeroStackedCarousel {...variantProps} />}
        </>
      )}
    </div>
  );
}
