# Swati Enterprises — Issue Register

Severity: **P0** purchase blocker · **P1** major customer issue ·
**P2** usability/design · **P3** optional enhancement.

Opened in Milestone 1 from code and database tracing. Milestone 2 adds the
full page-by-page audit and re-verifies the defects reported in the brief.

| Status | Count |
|---|---|
| Open | 7 |
| Fixed | 0 |
| Needs owner decision | 3 |

---

## SWE-001 — Yera Cosmos shows another SKU's catalogue scan — **P1, open**

- **Page:** `/product/yera-cosmos-mug-cup`, plus every listing that renders it.
- **Reproduction:** open the Cosmos Mug/Cup product. The 125 ml variant
  (`CT4.5U`) is the only one with `image_status = verified`, and it has no
  `image_url`.
- **Verified cause (traced in Milestone 1, not assumed):**
  `resolveProductImage()` in `src/components/store/ProductImage.tsx` falls
  through three steps. For `CT4.5U` —
  1. `image_url` → `null`
  2. `IMAGE_BY_VARIANT["CT4.5U"]` → **absent** from
     `src/lib/product-images.generated.ts` (only the combo key
     `"CT4.5U(6)+B6FL(6)"` exists)
  3. `IMAGE_BY_SLUG["yera-cosmos-mug-cup"]` → `/images/products/yera/CT6.jpg`

  So the 125 ml variant displays the **170 ml (CT6)** photograph. The brief
  reported the mismatch the other way round; the defect is real, the direction
  differs.
- **Compounding:** `CT6.jpg` measures **406 × 616** — a portrait catalogue
  sheet, confirmed by `sharp` metadata — rendered inside a square frame. The
  brief's 406 × 616 observation is accurate and still live.
- **Shopper impact:** the pictured product is not the product being bought, and
  the photo is a scan rather than a packshot.
- **Proposed solution:** remove the misleading product-level `IMAGE_BY_SLUG`
  entry, or point it at a verified packshot; never let a product-level fallback
  supply a photo for a variant that has a different `variant_code`. Re-crop or
  replace `CT6.jpg`. A crop alone cannot fix a wrong code.
- **Files:** `src/lib/product-images.generated.ts`,
  `src/components/store/ProductImage.tsx`, `scripts/` generator.
- **Acceptance test:** switching 125 → 170 → 250 ml changes the photo or shows
  an honest unavailable state; no variant ever renders a photo whose
  `variant_code` differs from the selected SKU.
- **Milestone:** 6 and 7.

## SWE-002 — Footer and shipping policy disagree on the ₹999 boundary — **P1, open**

- **Pages:** footer (site-wide) vs `/shipping-policy`.
- **Reproduction:** footer reads "Free Delhi delivery **above** Rs. 999"
  (`src/components/layout/Footer.tsx:7`). `/shipping-policy` reads "Free
  delivery on orders of Rs. 999 **and above**" plus "Flat Rs. 79 … below
  Rs. 999" (`src/routes/shipping-policy.tsx:22-23`).
- **Verified cause:** `src/lib/format.ts:65` computes
  `subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : SHIPPING_FEE` with the threshold at
  999 — so ₹999 exactly **is** free. The shipping policy matches the code; the
  footer contradicts both.
- **Shopper impact:** a shopper at exactly ₹999 is told they must spend more.
- **Proposed solution:** change the footer to "₹999 and above" to match the
  code and the policy. Single source of truth.
- **Acceptance test:** ₹998 charges ₹79; ₹999 and ₹1,000 are free; all three
  surfaces state the same rule.
- **Milestone:** 12.

## SWE-003 — Delivery PIN check declines every real customer address — **P0, open**

- **Page:** product detail PIN check, `/checkout`.
- **Reproduction:** enter any Delhi PIN other than 110096.
- **Verified cause:** `serviceable_pins` holds exactly **one** row — 110096,
  the Gazipur warehouse itself. `fetchServiceablePins()` returns that single
  value, so every other PIN falls through to `bulk-only`.
