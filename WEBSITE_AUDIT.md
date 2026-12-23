# Swati Enterprises — Website Audit (Milestone 2)

Baseline revision `f225f9b` (+ `dc6faa3` docs). Audited **before** any redesign.

Every number below was measured in this run. Nothing is estimated or recalled.

---

## How this was measured

| Item | Detail |
|---|---|
| Local dev server | `npx vite dev --host 127.0.0.1 --port 8080 --strictPort` |
| Local **production** server | `NITRO_PRESET=node_server npm run build` → `node .output/server/index.mjs` on :4173 |
| Browser | Chromium 159.0.8154.112 via Playwright 1.63.0 |
| Harness | `tests/e2e/audit-baseline.spec.ts`, reproducible with `npx playwright test` |
| Machine report | `reports/audit-baseline.json` |
| Screenshots | `docs/evidence/m02-baseline/` — 22 files, 11 pages × mobile 390 / desktop 1440 |
| Lighthouse | 13.9.1, median of **3 runs** per route, default mobile throttling |

The committed Nitro output targets Cloudflare Workers, so `vite preview` fails
(`Cannot find module dist/server/server.js`). Overriding `NITRO_PRESET` for the
measurement only — no committed config was changed — produced a genuine local
production server. **Recorded as a limitation:** CPU here is unthrottled
relative to a real phone, so these are lab figures for before/after comparison,
not field data.

### Routes covered

22 routes: home, shop, shop filtered by department, search, 3 brand pages,
4 product pages, cart, checkout, bulk-orders, about, contact, 4 policy pages,
auth, account.

### Widths covered

360, 390, 768, 1024, 1280, 1363, 1440, 1920 — 176 route × width checks.

---

## 1. What works

- **No console errors anywhere.** 0 of 22 routes logged a console error or an
  uncaught page error. The app is stable at runtime.
- **All 22 routes return content and render.** No 404s, no crashes, no blank
  pages.
- **Ratings are handled honestly.** The `reviews` table is empty, and both the
  UI (`product.$slug.tsx:380`) and the structured data (`:548`) guard on
  `rating != null && ratingCount` before rendering. No fabricated score reaches
  a shopper. *The brief's "ambiguous ratings" concern does not reproduce.*
- **Unsourceable SKUs are hidden rather than faked.** `catalog.ts` excludes
  `needs_shoot` / `needs_recrop` from listings — the honest choice, though it
  costs 32% of the catalogue (SWE-004).
- **Best-practices and SEO category scores are already 100** on all three
  measured routes.
- **Unit tests pass**: 58/58 via `npm test`.
- **Production build succeeds.**

---

## 2. What fails

### 2.1 Header overflows on every page across a 235 px-wide band — P0

**66 of 176 width checks failed.** Not one width, as the brief reported, but
three — and on *all 22 routes*:

| Width | Document width | Overflow | Offender |
|---|---|---|---|
| 1280 | 1435 | **+155 px** | `nav.ml-auto.flex.shrink-0` |
| 1363 | 1476 | **+113 px** | `nav.ml-auto.flex.shrink-0` |
| 1440 | 1515 | **+75 px** | `nav.ml-auto.flex.shrink-0` |

360, 390, 768, 1024 and 1920 are clean. The broken band is roughly
**1280 px → 1515 px**.

The brief reported 1348 available vs 1469 document at 1363 px. I measure 1363
vs 1476 — the same defect, confirmed, within 7 px of the original observation.

**Verified root cause** (traced, not guessed) — `src/components/layout/Header.tsx`:

- line 72: the brand/category nav is `hidden shrink-0 items-center gap-1 **xl:flex**`
- line 114: the actions nav is `**ml-auto** flex **shrink-0** items-center gap-1 md:gap-2`

Tailwind's `xl` breakpoint is **1280 px**, so the full desktop nav switches on
at exactly 1280 — but logo + nav + actions need about 1435 px. Both navs carry
`shrink-0`, so neither can give way, and the document is forced wider than the
viewport. Long `navLabel` strings ("Pigeon Cookware", "Yera Glassware",
"Dubblin Flasks") are what pushes it over.

