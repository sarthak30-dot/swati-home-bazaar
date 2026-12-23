# Swati Enterprises — Issue Register

Severity: **P0** purchase blocker · **P1** major customer issue ·
**P2** usability/design · **P3** optional enhancement.

Opened in Milestone 1 from code and database tracing. Milestone 2 adds the
full page-by-page audit and re-verifies the defects reported in the brief.

| Status | Count |
|---|---|
| Open | 14 |
| Fixed | 0 |
| Closed as not-a-defect | 1 |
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

## SWE-005 — Rating UI against an empty reviews table — **closed, not a defect**

- **Reproduction:** `reviews` has **0** rows, so every product's `rating` is
  `NULL` and `rating_count` is 0.
- **Verified cause:** `rating` is derived from `reviews`. No score is fabricated
  in the database. What is not yet verified is what `RatingChip.tsx` and the
  product/listing pages render for `NULL`, and whether structured data emits a
  rating regardless.
- **Shopper impact:** potentially an unexplained or empty rating, and
  potentially invalid `AggregateRating` structured data.
- **Milestone 2 outcome: closed.** Both call sites already guard correctly.
  `product.$slug.tsx:380` renders `RatingChip` only when
  `activeVariant.rating != null && activeVariant.ratingCount`, and
  `ProductJsonLd` at `:548` adds `aggregateRating` under the same condition.
  `RatingChip` is the only rating component and has exactly one call site.
  No fabricated or empty rating reaches a shopper, and no invalid
  `AggregateRating` is emitted. No change required.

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

## SWE-008 — Header overflows horizontally from 1280 px to ~1515 px — **P0, open**

- **Pages:** all 22 routes.
- **Reproduction:** `npx playwright test tests/e2e/audit-baseline.spec.ts`.
  66 of 176 route x width checks fail.

  | Viewport | Document | Overflow |
  |---|---|---|
  | 1280 | 1435 | +155 px |
  | 1363 | 1476 | +113 px |
  | 1440 | 1515 | +75 px |

  360, 390, 768, 1024 and 1920 are clean.
- **Verified cause:** `src/components/layout/Header.tsx` turns the full desktop
  nav on at `xl:flex` (line 72) — Tailwind's `xl` is 1280 px — but logo + nav +
  actions need about 1435 px. Both that nav and the actions nav at line 114
  carry `shrink-0`, so neither can give way and the document is forced wider
  than the viewport. The long `navLabel` strings ("Pigeon Cookware",
  "Yera Glassware", "Dubblin Flasks") are what tip it over.
- **Shopper impact:** the page scrolls sideways and the cart control sits
  partly off-screen on common laptop widths. Confirms the brief's 1363 px
  report (measured 1476 vs the reported 1469) and extends it by two widths.
- **Proposed solution:** raise the switch to `2xl` (1536 px), allow the nav to
  shrink or truncate, shorten the labels. **Never** mask it with
  `overflow-hidden` on the root.
- **Acceptance test:** `scrollWidth <= clientWidth + 1` at every width from 360
  to 1920, and the cart control fully inside the viewport.
- **Milestone:** 8.

## SWE-009 — No SSR data loader: slug titles, no h1, no structured data — **P1, open**

- **Pages:** every route; worst on `/product/$slug`.
- **Reproduction:** fetch the production build's HTML —
  `curl http://127.0.0.1:4173/product/yera-ksm-jar`. Title is
  **`yera-ksm-jar — Swati Enterprises`** (the raw slug), there is **no `<h1>`**,
  **no JSON-LD** and no price. Payload 20 KB.
- **Verified cause:** stated in the code itself at
  `src/routes/product.$slug.tsx:516` — "this app has no SSR data loader on any
  route yet, so nothing on this page, JSON-LD included, is present in the very
  first server-rendered HTML today." `ProductJsonLd` writes its payload in a
  `useEffect`, so it exists only after hydration.
- **Shopper impact:** search engines index a slug as the page title with no
  heading, no price and no product data. Also the main driver of SWE-010.
- **Proposed solution:** add SSR loaders so title, `<h1>`, price and JSON-LD
  are in the first response. Replace slug titles with the readable product name.
- **Milestone:** 11 and 16.

## SWE-010 — Core Web Vitals fail on the main pages — **P1, open**

- **Reproduction:** Lighthouse 13.9.1, local production build, median of 3:

  | Route | Perf | LCP | CLS | TBT |
  |---|---|---|---|---|
  | `/` | 66 | **9,382 ms** | **0.154** | 149 ms |
  | `/shop` | 61 | **6,238 ms** | **0.104** | **503 ms** |
  | `/product/yera-ksm-jar` | 92 | 1,805 ms | **0.134** | 152 ms |

- **Verified cause:** no route server-renders its data (SWE-009), so the
  browser paints a shell, hydrates, fetches from Supabase, then paints content.
  The homepage compounds it with five product rows (SWE-013).
