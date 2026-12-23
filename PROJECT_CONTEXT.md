# Swati Enterprises — Project Context

Living record of the business, the stack and the safety limits for the
Milestone 1–18 programme. Written in Milestone 1; update, never overwrite.

Baseline revision: `f225f9b` on branch `claude/blissful-gates-41mpvr`.

---

## 1. The business

| Fact | Value | Source |
|---|---|---|
| Name | Swati Enterprises | `src/lib/company-profile.ts` |
| Tagline | Distributors of Kitchen and Household Appliances | company profile PDF |
| Base | Gazipur, East Delhi — PIN 110096 | company profile |
| Founder | Mr. Neeraj Kumar Jain, B.Com, Founder & Managing Proprietor | company profile PDF |
| Experience | 40+ years | company profile PDF |
| Phone | +91 98100 35356 | company profile |
| Email | neeswae@gmail.com | company profile |

`src/lib/company-profile.ts` carries an explicit note that every fact in it
comes from an owner-supplied PDF and that nothing was invented. Treat that file
as the single source of truth for business claims. Anything **not** in it needs
owner confirmation before it appears on the storefront.

### Brands

**Retail (sold through checkout)** — verified against the live catalogue:

| Brand | Active products | Variants |
|---|---|---|
| Pigeon (Stovekraft Ltd) | 444 | 565 |
| Yera | 57 | 250 |
| Dubblin | 54 | 105 |

**Wholesale-only (enquiry route only)** — La Opala RG Limited, Cello World.
*Milestone 1 verification:* confirmed. Neither brand has a single row in
`products`; both exist only as `BULK_ONLY_BRANDS` entries in
`company-profile.ts`, surfaced on `/bulk-orders` and `/about` and as search
keywords. The wholesale-only handling in the brief is accurate.

Yera is deliberately absent from the PDF-sourced `RETAIL_BRANDS` list because
the PDF does not name it — it is real and in the catalogue, but no PDF-sourced
claims are made for it. Preserve that distinction.

### Two fulfilment models

1. **Retail delivery — Delhi only**, limited to serviceable PIN codes.
2. **Bulk / wholesale — pan-India**, handled as an enquiry, never a checkout.

A shopper outside the retail zone is routed to the bulk enquiry rather than a
dead end. This is the core business rule the storefront must respect.

---

## 2. Stack

| Layer | Technology |
|---|---|
| Framework | TanStack Start 1.169 (SSR) + TanStack Router 1.170 |
| UI | React 19.2, Tailwind CSS 4.2, shadcn/ui (new-york), Radix primitives |
| Icons | lucide-react |
| Data | TanStack Query 5.101 |
| Backend | Supabase (PostgreSQL + Auth + RLS) |
| Build | Vite 8.2 via `@lovable.dev/vite-tanstack-config`, Nitro output |
| Deployment | Vercel; Lovable syncs the connected branch |
| Runtime | Node 22 |
| Validation | Zod 3 + react-hook-form |
| Image pipeline | `sharp` → 800×800 WebP, q82, 8% white padding |

### Repository map

```
src/
  routes/          29 route files (file-based routing)
  components/
    layout/        Header, HeaderSearch, CategoryRail, Footer, StaticPage
    store/         19 storefront components (ProductCard, HomeHero, PinCheck, …)
    ui/            shadcn primitives
    admin/         admin panel pieces
  lib/             26 modules — catalog, pricing, variant-grouping, serviceability,
                   departments, shop-facets, display-copy, format, company-profile
  hooks/           useAuth, useCart, useWishlist, use-mobile
  integrations/    supabase (client, server, auth middleware), lovable
public/images/     41 MB of product photography
scripts/           process-images.mjs, build-sitemap.mjs, analyze-variant-groups.mjs
supabase/migrations/  7 migrations
```

### Routes

Storefront: `/`, `/shop`, `/product/$slug`, `/brand/$slug`, `/department/$slug`,
`/cart`, `/checkout`, `/order/$orderNumber`, `/bulk-orders`, `/about`,
`/contact`, `/auth`
Account: `/account`, `.orders`, `.addresses`, `.wishlist`
Policies: `/shipping-policy`, `/returns-policy`, `/privacy-policy`, `/terms`
Admin: `/admin`, `.products`, `.orders`, `.enquiries`, `.coupons`, `.pins`

---

## 3. Data layer

Supabase tables and live row counts at baseline:

| Table | Rows | Note |
|---|---|---|
| `products` | 682 (555 active) | |
| `product_variants` | 920 | the real SKU grain |
| `categories` | 51 | |
| `brands` | 3 | retail only |
| `reviews` | **0** | no review has ever been written |
| `serviceable_pins` | **1** | only 110096, the warehouse |
| `orders` / `order_items` | 0 | no order has been placed |
| `bulk_enquiries` | 0 | no enquiry received |
| `coupons` | 0 | |
| `customers` | 1 | |
| `catalog_variants` | 920 | **view** joining the above for the storefront |

