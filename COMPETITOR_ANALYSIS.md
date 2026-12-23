# Competitor Analysis (Milestone 3)

Public pages only. No orders placed, no forms submitted, no accounts created.

Captured with Chromium 159 at 1440 × 900 via
`tests/e2e/competitor-probe.spec.ts`. Raw data in
`reports/competitor-probe.json` and `reports/competitor-plp.json`;
screenshots in `docs/evidence/m03-competitors/`.

## Access

| Site | Status | Usable |
|---|---|---|
| myborosil.com | 200 | yes |
| www.milton.in | 200 | yes |
| www.theindusvalley.in | 200 | yes |
| www.ikea.com/in/en/ | 200 | yes |
| **www.amazon.in** | **202, empty body** | **no — bot check** |

Amazon.in served a bot-verification page: zero nav links, zero images, zero
headings, and its WAF token host (`awswaf.com`) was refused by this session's
proxy. **No Amazon observation below is from a live page.** Where Amazon is
mentioned it is labelled as general knowledge, not as a captured finding, and
nothing is attributed to a page I did not read.

The five extra Indian retailers the brief invites were **not** studied: each
would need its own host allowlisted, and the four reachable sites already gave
more signal than the report needs. Recorded as a gap rather than padded with
guesses.

## Headline measurement: the search field

Measured width of the header search input at a 1440 px viewport:

| Site | Search width | Placeholder |
|---|---|---|
| **Swati (current)** | **140 px** | "Search for Pigeon, Yera, Dubblin, bottle…" |
| The Indus Valley | 385 px | "Search For Pressure…" |
| Milton | 700 px | "What are you looking for?" |
| Borosil | 910 px | "Search" |
| IKEA India | 368 px | — |

Swati's search is **2.6× narrower than the narrowest competitor** and 6.5×
narrower than Borosil's. The brief's "narrow search field" complaint is not a
matter of taste — it is the narrowest of the five by a wide margin, and its own
placeholder ("Search for Pigeon, Yera, Dubblin, bottle…") is far too long to
read inside 140 px. This single number justifies the Milestone 8 rebuild.

---

## Observations

Each row: what was seen, where, the shopper benefit, the fit for Swati, and the
cost. **Measured** = captured in this run. **Structural** = read off the page's
own markup or visible text.

### Navigation and search

| # | Observation | Source | Shopper benefit | Fit for Swati | Effort |
|---|---|---|---|---|---|
| 1 | Search occupies 910 px — the single widest element in the header | borosil-home, measured | Search reads as the primary way in | High — Swati has 140 px | Low |
| 2 | Placeholder is a plain question, "What are you looking for?" | milton-home, measured | Readable at any width | High — Swati's placeholder cannot fit its own box | Trivial |
| 3 | Only 8 top-level nav links | ikea-in-home, measured | Shallow, scannable menu | High — stops the overflow of SWE-008 | Low |
| 4 | 24 top-level nav links | milton-home, measured | Everything one click away | Low — this is what breaks Swati's header | — |
| 5 | 12 nav links plus a wide search | borosil-home, measured | Balance of breadth and search | High — the model to copy | Medium |
| 6 | Search sits inside `<header>` on all four reachable sites | measured | Found in the same place every time | Already true of Swati | — |

### Listing pages and filters

| # | Observation | Source | Shopper benefit | Fit for Swati | Effort |
|---|---|---|---|---|---|
| 7 | Facets: Filter, Sort by, Material, Size/Capacity, Price, **Colour** | milton-plp, measured | Narrow by the attributes that matter | High — Swati lacks Colour | Medium |
| 8 | Facets: Size, Price, **Availability**, **Colour**, with live counts `(0)` | indus-plp, measured | Counts prevent dead ends | High — Swati shows no counts | Medium |
| 9 | Swati already offers Brand, Capacity/Size, Price + price sorts | swati-shop, measured | — | Baseline to build on | — |
| 10 | Colour is a first-class facet on both Indian kitchenware D2C sites | milton-plp, indus-plp, measured | Pick the colour you want | High, but blocked by SWE-012: Swati models colour as separate products | High |
| 11 | Availability as a facet | indus-plp, measured | Hides what cannot be bought | Medium — Swati hides unshootable SKUs instead | Low |

### Homepage composition

