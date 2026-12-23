# Swati Enterprises — Milestone Tracker

Persistent progress record for the Milestone 1–18 programme defined in
`Swati-Milestones-01-18.md`. Plugin readiness is tracked separately as
Milestone 0 and is **not** counted in the 18.

**Progress is calculated from completed milestones only.**

---

## Progress

```
Current task      M4 — AI slop audit and removal strategy
Completed         3 / 18  (17%)
In progress       M4
Blocked           none
Outstanding       M4–M18
Next action       Critique the storefront with Impeccable from 5 shopper perspectives
```

Status key: `pending` · `in progress` · `complete` · `partial` · `blocked`

---

## Milestone 0 — Plugin and tooling readiness — **complete**

Installed, active and functionally tested before the programme began.

| Tool | Version | Scope | Active | Functional test |
|---|---|---|---|---|
| frontend-design | 1.1.1 | local | yes | skill loads |
| impeccable | 4.13.20 | local | yes | detector scanned live site, 7 anti-patterns |
| playwright (MCP) | server 0.0.88 | local | yes | 23 tools; navigated live site |
| chrome-devtools-mcp | 1.17.0 | local | partial | 38 tools; needs manual Chrome (root cannot launch) |
| context7 (MCP) | hosted | local | **blocked** | connects, awaiting OAuth sign-in |
| @playwright/test | 1.63.0 | devDep | yes | 3/3 smoke tests |
| @axe-core/playwright | 4.14.1 | devDep | yes | scanned live site, 25 rules |
| lighthouse | 13.9.1 | devDep | yes | perf 77 / a11y 96 / BP 100 / SEO 100 |
| ESLint + Prettier | 9.39 / 3.7 | pre-existing | yes | runs; 56 pre-existing errors |
| Chromium | 159.0.8154.112 | pre-installed | yes | launches headless |

**Gap and fallback:** Context7 needs an owner OAuth sign-in that a cloud session
cannot start. Fallback for Milestones 7, 11 and 16 — read the installed package
sources in `node_modules` directly for version-accurate API detail rather than
relying on recalled documentation.

---

## The 18 milestones

### Phase 1 — Understand and assess

#### Milestone 1 — Project understanding and progress tracking — **complete**

- **Checks:** repo identity, git baseline, framework/runtime/lockfile/scripts,
  Milestone 0 tool states, architecture map, tracker files created.
- **Files:** `PROJECT_CONTEXT.md`, `MILESTONES.md`, `CHANGELOG.md`,
  `ISSUES.md`, `Swati-Milestones-01-18.md` (all new).
- **Dependencies:** none.
- **Evidence:** baseline `f225f9b`; live Supabase row counts; verified
  wholesale-only handling of La Opala and Cello; SWE-001 Cosmos defect traced
  through code.
- **Outstanding:** none.

#### Milestone 2 — Complete website audit — **complete**

- **Checks:** 22 routes x 8 widths = 176 overflow checks; console errors on all
  22; axe on 11 key pages; 22 baseline screenshots; Lighthouse median-of-3 on a
  real local production build; build, lint and unit tests.
- **Files:** `WEBSITE_AUDIT.md` (new), `ISSUES.md` (+8 issues, 1 closed),
  `playwright.config.ts` (new), `tests/e2e/` (new), `reports/audit-baseline.json`,
  `reports/lighthouse-baseline/`, `docs/evidence/m02-baseline/` (22 shots).
- **Dependencies:** M1.
- **Evidence:** overflow 66/176 failures at 1280/1363/1440 on all routes;
  858 axe contrast violations; home LCP 9,382 ms, CLS 0.154; product pages
  server-render a slug title with no h1 and no JSON-LD; 78% of variant
  capacities malformed; 0 console errors; 58/58 unit tests pass.
- **Outstanding:** checkout, bulk enquiry, serviceability beyond one PIN,
  field CWV and physical-device behaviour could not be tested — see
  `WEBSITE_AUDIT.md` §3.

#### Milestone 3 — Competitor research and design recommendations — **complete**

- **Checks:** 4 of 5 named sites captured live; 30 observations, 21 measured;
  3 concepts scored 1–5 on 8 criteria with every score justified; direction C
  selected.
- **Files:** `COMPETITOR_ANALYSIS.md` (new), `DESIGN_RECOMMENDATIONS.md` (new),
  `tests/e2e/competitor-probe.spec.ts` (new), `reports/competitor-probe.json`,
  `reports/competitor-plp.json`, `docs/evidence/m03-competitors/`.
- **Dependencies:** M2.
- **Evidence:** search field measured at 140 px (Swati) vs 368/385/700/910 px
  (IKEA/Indus Valley/Milton/Borosil); no competitor overflows at 1440 px while
  Swati does by +75 px; Milton alt-text 117/120 vs Borosil 48/129; bulk wording
  present on Borosil and Milton, absent on Indus Valley and IKEA.