Two consequences worth stating plainly:

- **Ratings.** `rating` and `rating_count` are derived from `reviews`, which is
  empty. Every product's rating is therefore `NULL`. No fabricated score sits in
  the database; the open question is what the UI renders for `NULL`.
- **PIN serviceability.** Only one PIN is serviceable, so the delivery check
  effectively declines every real Delhi address and routes it to bulk.

### Image resolution

`resolveProductImage(imageUrl, variantCode, productSlug)` in
`src/components/store/ProductImage.tsx` tries, in order:

1. `image_url` from the database (only ~25% of variants have one)
2. `IMAGE_BY_VARIANT[variantCode]` from `src/lib/product-images.generated.ts`
3. `IMAGE_BY_SLUG[productSlug]` — **a product-level fallback**
4. `null` → brand-tinted name tile

Step 3 is the source of the Cosmos defect recorded in `ISSUES.md` (SWE-001).

`image_status` on each variant gates storefront visibility:

| Status | Variants | Shown in listings |
|---|---|---|
| `verified` | 437 | yes |
| `variant_shared` | 190 | yes |
| `needs_shoot` | 277 | no — excluded |
| `needs_recrop` | 16 | no — excluded |

---

## 4. Local run commands

```bash
npm install
```
```bash
npm run dev
```
```bash
npm run build
```
```bash
npm run lint
```
```bash
npm test
```

`npm run build` runs `build:sitemap` first, which **rewrites
`public/sitemap.xml`**. Revert that file unless the sitemap is the thing being
changed. Dependencies are also pre-installed by the cloud environment's setup
script.

---

## 5. Tooling (Milestone 0)

| Tool | State | Fallback if unavailable |
|---|---|---|
| Frontend Design | active (skill) | — |
| Impeccable | active (skill + 5 agents + CLI detector) | — |
| Playwright MCP | active, 23 tools | `@playwright/test` 1.63.0 directly |
| Chrome DevTools MCP | active via `chrome-devtools-local` | plugin's own server cannot launch Chrome as root |
| Context7 | **blocked — needs OAuth** | read installed package sources in `node_modules` |
| axe-core | active, `@axe-core/playwright` 4.14.1 | — |
| Lighthouse | active, 13.9.1 | Chrome DevTools MCP `performance_start_trace` |

Chrome DevTools MCP needs a Chrome started manually in this container:

```bash
setsid nohup /opt/pw-browsers/chromium --headless=new --no-sandbox --disable-dev-shm-usage --disable-gpu --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-profile about:blank >/dev/null 2>&1 < /dev/null &
```

---

## 6. Safety limits

These bind every milestone.

- **No production data changes.** The Supabase project holds the real 682-product
  catalogue. Catalogue corrections land as local mapping/code changes or as
  reversible dry-run scripts under `scripts/`, never as live `UPDATE`s.
- **No deployment, no DNS changes, no paid signups.**
- Work locally. `https://swati-clone.vercel.app/` is a **read-only reference**.
- Orders, accounts, payments, messages and enquiries use fixtures, mocks or a
  confirmed sandbox. Bulk enquiry submissions are intercepted, never sent.
- **Never manufacture** product attributes, prices, customer feedback, business
  credentials, delivery terms, screenshots or test results. Where no verified
  value exists, show an honest unavailable state and record the gap.
- Keep secrets out of every report. `.env` is committed with Supabase
  *publishable* keys only; do not print values.
- Preserve existing branding, wording and assets unless a milestone says
  otherwise and evidence supports the change.

---

## 7. Testing approach

| Kind | Command / tool | Scope |
|---|---|---|
| Unit | `npm test` (node:test) | 58 tests over `src/**/*.test.ts` |
| Lint | `npm run lint` | ESLint 9 + typescript-eslint + Prettier |
| Build | `npm run build` | Vite + Nitro production output |
| Browser | Playwright MCP / `@playwright/test` | flows, responsive widths |
| Accessibility | `@axe-core/playwright` | WCAG 2 A/AA |
| Performance | Lighthouse + Chrome DevTools traces | LCP, CLS, bundle |
| Design | Impeccable detector + Frontend Design | anti-patterns, hierarchy |

---

## 8. Evidence locations

Nothing below is inside `public/`, so none of it is publicly served.

| What | Where |
|---|---|
| Tracker | `MILESTONES.md` |
| Change log | `CHANGELOG.md` |
| Defects | `ISSUES.md` |
| Milestone reports | repo root, e.g. `WEBSITE_AUDIT.md` |
| Screenshots | `docs/evidence/<milestone>/` |
| CSV audits | repo root, e.g. `IMAGE_AUDIT.csv` |
| Dry-run output | `reports/` |
