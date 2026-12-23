# Design Recommendations (Milestone 3)

Recommendations are mine. Observed competitor features are cited in
`COMPETITOR_ANALYSIS.md` and kept separate from the proposals here.

Swati Enterprises' own wording, branding and assets are preserved throughout.
No storefront change was made in this milestone.

---

## The three directions

### A — Premium kitchenware store

Editorial photography, restrained typography, generous whitespace, mood before
merchandise. The Indus Valley model.

- Large lifestyle imagery; products arrive after a brand statement.
- One or two prices above the fold.
- Serif or distinctive display face; wide measure; slow pacing.

**The problem for Swati:** 277 variants need a shoot and 16 need a re-crop
(SWE-004). Editorial photography is exactly the asset Swati does not have, and
the programme forbids inventing it. This direction asks most of the missing
resource.

### B — Multi-brand marketplace

Categories, search and price comparison lead. Breadth is the message. Closest
to Borosil's dense homepage and to Milton's deep nav.

- Wide search as the primary affordance; category grid immediately below.
- Many prices above the fold; compact cards; heavy faceting.
- Neutral, functional typography.

**The problem for Swati:** 3 brands and 555 active products is not marketplace
scale, and 24-link navigation is precisely what breaks the current header
(SWE-008). Pure breadth would overstate the catalogue.

### C — Retail and wholesale hybrid

Two clearly separated routes from the first screen: buy at retail, or request a
bulk quote. Products and prices are visible immediately, but a distinct B2B
path runs alongside rather than hidden in a footer.

- Wide search plus a category grid, in the Borosil/Milton idiom.
- A dedicated wholesale block with one unambiguous action.
- Honest trust signals — distribution record, brands carried, delivery terms —
  instead of review furniture Swati cannot supply.
- Restrained type; product photography carries the page where it exists, and an
  honest unavailable state where it does not.

**Why it suits Swati:** it matches the business as it actually is — a 40-year
distributor serving both retail and trade — and it is the only direction that
needs no photography Swati does not already own.

---

## Scoring

Same eight criteria, 1–5, each score justified. Higher is better.

| Criterion | A Premium | B Marketplace | **C Hybrid** |
|---|---|---|---|
| Product discovery | 2 | 5 | **4** |
| Purchase clarity | 3 | 4 | **5** |
| B2B usefulness | 1 | 2 | **5** |
| Trust | 4 | 3 | **4** |
| Available photography | 1 | 3 | **4** |
| Mobile usability | 3 | 3 | **4** |
| Speed | 2 | 3 | **4** |
| Effort | 2 | 3 | **4** |
| **Total** | **18** | **26** | **34** |

### Why each score

**Product discovery** — A hides products behind mood (1–2 prices above the fold
on Indus Valley). B leads with search and categories, the strongest possible
(5). C adopts B's search and category grid but gives one block to wholesale, so
slightly less retail real estate (4).

**Purchase clarity** — A defers the price. B is clear but mixes retail and
trade in one undifferentiated flow. C separates them explicitly, which also
fixes the brief's "combined purchase/quote button" complaint at the structural
level (5).

**B2B usefulness** — A and B treat wholesale as a footer link; Indus Valley and
IKEA India mention bulk nowhere at all. C makes it a first-class route (5).
This is the criterion that decides the outcome, and it is where Swati's actual
business lives.

**Trust** — A earns trust through craft, which needs photography Swati lacks
(4 in principle, unreachable in practice). B leans on reviews and ratings —
unavailable, since `reviews` is empty and fabrication is forbidden (3). C earns
it from verifiable facts already in `company-profile.ts`: 40 years, named
founder, brands carried (4).

**Available photography** — the decisive practical constraint. 437 variants are
`verified` and 190 `variant_shared`; 293 are unusable. A needs editorial shots
that do not exist (1). B needs consistent packshots, which mostly exist (3).
C needs packshots plus a handful of category images, and tolerates an honest
unavailable state (4).

**Mobile usability** — A's large imagery is heavy on a phone. B's 24-link nav
collapses into an awkward drawer. C's shallow nav, in IKEA India's 8-link
idiom, is the most tractable (4).

**Speed** — A is image-heavy; Swati's homepage LCP is already 9.4 s. B is
request-heavy. C can stay lean, and Swati carries zero third-party scripts
against competitors' 10+ (observation 30) (4).

**Effort** — A means a photoshoot. B means a catalogue that can support
marketplace faceting, which SWE-012 currently blocks. C reuses existing assets
and existing facets (4).

---

## Selected direction

**C — retail and wholesale hybrid.** Used in Milestones 5, 8–14.

It wins on the two criteria that cannot be bought — B2B usefulness and
available photography — and loses only a little discovery ground to B.

### Trade-offs accepted

- Less retail space above the fold than a pure marketplace, because wholesale
  takes a block.
- Less brand atmosphere than a premium store. Acceptable: Swati's credibility
  rests on 40 years of distribution, not on mood.
- The wholesale block must not shout at retail shoppers. One clear section, one
  action — not a banner on every page.

---

## What this direction asks of each later milestone

| Milestone | Direction-driven requirement |
|---|---|
| 5 — Design system | Restrained type; fix the 858 contrast failures first; tokens that work for both a ₹234 mug and a bulk enquiry |
| 8 — Header | Search 500–700 px, not 140. Nav shallow, IKEA-style, to end the overflow band |
| 9 — Homepage | Products and categories in the first screen; one wholesale block; no five stacked rows |
| 10 — Listings | Add Colour and Availability facets with counts, matching both Indian D2C competitors |
| 11 — Product pages | Split Add to cart / Buy now / Request bulk quote. One `<h1>`. Honest unavailable images |
| 12 — Checkout | One source of truth for the ₹999 threshold |
| 13 — Wholesale | The B2B route this direction is built around |
| 14 — Trust | Verifiable distribution facts in place of review furniture |
| 16 — Performance | Protect the zero-third-party-script advantage |

### Explicitly not adopted

- Borosil's missing `<h1>` (observation 14) and 37% alt-text coverage
  (observation 19).
- Milton's 24-link navigation (observation 4) — the cause of SWE-008.
- Review and rating furniture (observation 26) — Swati has none, and inventing
  it is forbidden.
- Third-party tag loads (observation 30).