- **Shopper impact:** retail checkout is unreachable for every genuine
  customer. This is a launch blocker as data, not as code.
- **Proposed solution:** the owner must supply the real serviceable PIN list for
  East Delhi retail. Load it through `/admin/pins`. Until then the UI must not
  imply wider coverage than one PIN.
- **Needs owner decision:** yes — the actual delivery area.
- **Milestone:** 12.

## SWE-004 — 293 variants are hidden for want of usable photography — **P1, open**

- **Reproduction:** `image_status` distribution across 920 variants —
  `verified` 437, `variant_shared` 190, `needs_shoot` **277**,
  `needs_recrop` **16**.
- **Verified cause:** `src/lib/catalog.ts` excludes `needs_shoot`,
  `needs_recrop` and `missing` from every storefront listing query, so roughly
  **32% of the catalogue is invisible**, including Cosmos 170 ml and 250 ml.
- **Shopper impact:** real, buyable SKUs cannot be found or bought.
- **Proposed solution:** hiding is the honest short-term behaviour and should
  stay until photography exists. Milestone 7 produces a prioritised shot list;
  Milestone 14 records it for the owner.
- **Needs owner decision:** yes — supply packshots, or confirm these SKUs stay
  enquiry-only.
- **Milestone:** 7.

## SWE-005 — Rating UI renders against an empty reviews table — **P2, open**

- **Reproduction:** `reviews` has **0** rows, so every product's `rating` is
  `NULL` and `rating_count` is 0.
- **Verified cause:** `rating` is derived from `reviews`. No score is fabricated
  in the database. What is not yet verified is what `RatingChip.tsx` and the
  product/listing pages render for `NULL`, and whether structured data emits a
  rating regardless.
- **Shopper impact:** potentially an unexplained or empty rating, and
  potentially invalid `AggregateRating` structured data.
- **Proposed solution:** hide the rating entirely when `rating IS NULL`, and
  omit the matching structured data. Verify in Milestone 2.
- **Milestone:** 6 and 16.

## SWE-006 — 56 pre-existing lint errors — **P3, open**

- **Reproduction:** `npm run lint` → 56 errors, all `prettier/prettier`
  formatting, in `src/lib/product-images.generated.ts` and
  `src/routes/brand.$slug.tsx`.
- **Pre-existing:** yes — present at baseline `f225f9b`, before any programme
  change. All 56 are auto-fixable.
- **Proposed solution:** `npm run format` when a milestone already touches those
  files, so the fix is not an isolated unrelated commit.
- **Milestone:** 17.

## SWE-007 — `build:sitemap` emits placeholder domains — **P2, open**

- **Reproduction:** `npm run build` rewrites `public/sitemap.xml`; the
  regenerated file contains
  `https://REPLACE-WITH-YOUR-DOMAIN.example/product/...` entries.
- **Shopper impact:** none directly, but search engines receive unusable URLs if
  this output ever ships.
- **Proposed solution:** make the domain configurable and fail the build, or
  fall back to the deployment origin, when it is unset. Keep
  preview-indexing safeguards.
- **Needs owner decision:** yes — the canonical production domain.
- **Milestone:** 16.

---

## Reported in the brief, not yet verified

Carried into Milestone 2 for confirmation. These are test cases, not findings.

| Claim | Status |
|---|---|
| Horizontal overflow at 1363 px (1348 available vs 1469 document) | to verify — M2/M8 |
| Off-screen cart / account controls | to verify — M2/M8 |
| Narrow search field | to verify — M2/M8 |
| Repeated products and identical rows | to verify — M2 |
| Unrelated Harmony Tea Party Set text on Cosmos | to verify — M6 |
| Duplicate 975 ml / 750 ml on Pigeon Blitz and Clear Glass | to verify — M6 |
| Vague Dubblin names (Bold, Chess, Banjo) | to verify — M6 |
| Combined purchase/quote button | to verify — M11 |
| Contradictory delivery terms | **confirmed** as SWE-002 |
| Yera Cosmos image mismatch | **confirmed** as SWE-001 |