- **Outstanding:** **amazon.in could not be read** — it served a 202
  bot-verification page with an empty body, so it contributed no observation.
  The 5 optional extra retailers were not studied (each needs its own host
  allowlisted); recorded as a gap, not padded.
- **Selected direction:** C — retail and wholesale hybrid (34/40).

#### Milestone 4 — AI slop audit and removal strategy — **in progress**

- **Checks:** 5 shopper perspectives; KEEP/IMPROVE/REDESIGN/REMOVE/VERIFY per
  component; reusable design principles; M17 checklist.
- **Files:** `AI_SLOP_AUDIT.md`.
- **Dependencies:** M2.

### Phase 2 — Establish the foundation

#### Milestone 5 — Brand identity and design system — pending

- **Checks:** contrast verified for text/button/focus; ₹ and long titles on
  mobile; tokens defined; components with keyboard/hover/disabled/loading states.
- **Files:** `DESIGN_SYSTEM.md`, `src/styles.css`, `src/components/ui/*`.
- **Dependencies:** M3, M4.

#### Milestone 6 — Product catalogue and data correction — pending

- **Checks:** Yera Cosmos 125/170/250 ml; Pigeon Blitz duplicate 975/750 ml;
  vague Dubblin names; rating provenance; discount vs MRP.
- **Files:** `PRODUCT_CATALOGUE_AUDIT.csv`, `src/lib/*`, dry-run script.
- **Dependencies:** M2.

#### Milestone 7 — Complete product image optimisation — pending

- **Checks:** every accessible asset; Cosmos / Comfort Plain / Stylo Straight
  priority; responsive WebP/AVIF; alt text; lazy loading.
- **Files:** `IMAGE_AUDIT.csv`, `src/components/store/ProductImage.tsx`.
- **Dependencies:** M6.

### Phase 3 — Redesign the store

#### Milestone 8 — Header, navigation and search bar — pending

- **Checks:** 1363 px overflow root cause; document width fits viewport at
  360–1920; cart fully visible; search suggestions and keyboard.
- **Files:** `src/components/layout/Header.tsx`, `HeaderSearch.tsx`, `CategoryRail.tsx`.
- **Dependencies:** M5.

#### Milestone 9 — Complete homepage redesign — pending

- **Files:** `src/routes/index.tsx`, `src/components/store/Home*`.
- **Dependencies:** M5, M7, M8.

#### Milestone 10 — Product listings, search and filters — pending

- **Files:** `src/routes/shop.tsx`, `ShopFilterSidebar.tsx`, `ShopSortBar.tsx`, `shop-facets.ts`.
- **Dependencies:** M5, M6.

#### Milestone 11 — Product detail pages — pending

- **Files:** `src/routes/product.$slug.tsx`, gallery components.
- **Dependencies:** M5, M6, M7.

### Phase 4 — Improve buying and enquiries

#### Milestone 12 — Shopping cart and checkout — pending

- **Checks:** ₹998 / ₹999 / ₹1,000 boundary; serviceable and unserviceable PINs;
  one source of truth for delivery terms.
- **Files:** `src/routes/cart.tsx`, `checkout.tsx`, `src/lib/format.ts`, `serviceability.ts`.
- **Dependencies:** M5, M6.

#### Milestone 13 — Wholesale and corporate gifting — pending

- **Files:** `src/routes/bulk-orders.tsx`.
- **Dependencies:** M5, M11.

#### Milestone 14 — Customer trust and business identity — pending

- **Files:** `TRUST_AND_CONTENT_AUDIT.md`, `src/routes/about.tsx`, `contact.tsx`, policies.
- **Dependencies:** M12.

### Phase 5 — Verify and prepare for launch

#### Milestone 15 — Mobile and tablet optimisation — pending

- **Files:** `RESPONSIVENESS_REPORT.md`.
- **Dependencies:** M8–M14.

#### Milestone 16 — SEO and website performance — pending

- **Files:** `SEO_PERFORMANCE_REPORT.md`.
- **Dependencies:** M15.

#### Milestone 17 — Quality assurance and final AI slop review — pending

- **Files:** `FINAL_QA_REPORT.md`.
- **Dependencies:** M16.

#### Milestone 18 — Final review and launch readiness — pending

- **Files:** `LAUNCH_READINESS.md`.
- **Dependencies:** all.

---

## Resume point

Last completed: **Milestone 3**. Resume at **Milestone 4**, step 1 (critique the
storefront with Impeccable). Baseline revision `f225f9b`. Selected design
direction: **C — retail and wholesale hybrid**.

Do not overwrite: `docs/evidence/m02-baseline/` (22 screenshots),
`reports/audit-baseline.json`, `reports/lighthouse-baseline/` (9 runs).

To bring the environment back up:

```bash
npx vite dev --host 127.0.0.1 --port 8080 --strictPort
```
```bash
NITRO_PRESET=node_server npm run build && HOST=127.0.0.1 PORT=4173 node .output/server/index.mjs
```