**This must not be hidden with `overflow-hidden` on the root.** The fix is to
raise the breakpoint to `2xl` (1536 px), let the nav shrink or truncate, and
shorten the labels. → Milestone 8.

**Acceptance test:** at every width from 360 to 1920, `documentElement.scrollWidth`
≤ `clientWidth + 1`, and the cart control is fully within the viewport.
Already encoded in `tests/e2e/audit-baseline.spec.ts`; Milestone 15 turns it
into a hard assertion.

### 2.2 Product pages are empty for crawlers — P1

Server-rendered HTML for `/product/yera-ksm-jar`, fetched from the production
build:

| Check | Result |
|---|---|
| `<title>` | **`yera-ksm-jar — Swati Enterprises`** — the raw slug |
| `<h1>` | **absent** |
| JSON-LD | **absent** |
| Price | absent |
| Payload | 20 KB |

`product.$slug.tsx:516` states it plainly: *"this app has no SSR data loader on
any route yet, so nothing on this page, JSON-LD included, is present in the very
first server-rendered HTML today."* Confirmed by fetch.

This single cause drives three separate brief items: the raw-slug titles
(M16 §4), the missing structured data (M16 §3), and much of the poor LCP (§2.3).
→ Milestones 11 and 16.

### 2.3 Core Web Vitals fail on the two most important pages — P1

Lighthouse 13.9.1, local production build, median of 3 runs:

| Route | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | **66** | 96 | 100 | 100 | **9,382 ms** | **0.154** | 149 ms |
| `/shop` | **61** | 95 | 100 | 100 | **6,238 ms** | **0.104** | **503 ms** |
| `/product/yera-ksm-jar` | 92 | 93 | 100 | 100 | 1,805 ms | **0.134** | 152 ms |

- **LCP of 9.4 s on the homepage** against a 2.5 s "good" threshold.
- **CLS exceeds 0.1 on all three routes** — every page fails that metric.
- TBT of 503 ms on `/shop`.

Because no route server-renders its data, the browser paints a shell, hydrates,
*then* fetches from Supabase, then paints content. That is the LCP. The
homepage compounds it with five product rows (§2.5).

For reference, the deployed site at `swati-clone.vercel.app` scored performance
77 / LCP 163 ms in a single run — much better, because Vercel's CDN and warm
cache flatter it. The local production figures are the honest like-for-like
baseline for Milestone 16.

### 2.4 858 colour-contrast failures — P1

axe-core 4.14.1, WCAG 2.0/2.1 A + AA, 11 key pages:

| Rule | Nodes | Impact |
|---|---|---|
| `color-contrast` | **858** | serious |
| `dlitem` | 18 | serious |

By page: `/shop` 429 · `/brand/pigeon` 367 · `/shop?department=bottles-flasks`
47 · `/about` 6 · `/` 3 · product pages 2 each · `/bulk-orders` 2.

The volume and the concentration on listing pages say this is one or two
repeated tokens in the product card, not 858 separate decisions. Impeccable
independently flagged the same thing on the live site. Fixing the token fixes
most of the count. → Milestone 5.

`dlitem` (10 nodes on Cosmos, 8 on KSM Jar) means `<dt>`/`<dd>` are used
outside a `<dl>` in the specifications block. → Milestone 11.

### 2.5 Homepage is five stacked product rows — P2

`src/routes/index.tsx:86-121` renders, in order: `HomeHero`,
`FeaturedProductsSection`, then **four** `ProductShelf` components (Pigeon,
Yera, Dubblin, Under ₹499), then `HomeAboutSection`.

Five near-identical horizontal product rows is the "repeated products /
identical rows" complaint in the brief, and it is real. → Milestone 9.

### 2.6 "Under ₹499" label contradicts its own filter — P2

- Homepage shelf title: `"Everyday Value Picks Under ₹499"` with
  `viewAllHref="/shop?maxPrice=499"` (`index.tsx:114-119`).
- The filter is `query.lte("selling_price", maxPrice)` (`catalog.ts:255`) —
  **inclusive**, so a ₹499 product is included.

A shopper clicking "Under ₹499" is shown items at exactly ₹499. The brief
anticipated this. Fix: relabel to "₹499 and under". → Milestone 9.