- **Proposed solution:** SSR the above-the-fold data, reserve image space to
  settle CLS, split the `/shop` bundle to cut TBT.
- **Milestone:** 16.

## SWE-011 — 858 colour-contrast violations — **P1, open**

- **Reproduction:** axe-core 4.14.1, WCAG 2.0/2.1 A+AA, 11 key pages.
  `color-contrast` 858 nodes, all serious. `/shop` 429, `/brand/pigeon` 367,
  `/shop?department=bottles-flasks` 47, `/about` 6, `/` 3, product pages 2 each,
  `/bulk-orders` 2.
- **Cause (probable, not yet isolated):** the concentration on listing pages
  points at one or two repeated tokens inside the product card rather than 858
  independent choices. Impeccable independently flagged contrast on the live
  site. To be pinned to specific tokens in Milestone 5.
- **Proposed solution:** fix the token pairings in the design system; re-scan.
- **Acceptance test:** 0 serious `color-contrast` violations on all 11 pages.
- **Milestone:** 5.

## SWE-012 — `capacity_or_size` malformed on 78% of variants — **P1, open**

- **Reproduction:** across all 920 variants — number+unit 200 (22%), bare
  number 332 (36%), **unit only** 118 (13%), `NULL` 269 (29%).
- **Worked example** (the brief's duplicate-capacity report, reproduced):
  Blitz Water Bottle 975ml Black/Blue and Clear Glass Water Bottle 750ml
  Blue/Grey/Red/Yellow all store `capacity_or_size = "ml"` — the unit with no
  number. The number exists only inside the product name.
- **Verified cause:** two distinct problems. (1) The capacity value was never
  parsed out of the name into the field. (2) Each colour is a **separate
  product** with its own slug rather than a variant, so colours cannot be
  swatched and near-identical rows appear in listings.
- **Shopper impact:** listings and variant chips show "ml" instead of a
  capacity; identical-looking options cannot be told apart.
- **Proposed solution:** derive capacity from the name into a display field in
  the mapping layer; group colour siblings. **Preserve every valid SKU.** Live
  rows change only through a reversible dry-run script.
- **Milestone:** 6.

## SWE-013 — Homepage is five stacked product rows — **P2, open**

- **Reproduction:** `src/routes/index.tsx:86-121` renders `HomeHero`,
  `FeaturedProductsSection`, then four `ProductShelf` blocks (Pigeon, Yera,
  Dubblin, Under ₹499), then `HomeAboutSection`.
- **Shopper impact:** five near-identical horizontal rows; no category entry
  points, no wholesale route, and it inflates homepage LCP.
- **Proposed solution:** replace with category photo links, one curated grid,
  a brand row and a wholesale section.
- **Milestone:** 9.

## SWE-014 — "Under ₹499" label contradicts its inclusive filter — **P2, open**

- **Reproduction:** homepage shelf "Everyday Value Picks Under ₹499" links to
  `/shop?maxPrice=499` (`index.tsx:114-119`); the filter is
  `query.lte("selling_price", maxPrice)` (`catalog.ts:255`), which **includes**
  ₹499.
- **Shopper impact:** "Under ₹499" lists items priced at exactly ₹499.
- **Proposed solution:** relabel to "₹499 and under" — label and filter then
  agree with no behaviour change.
- **Milestone:** 9.

## SWE-015 — `<dt>`/`<dd>` used outside a `<dl>` — **P2, open**

- **Pages:** product detail. axe `dlitem`, serious — 10 nodes on Cosmos,
  8 on KSM Jar.
- **Shopper impact:** a screen reader does not announce the specifications
  block as a description list, so label/value pairing is lost.
- **Proposed solution:** wrap the specification rows in a `<dl>`.
- **Milestone:** 11.

---

## Reported in the brief, not yet verified

Carried into Milestone 2 for confirmation. These are test cases, not findings.

| Claim | Status |
|---|---|
| Horizontal overflow at 1363 px (1348 available vs 1469 document) | **confirmed and wider** — SWE-008, fails 1280/1363/1440 |
| Off-screen cart / account controls | **confirmed** — same cause as SWE-008 |
| Narrow search field | to verify — M2/M8 |
| Repeated products and identical rows | **confirmed** — SWE-013, five rows |
| Unrelated Harmony Tea Party Set text on Cosmos | to verify — M6 |
| Duplicate 975 ml / 750 ml on Pigeon Blitz and Clear Glass | **confirmed, different cause** — SWE-012 |
| Vague Dubblin names (Bold, Chess, Banjo) | to verify — M6 |
| Combined purchase/quote button | to verify — M11 |
| Contradictory delivery terms | **confirmed** as SWE-002 |
| Yera Cosmos image mismatch | **confirmed** as SWE-001 |
