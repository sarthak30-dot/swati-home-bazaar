/** Run with: npm run test */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import type { ProductGroup } from "./catalog.ts";
import { emptyFilterState, filterGroups } from "./shop-facets.ts";

function group(overrides: Partial<ProductGroup>): ProductGroup {
  return {
    groupId: "group-1",
    slug: "dubblin-modern-bottle",
    brand: "Dubblin",
    baseName: "Modern Vacuum Insulated Stainless Steel Bottle",
    department: "bottles",
    category: "dubblin-vacuum-bottles",
    variantAxisLabel: "Capacity",
    defaultVariantId: "v-1",
    priceRange: { min: 399, max: 399 },
    description: { summary: "", highlights: [] },
    variants: [
      {
        id: "v-1",
        sku: "DUB-MOD-500",
        label: "500 ml",
        capacity: "500 ml",
        packSize: 1,
        pricing: { mrp: 599, sellingPrice: 399, discountPercent: 33, currency: "INR" },
        inventory: { status: "in_stock", dispatchNote: "" },
        media: { primaryImage: null, gallery: [], hasVerifiedImage: false },
        specs: {},
      },
    ],
    ...overrides,
  };
}

test("a multi-word search matches brand and title words independently, not as one phrase", () => {
  const groups = [group({})];
  assert.equal(filterGroups(groups, { ...emptyFilterState(), q: "Dubblin Modern" }).length, 1);
  assert.equal(filterGroups(groups, { ...emptyFilterState(), q: "Pigeon Modern" }).length, 0);
});

test("a search term matching only a variant's SKU/model code still finds the group", () => {
  const groups = [group({})];
  assert.equal(filterGroups(groups, { ...emptyFilterState(), q: "DUB-MOD-500" }).length, 1);
});