### 2.7 Capacity data is malformed for 78% of variants — P1

Across all 920 variants:

| Shape of `capacity_or_size` | Count | Share |
|---|---|---|
| Number **and** unit — `"3L"`, `"750ml"` | 200 | 22% |
| Bare number, no unit — `"975"`, `"250"` | 332 | 36% |
| **Unit only, no number** — `"ml"`, `"L"` | 118 | 13% |
| `NULL` | 269 | 29% |

The brief's "duplicate capacities" on Pigeon Blitz and Clear Glass bottles
reproduces, but the cause is not duplicate SKUs. Example, measured:

| Product | SKU | `capacity_or_size` | Colour |
|---|---|---|---|
| Blitz Water Bottle 975ml Black | 19004482 | `ml` | Black |
| Blitz Water Bottle 975ml Blue | 19004480 | `ml` | Blue |
| Clear Glass Water Bottle 750ml Blue | 16002461 | `ml` | Blue |
| Clear Glass Water Bottle 750ml Grey | 16002462 | `ml` | Grey |
| Clear Glass Water Bottle 750ml Red | 16002464 | `ml` | Red |
| Clear Glass Water Bottle 750ml Yellow | 16002463 | `ml` | Yellow |

Two separate problems:

1. The capacity **number lives only in the product name**; the field holds the
   bare unit `"ml"`. Anything rendering `capacity_or_size` shows "ml".
2. Each **colour is a separate product** with its own slug, rather than a
   variant of one product — so colours cannot be swatched, and four
   near-identical rows appear in listings.

All SKUs here are valid and must be preserved. → Milestone 6.

---

## 3. What could not be tested

| Area | Why | Mitigation |
|---|---|---|
| Real checkout | 0 orders, no payment sandbox confirmed | Milestone 12 uses fixtures and intercepts |
| Real bulk enquiry | would send a live enquiry | Milestone 13 intercepts every submission |
| Delivery serviceability beyond 110096 | only 1 PIN in the table (SWE-003) | needs the owner's real PIN list |
| Field Core Web Vitals | no CrUX data for this origin | lab figures only, stated as such |
| Physical-device behaviour | emulation only | Milestone 15 will say which checks are emulated |
| Context7 documentation lookup | OAuth not completed | read `node_modules` sources instead |
| Account / order tracking | 1 customer row, 0 orders | fixtures in Milestone 17 |

---

## 4. Issue summary

New issues raised by this audit, added to `ISSUES.md`:

| ID | Severity | Summary |
|---|---|---|
| SWE-008 | P0 | Header overflows 1280–1515 px on all 22 routes |
| SWE-009 | P1 | No SSR data loader: slug titles, no `<h1>`, no JSON-LD |
| SWE-010 | P1 | LCP 9.4 s home / 6.2 s shop; CLS > 0.1 on all routes |
| SWE-011 | P1 | 858 axe colour-contrast violations |
| SWE-012 | P1 | `capacity_or_size` malformed on 78% of variants |
| SWE-013 | P2 | Homepage is five stacked product rows |
| SWE-014 | P2 | "Under ₹499" label vs inclusive `lte` filter |
| SWE-015 | P2 | `dlitem` — `<dt>`/`<dd>` outside a `<dl>` |

Closed by this audit:

| ID | Outcome |
|---|---|
| SWE-005 | **Not a defect.** Rating UI and structured data both guard on null. |

Pre-existing, unchanged: SWE-006 (56 lint errors), SWE-007 (sitemap placeholder
domain).

---

## 5. Baseline figures to beat in Milestone 16

```
home     performance 66   LCP 9382 ms   CLS 0.154   TBT 149 ms
shop     performance 61   LCP 6238 ms   CLS 0.104   TBT 503 ms
product  performance 92   LCP 1805 ms   CLS 0.134   TBT 152 ms

accessibility 96 / 95 / 93      axe violations 858 contrast + 18 dlitem
overflow failures 66 of 176     console errors 0 of 22
lint 56 errors (pre-existing)   unit tests 58 pass
```

Raw JSON for all 9 runs is in `reports/lighthouse-baseline/`. Do not overwrite.
