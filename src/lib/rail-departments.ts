/**
 * Homepage department-rail taxonomy.
 *
 * Deliberately separate from `DEPARTMENTS` in ./departments.ts, which remains
 * untouched and keeps driving the header's mobile menu and the /department/
 * $slug pages. This file exists only because the rail's six labels
 * (Cookware, Glassware & Bowls, Bottles & Flasks, Lunch Boxes, Kitchen
 * Appliances, Storage Jars) cut the catalogue differently from that
 * taxonomy's six (in particular, splitting one "Drinkware & Bottles"
 * department into "Glassware & Bowls" vs "Bottles & Flasks", and narrowing
 * "Storage & Serveware" down to just jars) — re-deriving it here keeps that
 * split from leaking into navigation it wasn't asked to change.
 *
 * The split is by function, not material: a glass water bottle is a bottle
 * (pigeon-water-bottles-clear-glass), and an insulated steel travel mug is a
 * flask (dubblin-ss-vacuum-mugs / dubblin-ss-double-wall-mugs), because
 * that's where a shopper looking for either would actually look.
 */

export type RailDepartmentSlug =
  | "cookware"
  | "glassware-bowls"
  | "bottles-flasks"
  | "lunch-boxes"
  | "kitchen-appliances"
  | "storage-jars";

export type RailDepartment = {
  slug: RailDepartmentSlug;
  name: string;
  categorySlugs: string[];
};

export const RAIL_DEPARTMENTS: RailDepartment[] = [
  {
    slug: "cookware",
    name: "Cookware",
    categorySlugs: [
      "pigeon-pressure-cookers",
      "pigeon-non-stick-cookware",
      "pigeon-stainless-steel-cookware",
      "pigeon-tri-ply-cookware",
      "pigeon-cast-iron-cookware-imperi",
      "pigeon-non-stick-cookware-storm",
      "pigeon-non-stick-gift-sets",
      "pigeon-hard-anodised-cookware",
      "pigeon-cast-iron-cookware-imperi-luxe",
      "pigeon-die-cast-cookware",
    ],
  },
  {
    slug: "glassware-bowls",
    name: "Glassware & Bowls",
    categorySlugs: [
      "yera-tumblers",
      "yera-tumblers-coated",
      "yera-beer-juice-mugs",
      "yera-cups-mugs",
      "yera-wine-glasses",
      "yera-bowls",
      "yera-ice-cream-bowls",
      "yera-int-l-series",
      "yera-combo-packs",
      "yera-lemon-set-jug",
    ],
  },
  {
    slug: "bottles-flasks",
    name: "Bottles & Flasks",
    categorySlugs: [
      "pigeon-water-bottles-vacuum-ss",
      "pigeon-water-bottles-pu-insulated",
      "pigeon-water-bottles-single-wall",
      "pigeon-water-bottles-clear-glass",
      "pigeon-water-bottles-thermo-cup",
      "dubblin-ss-vacuum-bottles",
      "dubblin-ss-vacuum-mugs",
      "dubblin-ss-double-wall-mugs",
      "dubblin-ss-single-wall-bottles",
      "yera-sipper-bottles",
    ],
  },
  {
    slug: "lunch-boxes",
    name: "Lunch Boxes",
    categorySlugs: ["dubblin-ss-pu-insulated-lunch-boxes", "pigeon-lunch-boxes"],
  },
  {
    slug: "kitchen-appliances",
    name: "Kitchen Appliances",
    categorySlugs: [
      "pigeon-gas-cooktops",
      "pigeon-mixer-grinders-juicers",
      "pigeon-rice-cookers",
      "pigeon-kettles-kessels",
      "pigeon-gas-cooktops-ss",
      "pigeon-chimneys",
      "pigeon-small-appliances",
      "pigeon-hobs",
      "pigeon-electric-ovens-otgs",
      "pigeon-induction-cooktops",
      "pigeon-air-fryers",
      "pigeon-infrared-cooktops",
    ],
  },
  {
    slug: "storage-jars",
    name: "Storage Jars",
    categorySlugs: ["yera-jars", "dubblin-ss-containers"],
  },
];

export function railDepartmentBySlug(slug: string): RailDepartment | undefined {
  return RAIL_DEPARTMENTS.find((d) => d.slug === slug);
}
