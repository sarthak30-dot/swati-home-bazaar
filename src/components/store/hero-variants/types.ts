import type { ProductGroup } from "@/lib/catalog";

/** Shared input for every hero layout option: the same three brand picks
 *  the live hero already uses, plus a wider `gallery` (verified-photo
 *  groups across brands, already deduped by curateGroupsForShelf) for the
 *  options that want more than three tiles. */
export type HeroVariantProps = {
  pigeon?: ProductGroup;
  dubblin?: ProductGroup;
  yera?: ProductGroup;
  gallery: ProductGroup[];
  totalGroups: number;
  totalSkus: number;
};

export function defaultVariant(group: ProductGroup) {
  return group.variants.find((v) => v.id === group.defaultVariantId) ?? group.variants[0]!;
}