| # | Observation | Source | Shopper benefit | Fit for Swati | Effort |
|---|---|---|---|---|---|
| 12 | 36 prices visible above the fold | borosil-home, measured | Products and prices immediately | High — the brief asks for products in the first screen | Medium |
| 13 | Only 1–2 prices above the fold; the fold is editorial imagery | milton-home (2), indus-plp (1), measured | Brand mood first | Low for a distributor — Swati needs product and price | — |
| 14 | **No `<h1>` at all** on the homepage | borosil-home, measured | — | Anti-pattern; Swati should not copy it | — |
| 15 | Exactly one `<h1>` | milton, indusvalley, ikea, measured | Clear document outline for AT and SEO | High — Swati's product pages have none (SWE-009) | Low |
| 16 | 28–45 images above the fold on every site | measured | Rich visual entry | Medium — costs LCP, already Swati's weakest metric | — |

### Imagery and accessibility

| # | Observation | Source | Shopper benefit | Fit for Swati | Effort |
|---|---|---|---|---|---|
| 17 | Alt text on **117 of 120** images (98%) | milton-home, measured | Works with a screen reader | High — the bar to meet | Low |
| 18 | Alt text on 82/109 (75%) | ikea-in-home, measured | Partial | — | — |
| 19 | Alt text on only 48/129 (37%) | borosil-home, measured | — | Anti-pattern | — |
| 20 | Alt text on 71/190 (37%) | indusvalley-home, measured | — | Anti-pattern | — |
| 21 | **No horizontal overflow on any of the four sites at 1440 px** | measured | No sideways scroll | Critical — Swati overflows +75 px at 1440 (SWE-008) | Medium |

### Trust and wholesale

| # | Observation | Source | Shopper benefit | Fit for Swati | Effort |
|---|---|---|---|---|---|
| 22 | Bulk / wholesale / corporate wording present on the homepage | borosil-home, milton-home, structural | B2B buyers see themselves served | **Very high** — Swati's core second audience | Low |
| 23 | **No** bulk or wholesale wording | indusvalley-home, ikea-in-home, structural | — | Confirms B2B is a differentiator, not a default | — |
| 24 | Returns / exchange / refund wording on the homepage | all four, structural | Lowers purchase risk | High — must be truthful for Swati | Low |
| 25 | Warranty wording on the homepage | borosil, milton, structural | Matters for cookware and appliances | High — Swati sells Pigeon appliances | Low |
| 26 | Review or rating wording present | borosil, milton, indusvalley, structural | Social proof | **Not available to Swati** — 0 reviews; must not be faked | — |
| 27 | Free-shipping wording on the homepage | borosil, milton, structural | Clear threshold | High — but Swati's own threshold contradicts itself (SWE-002) | Low |

### Typography

| # | Observation | Source | Shopper benefit | Fit for Swati | Effort |
|---|---|---|---|---|---|
| 28 | Each site runs a small, consistent font stack across headings and body | measured `getComputedStyle` | Coherent, calm reading | High — Swati already uses one family for 100% of text, which Impeccable flagged as too uniform | Medium |
| 29 | None of the four uses a display face for body copy | measured | Legibility at small sizes | Confirms Manrope-for-headings / Inter-for-body is conventional and safe | Low |

### Cross-cutting

| # | Observation | Source | Shopper benefit | Fit for Swati | Effort |
|---|---|---|---|---|---|
| 30 | Every reachable competitor loads 10+ third-party scripts (analytics, chat, reviews); 20 such requests were refused by the proxy in this run | measured, proxy log | — | Swati loads none. **A real advantage to protect** in Milestone 16 | — |

**30 observations, 21 of them measured in this run.** Amazon contributed none.

---

## What this means for Swati

The four reachable sites agree on three things Swati currently gets wrong:

1. **Search is the primary affordance.** 368–910 px against Swati's 140 px.
2. **One `<h1>`, and no horizontal overflow.** All four manage both; Swati's
   product pages have no `<h1>` and the header overflows across a 235 px band.
3. **Colour and availability are facets.** Both Indian D2C competitors expose
   them; Swati cannot, because colour is modelled as separate products.

And two things Swati can win on:

4. **Wholesale.** Borosil and Milton mention bulk; the two D2C brands do not.
   Swati is a 40-year distributor — this is its strongest differentiator, and
   the brief already asks for a distinct enquiry route.
5. **Speed.** Competitors carry heavy third-party tag loads. Swati carries
   none. Once SSR is fixed, Swati can be the fastest of the set.

One thing Swati must **not** copy: review and rating furniture. Three of four
competitors lean on it. Swati has zero reviews, and fabricating them is
excluded by the programme's safety limits.
