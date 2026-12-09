/**
 * Run with: npm run test
 *
 * Pins the parent-child grouping rules verified in the Prompt 1 dry run
 * (scripts/analyze-variant-groups.mjs) against the typed engine the app runs.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import type { CatalogVariant } from "./catalog.ts";
import {
  deriveBaseName,
  extractCapacityToken,
  groupCatalogVariants,
  variantCountBySku,
} from "./variant-grouping.ts";

const noImage = { resolveImage: () => null };

function row(overrides: Partial<CatalogVariant>): CatalogVariant {
  return {
    id: overrides.sku_id ?? "id-1",
    sku_id: "SKU-1",
    variant_code: null,
    capacity_or_size: null,
    color: null,
    mrp: 100,
    selling_price: 100,
    stock_qty: 20,
    pack_or_carton_qty: null,
    image_url: null,
    created_at: "2026-01-01T00:00:00Z",
    discount_pct: 0,
    product_id: "product-1",
    product_name: "Test Product",
    product_slug: "test-product",
    description: null,
    specifications: null,
    is_active: true,
    brand_id: "brand-1",
    brand_name: "Pigeon",
    brand_slug: "pigeon",
    color_hex: "#000",
    light_color_hex: "#fff",
    category_id: "cat-1",
    category_name: "Test Category",
    category_slug: "pigeon-pressure-cookers",
    rating: null,
    rating_count: 0,
    ...overrides,
  };
}

test("explicit volume and dimension units are parsed and normalized to ml/mm", () => {
  assert.deepEqual(extractCapacityToken("Hot Kettle 1.5L", null, "pigeon-kettles-kessels"), {
    raw: "1.5L",
    kind: "volume",
    sortValue: 1500,
    confidence: "explicit",
    source: "title",
  });
  assert.deepEqual(
    extractCapacityToken("Crystal Glass Kettle", "600 ml", "pigeon-kettles-kessels"),
    {
      raw: "600 ml",
      kind: "volume",
      sortValue: 600,
      confidence: "explicit",
      source: "variant.capacity_or_size",
    },
  );
});

test("a bare number is inferred as ml outside cookware, mm inside it", () => {
  assert.equal(extractCapacityToken("Venus Serving Bowl", "350", "yera-bowls")?.sortValue, 350);
  assert.equal(extractCapacityToken("Venus Serving Bowl", "350", "yera-bowls")?.kind, "volume");

  const fryPan = extractCapacityToken("Storm Fry Pan 200", null, "pigeon-non-stick-cookware-storm");
  assert.equal(fryPan?.kind, "size");
  assert.equal(fryPan?.sortValue, 200);
  assert.equal(fryPan?.confidence, "inferred-category");
});

test("pack/piece counts are parsed as their own kind", () => {
  const token = extractCapacityToken("6 Pcs Casserole Set", null, "pigeon-non-stick-cookware");
  assert.equal(token?.kind, "count");
  assert.equal(token?.sortValue, 6);
});

test("baseName strips a title-sourced bare-number token", () => {
  const token = extractCapacityToken("Storm Fry Pan 200", null, "pigeon-non-stick-cookware-storm");
  assert.equal(deriveBaseName("Storm Fry Pan 200", token, null), "Storm Fry Pan");
});

test("a field-sourced token is left in the title — nothing there to strip", () => {
  // "1.8L" matches catalog_variants.capacity_or_size first, so stripToken leaves
  // the title alone; only the trailing color comes off. Verified against the
  // committed dry-run report (reports/variant-groups-preview.json): the real
  // "Evoke Kettle" family groups as baseName "Evoke Kettle 1.8L", not "Evoke Kettle".
  const token = extractCapacityToken("Evoke Kettle 1.8L Blue", "1.8L", "pigeon-kettles-kessels");
  assert.equal(deriveBaseName("Evoke Kettle 1.8L Blue", token, "Blue"), "Evoke Kettle 1.8L");
});

test("baseName is unchanged when the capacity lives only in capacity_or_size", () => {
  const token = extractCapacityToken("Polo Bowl", "990", "yera-bowls");
  assert.equal(deriveBaseName("Polo Bowl", token, null), "Polo Bowl");
});

test("same-capacity siblings group together and resolve by color", () => {
  const groups = groupCatalogVariants(
    [
      row({
        sku_id: "A",
        product_name: "Evoke Kettle 1.8L Blue",
        capacity_or_size: "1.8L",
        color: "Blue",
        category_slug: "pigeon-kettles-kessels",
        selling_price: 1000,
      }),
      row({
        sku_id: "B",
        product_name: "Evoke Kettle 1.8L Red",
        capacity_or_size: "1.8L",
        color: "Red",
        category_slug: "pigeon-kettles-kessels",
        selling_price: 900,
      }),
    ],
    noImage,
  );
  assert.equal(groups.length, 1);
  const group = groups[0]!;
  assert.equal(group.baseName, "Evoke Kettle 1.8L");
  assert.equal(group.variants.length, 2);
  assert.equal(group.variantAxisLabel, "Capacity & Color");
  // lowest-priced in-stock variant wins the default slot
  assert.equal(group.defaultVariantId, "B");
  assert.deepEqual(group.priceRange, { min: 900, max: 1000 });
});

test("unrelated brand/category combinations never collapse into one group", () => {
  const groups = groupCatalogVariants(
    [
      row({
        sku_id: "A",
        product_name: "Venus 3 Burner (Jumbo)",
        brand_slug: "pigeon",
        brand_name: "Pigeon",
        category_slug: "pigeon-gas-cooktops",
      }),
      row({
        sku_id: "B",
        product_name: "Venus Serving Bowl",
        capacity_or_size: "350",
        brand_slug: "yera",
        brand_name: "Yera",
        category_slug: "yera-bowls",
      }),
    ],
    noImage,
  );
  assert.equal(groups.length, 2);
});

test("discount percent, pack size and inventory status follow the documented rules", () => {
  const groups = groupCatalogVariants(
    [
      row({ sku_id: "IN", mrp: 200, selling_price: 150, stock_qty: 50 }),
      row({
        sku_id: "LOW",
        product_name: "Different Product",
        mrp: 100,
        selling_price: 100,
        stock_qty: 3,
      }),
      row({
        sku_id: "BULK",
        product_name: "Yet Another",
        mrp: 100,
        selling_price: 100,
        stock_qty: 0,
        pack_or_carton_qty: 24,
      }),
      row({ sku_id: "OUT", product_name: "Last One", mrp: 100, selling_price: 100, stock_qty: 0 }),
    ],
    noImage,
  );
  const bySku = new Map(groups.flatMap((g) => g.variants).map((v) => [v.sku, v]));

  assert.equal(bySku.get("IN")!.pricing.discountPercent, 25);
  assert.equal(bySku.get("IN")!.inventory.status, "in_stock");
  assert.equal(bySku.get("LOW")!.inventory.status, "low_stock");
  assert.equal(bySku.get("BULK")!.inventory.status, "bulk_inquiry");
  assert.equal(bySku.get("BULK")!.packSize, 1); // carton qty is not a retail pack
  assert.equal(bySku.get("OUT")!.inventory.status, "out_of_stock");
});

test("variantCountBySku reports the group size for every sku in it, including singles", () => {
  const groups = groupCatalogVariants(
    [
      row({
        sku_id: "175",
        product_name: "Storm Fry Pan 175",
        category_slug: "pigeon-non-stick-cookware-storm",
      }),
      row({
        sku_id: "200",
        product_name: "Storm Fry Pan 200",
        category_slug: "pigeon-non-stick-cookware-storm",
      }),
      row({ sku_id: "SOLO", product_name: "One-Off Gift Set" }),
    ],
    noImage,
  );
  const counts = variantCountBySku(groups);
  assert.equal(counts["175"], 2);
  assert.equal(counts["200"], 2);
  assert.equal(counts["SOLO"], 1);
});

test("media.hasVerifiedImage reflects whether resolveImage found a real photo", () => {
  const withImage = groupCatalogVariants([row({ sku_id: "HAS-IMG" })], {
    resolveImage: () => "https://example.com/photo.jpg",
  });
  const without = groupCatalogVariants([row({ sku_id: "NO-IMG" })], noImage);

  assert.equal(withImage[0]!.variants[0]!.media.hasVerifiedImage, true);
  assert.equal(withImage[0]!.variants[0]!.media.primaryImage, "https://example.com/photo.jpg");
  assert.equal(without[0]!.variants[0]!.media.hasVerifiedImage, false);
  assert.equal(without[0]!.variants[0]!.media.primaryImage, null);
});

test("rating and ratingCount pass through from the row when present, omitted when not", () => {
  const rated = groupCatalogVariants(
    [row({ sku_id: "RATED", rating: 4.6, rating_count: 120 })],
    noImage,
  );
  const unrated = groupCatalogVariants([row({ sku_id: "UNRATED" })], noImage);

  assert.equal(rated[0]!.variants[0]!.rating, 4.6);
  assert.equal(rated[0]!.variants[0]!.ratingCount, 120);
  assert.equal("rating" in unrated[0]!.variants[0]!, false);
  assert.equal("ratingCount" in unrated[0]!.variants[0]!, false);
});
