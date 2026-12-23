# Swati Enterprises | Claude Code prompts for Milestones 1–18

Save this file in the root of the Swati Enterprises repository. Open that folder in Claude Code. Plugin installation is Milestone 0 and is outside this file. Check which tools are active in Milestone 1.

## Run all 18 milestones

Copy this prompt into Claude Code once.

```text
Read @Swati-Milestones-01-18.md in full. Run Milestones 1–18 in order in continuous mode. Implement and test the changes locally, update MILESTONES.md after each step and continue automatically. Record blockers and complete independent work. Finish with the local preview, before-and-after screenshots and launch report. Do not push, deploy or change production data.
```

## How to run the prompts

- **Continuous mode** is the default for the prompt above. Each numbered block is a separate assignment within the same run. Finish the checks, save the evidence and move straight to the next milestone. No routine approvals between steps. Complete the audit and design decisions before building the redesign.
- **Individual mode** is optional. Ask Claude Code to read this file and run only a named milestone. Stop after that milestone and report its results.
- **Resume** after an interruption with the short prompt at the end of this file. Keep your tracker and screenshots in the same project.
- Use the existing application stack and package manager. Keep unrelated edits and working integrations intact. Do not overwrite earlier reports or baseline screenshots on resume. Store new reports and evidence outside publicly served folders.
- Work locally. Treat https://swati-clone.vercel.app/ as a read-only reference. Use mocks, fixtures or a confirmed sandbox for orders, accounts, payments, messages and enquiries. Do not push, deploy, alter production data, change DNS, sign up for paid services or expose credentials.
- The earlier observations below are test cases. Verify them against the current project. Never manufacture product attributes, prices, customer feedback, business credentials, delivery terms, screenshots or test results.
- Use available tools. If a plugin is inactive, use an existing equivalent, document the gap and continue where possible. Ask only when a required permission or business decision prevents all remaining useful work.
- For every milestone, read the tracker, perform the assignment, verify the result and record changed files, evidence, outstanding issues and next action. Mark incomplete work as partial or blocked. Keep going on independent work. Revisit unresolved dependencies before the final report.

## Milestones at a glance

| Phase | Milestones | Expected result |
|---|---|---|
| Understand and assess | 1–4 | Project record, baseline screenshots, competitor study and design critique |
| Establish the foundation | 5–7 | Design system, accurate catalogue and image inventory |
| Redesign the store | 8–11 | Header, homepage, discovery and product pages |
| Improve buying and enquiries | 12–14 | Retail checkout, wholesale forms and trustworthy content |
| Verify and prepare for launch | 15–18 | Responsive layouts, SEO, performance, tests and launch report |

---

## Milestone 1 — Project understanding and progress tracking

```text
Act as the technical project manager and full-stack architect for Swati Enterprises, a kitchenware and household distribution business in Gazipur, East Delhi.

The public reference is https://swati-clone.vercel.app/ . The store serves retail and wholesale buyers. The main brands are Pigeon, Dubblin and Yera. Verify wholesale-only handling of La Opala and Cello against the real catalogue.

1. Confirm the correct repository, read project instructions and inspect Git status, current revision, framework, runtime, lockfile and available scripts. Preserve uncommitted changes. Record a safe baseline without resetting or committing anything.
2. Check the Milestone 0 tools. Verify Frontend Design, Impeccable, Playwright, Chrome DevTools MCP, Context7, axe and available performance tools. Distinguish installed, active, tested and unavailable. Report a practical fallback for each gap.
3. Map the folders, frontend, backend, database, product data, image storage, authentication, cart, checkout, payment providers, order management, search, filters, wholesale enquiries and deployment configuration. Identify working, partial, mocked and missing functionality. Keep secrets out of all reports.
4. Create or carefully merge PROJECT_CONTEXT.md, MILESTONES.md, CHANGELOG.md and ISSUES.md. Preserve existing content. Record the business rules, stack, local run commands, safety limits, testing approach and evidence locations.
5. In MILESTONES.md list all 18 numbered headings from this file. Record plugin readiness separately as Milestone 0. Track each stage as pending, in progress, complete, partial or blocked. Attach checks, affected files and dependencies.
6. At each milestone boundary, show a short progress line with current task, completed count out of 18, percentage, outstanding work, blockers and next action. Calculate progress using completed milestones only. Save the current step when interrupted.

Verify the tracker contains all 18 stages and that no unrelated work was lost. Record what you could actually run. Follow the selected execution mode.
```

## Milestone 2 — Complete website audit

```text
Read PROJECT_CONTEXT.md and MILESTONES.md. Run the unmodified storefront locally using safe development data. Use Playwright, Chrome DevTools, Impeccable, Frontend Design and available accessibility tools.

1. Inspect homepage, header, menus, search, categories, brands, product listings and details, wishlist, cart, checkout, sign-in, registration, account, tracking, bulk orders, About, Contact, shipping, returns, footer and mobile navigation.
2. Check widths of 360, 390, 768, 1024, 1280, 1363, 1440 and 1920 CSS pixels. Capture reproducible before screenshots of the major pages on mobile and desktop. Save the URLs, fixture selections and viewport sizes. Include the 1363 px header and Yera Cosmos variant changes.
3. Investigate the reported horizontal overflow, off-screen cart/account, narrow search field, whitespace, repeated products, image mismatches, unrelated descriptions, ambiguous ratings, contradictory delivery terms, duplicate capacities, vague titles, combined purchase/quote button and generic layouts. Verify which still exist.
4. Run baseline build, lint, type checks and available tests. Record pre-existing failures. Where possible, take baseline production-build performance readings now for comparison in Milestone 16.
5. Create WEBSITE_AUDIT.md and update ISSUES.md. Give each issue an ID, page, reproduction steps, evidence, shopper impact, severity, verified cause where known, proposed solution, affected files and acceptance test. Use P0 for purchase blockers, P1 for major customer issues, P2 for usability and design improvements, and P3 for optional enhancements.

Summarise what works, what fails and what could not be tested. Present the findings before redesigning anything. Preserve the baseline evidence for Milestone 18.
```

## Milestone 3 — Competitor research and design recommendations

```text
Read the audit. Research accessible public pages on these sites using the available browser and research tools.

- https://myborosil.com/
- https://www.milton.in/
- https://www.theindusvalley.in/
- https://www.ikea.com/in/en/
- https://www.amazon.in/

Find up to five additional relevant Indian kitchenware or multi-brand retailers, especially those serving wholesale buyers.

1. Study homepage composition, navigation, search, categories, photography, cards, galleries, typography, colour, spacing, product facts, reviews, trust signals, calls to action, related products, cart, checkout, mobile layouts and wholesale enquiries. Avoid placing orders or submitting forms.
2. Aim for 30 distinct useful observations. Record each source URL, observed feature, shopper benefit, fit for Swati, image requirements, implementation effort, performance impact and mobile implications. Mark inaccessible pages honestly. Avoid padding the report with repeated findings.
3. Develop three original concepts. A premium kitchenware store would use editorial photography and restrained typography. A multi-brand marketplace would emphasise categories, search and clear price comparison. A retail and wholesale hybrid would provide distinct shopping and enquiry routes.
4. Score each direction from 1 to 5 against the same criteria. Include product discovery, purchase clarity, B2B usefulness, trust, available photography, mobile usability, speed and effort. Explain each score and the trade-offs. Select the strongest feasible direction for Swati and use that choice in later milestones.

Create COMPETITOR_ANALYSIS.md and DESIGN_RECOMMENDATIONS.md. Cite sources for observed features and keep your recommendations separate. Preserve original Swati wording, branding and assets. No storefront changes in this step.
```

## Milestone 4 — AI slop audit and removal strategy

```text
Use Impeccable and Frontend Design to critique the existing storefront. Evaluate what feels generic or confusing, without assuming how the design was produced.

Inspect nested cards, repeated rounded containers, gradients, shadows, wasted space, decorative underlines, oversized centred headings, repeated trust badges, meaningless icons, distracting animation, moving product strips, identical rows, artificial luxury styling, pill buttons and weak hierarchy.

Review repetitive marketing phrases, unverified business claims, unexplained ratings, generic benefits, inconsistent spacing and mixed photography. Check whether each visual choice helps the shopper.

Review from five perspectives. Include a first-time shopper, a returning customer, a wholesale buyer, a mobile shopper and someone unfamiliar with the business.

For each significant component assign KEEP, IMPROVE, REDESIGN, REMOVE or VERIFY. Record the page, problem, evidence or screenshot, impact on purchasing, recommended replacement, priority and completion check. Keep useful patterns even if they are common.

Produce AI_SLOP_AUDIT.md with reusable Swati design principles and a checklist for Milestone 17. Document the plan before editing the interface.
```

## Milestone 5 — Brand identity and design system

```text
Use the selected design direction, business context, competitor analysis and critique. Implement a reusable design foundation for a trustworthy, established Indian kitchenware retailer and distributor.

1. Start with forest green #123B30, deep emerald #17634D, muted brass #B48742, warm ivory #F8F6F1, white #FFFFFF, charcoal #202824 and light grey #E8EAE7. Verify text, button and focus contrast. Adjust pairings when needed.
2. Prefer Manrope for headings, Inter for body text and Inter SemiBold for prices. Reuse suitable existing fonts to avoid unnecessary downloads. Verify ₹, long product titles, numbers and small text on mobile.
3. Define reusable tokens for colour, type scale, weight, spacing, container widths, breakpoints, borders, radius, shadows, motion, icons and focus indicators.
4. Create or improve primary and secondary buttons, product cards, search inputs, form fields, dropdowns, checkboxes, radio groups, pricing and discounts, quantity controls, image frames, skeletons, errors, empty states, notifications, dialogs and mobile drawers. Include keyboard, hover, disabled and loading states.
5. Review the current wordmark and package icon. Preserve approved business branding. If needed, propose an original typographic refinement for review. Do not silently replace the approved logo.
6. Use genuine representative product images in a local component preview. Check long names, missing photos, different prices, sold-out states and multiple capacities. Avoid heavy shadows, decoration and excessive nesting.

Write DESIGN_SYSTEM.md. Test the components and show mobile and desktop previews. Keep page-specific changes for their assigned milestones.
```

## Milestone 6 — Product catalogue and data correction

```text
Trace every accessible Pigeon, Dubblin and Yera product through database or catalogue files, import scripts, variant grouping and frontend mappings.

1. Check name, brand, SKU, category, subcategory, capacity, size, colour, material, pack, description, specifications, MRP, selling price, discount, warranty, stock, image mapping, ratings and reviews.
2. Reproduce the Yera Cosmos issue. Inspect 125 ml, 170 ml and 250 ml options. Verify the reported CT4.5U and CT6 mappings. Remove unrelated Harmony Tea Party Set or serving-bowl text from the Cosmos product. Confirm the pack quantity for each SKU.
3. Investigate repeated 975 ml and 750 ml choices on Pigeon Blitz and Clear Glass bottles. Distinguish colours, finishes, packs, separate SKUs and duplicate data. Preserve valid options.
4. Improve vague Dubblin names such as Bold, Chess and Banjo with verified product type and capacity. Use brand, collection, type, capacity and pack where relevant. Do not repeat the brand unnecessarily.
5. Trace numerical ratings and written reviews independently. Verify the source and whether counts apply to a variant or family. Hide unsupported scores and matching structured data. Keep genuine rating-only counts clearly labelled.
6. Verify discounts against MRP and selling price. Use Indian grouping and ₹ consistently. Never hard-code an observed sample price.
7. Implement safe local mapping, code and development-data corrections. For live-record changes prepare a reversible preview or dry-run script, leave production untouched and flag any decision that needs verified manufacturer data.

Generate PRODUCT_CATALOGUE_AUDIT.csv with affected SKUs, fields, evidence, proposed values, correction status and outstanding decisions. Report accessible coverage and inaccessible records. Test that selection, pricing, SKU and cart line agree after switching variants.
```

## Milestone 7 — Complete product image optimisation

```text
Audit all accessible product images, banners, thumbnails, category assets, brand images and lifestyle photographs. Use metadata, browser inspection and a visual contact sheet grouped by brand.

1. Flag blurry or low-resolution images, catalogue scans, embedded specifications, wrong product codes, inappropriate duplicates, inconsistent backgrounds, excess whitespace, clipping, distortion, missing assets, broken URLs, oversized downloads and missing alt text.
2. Retain clear white-background Pigeon packshots such as the Titanium cooker. Improve consistent framing. Use individual Dubblin products as primary photos where available and colourful group shots as secondary or collection images. Make the quantity and colour being purchased clear.
3. Prioritise Yera Cosmos, Comfort Plain and Stylo Straight. Check whether Cosmos still uses a 406 × 616 catalogue sheet enlarged into a 477 × 477 cover frame. Switch variants and confirm the pictured SKU. Changing the crop alone cannot fix a wrong code.
4. Use square neutral frames, natural proportions and similar apparent scale. Aim for roughly 80–90% coverage along the longest dimension when practical. Prefer genuine 1200 × 1200 or larger originals for new packshots. Contain complete catalogue products. Reserve cover crops for suitable lifestyle banners.
5. Use responsive sizing, modern WebP or AVIF delivery where supported, explicit dimensions, descriptive alt text, lazy loading below the fold and priority for the main visible image. Add zoom support where resolution permits.
6. Reuse the existing image pipeline. If Cloudinary is configured, improve responsive delivery and padding. Otherwise use the framework's existing optimiser. Do not open accounts or migrate assets.
7. Preserve originals. Do not invent details, colours, packaging or logos. Use an honest unavailable state and list the exact replacement needed when no verified photograph exists.

Generate IMAGE_AUDIT.csv with one row per SKU and asset, name, path or sanitised URL, original and displayed dimensions, file size, quality assessment, issue, action taken and replacement needed. Report how much of the catalogue was inspected. Save before-and-after examples and test image failures, resizing and variant changes.
```

## Milestone 8 — Header, navigation and search bar

```text
Implement the responsive header using the shared design system.

1. Reproduce the earlier overflow case at 1363 px. The measured available width was 1348 px and document width 1469 px. Find the actual cause. Never conceal it with overflow hidden on the root.
2. Create a concise announcement strip using verified delivery information. Give the main row a recognisable Swati identity, prominent search, Request bulk quote, Account, Wishlist and Cart with item count.
3. Move secondary categories and brand navigation into a separate row or compact menu before crowding occurs. Include cookware, glassware, bottles and flasks, lunch boxes, kitchen appliances and storage. Keep order tracking accessible in the account menu.
4. Improve the search prompt, product, brand and category suggestions, thumbnails, keyboard selection, clear button and no-result guidance. Include recent searches only if appropriate to the existing privacy and storage model.
5. On mobile use a menu, branding, cart, reachable account controls, a prominent search field and accessible category drawer. Keep essential actions reachable with touch and keyboard.

Test widths from 360 to 1920 px, including 1363 px. Assert document width fits the viewport, Cart is fully visible and essential controls work. Test links, menus, focus return, Escape, search submission and sticky behaviour. Record before-and-after screenshots on desktop and mobile.
```

## Milestone 9 — Complete homepage redesign

```text
Implement the selected Swati homepage design with Frontend Design, Impeccable and the shared components. Prioritise actual products, clear prices and the two buying routes.

1. Reuse the responsive announcement and header from Milestone 8.
2. Replace the oversized text hero with a compact product-led banner using approved kitchenware or lifestyle photography. Suggested headline is “Cookware, bottles and glassware for your kitchen”. Show Delhi retail and nationwide bulk messaging only if confirmed. Use Shop now and Request bulk quote. Let shoppers see products or shopping categories within the first desktop screen.
3. Create photo links for cookware, glassware, bottles and flasks, lunch boxes, kitchen appliances and storage jars.
4. Show Pigeon, Dubblin and Yera using approved brand assets and working brand links.
5. Display a responsive featured grid with photos, names, capacities, prices, verified savings, wishlist and the correct purchase or option-selection action. Use bestseller labels only if supported by sales data.
6. Create Kitchen essentials under ₹499. Ensure the label, linked filter and displayed products agree. If the filter includes ₹499, label it “₹499 and under” or implement a strict lower-than filter.
7. Where the catalogue supports them, curate shopping links for everyday cooking, office essentials, home organisation, corporate gifting, dining and serving, and travel and hydration.
8. Give wholesale and corporate gifting buyers a dedicated section with a single clear request action.
9. Present verified founder, business history, location and distribution information. Use genuine supplied business photography only.
10. Consolidate verified delivery, warranty, credentials and genuine customer feedback. Omit unsupported claims and empty promotional sections.
11. Organise the footer around shopping, support, policies, business details and contact links.

Remove unnecessary motion, duplicate product rows and repeated decorative frames. Use restrained spacing and accessible contrast. Review the result with Impeccable. Test every CTA and category destination, check responsive behaviour and save full-page desktop and mobile screenshots.
```

## Milestone 10 — Product listings, search and filters

```text
Improve shop, category, brand and search views using the shared design system.

1. Standardise product images, titles, brand, capacity, pack, price, MRP, genuine discounts, wishlist and verified availability. Offer Add to cart for unambiguous products and Choose options when selection is required.
2. Show filters for brand, category, price, capacity, colour, material and availability only when supported by the underlying catalogue. Implement useful counts, active filters, clear-all and helpful empty states.
3. Support relevance, price ascending and descending, genuine discount and popularity only when supported. Replace database terms such as product families with plain customer-facing counts.
4. Make search handle relevant spelling differences, brands, product types, capacities and equivalent measurements. Test “3L cooker”, “Pigeon cooker”, “Water bottle”, “1000 ml bottle”, “1 litre bottle”, “Glass cups”, “Lunch box”, “Dubblin mug” and “Yera jar”. Check relevance and included sizes for combination sets.
5. On /shop?department=bottles-flasks group identical capacity labels and expose real differences such as colour, finish or pack. Preserve all valid SKUs. Use accessible labelled choices and text alongside swatches.
6. Preserve search, filters, sort, pagination and scroll position when navigating back. Build usable mobile filter and sort drawers.

Verify search links such as /shop?q=3L+cooker. Test combinations, clear-all, pagination, loading and empty states, keyboard access, product links and correct cart variant. Save comparisons on desktop and mobile.
```

## Milestone 11 — Product detail pages

```text
Build an original Swati product detail experience. Use Borosil as a functional reference for product information, quantity and separate bulk actions.

1. Put the main photograph, thumbnails, zoom and accessible full-screen gallery on the left on desktop. Add genuine alternate angles, dimensions, lifestyle and packaging photos where supplied. Avoid blank or repeated thumbnails.
2. Put the brand, descriptive title, verified ratings, price, MRP, discount, tax information, capacity, colour, pack, quantity and verified stock near the main purchase action.
3. Connect a delivery PIN check to actual serviceability rules if available. Provide a truthful fallback if unavailable. Do not simulate a successful delivery promise.
4. Separate Add to cart, supported Buy now and Request bulk quote. Remove the ambiguous combined button and duplicate quote links. Keep wholesale-only items on enquiry routes.
5. Use verified description, key features, specifications, material, dimensions, weight, warranty, care, contents, returns and delivery. Include genuine reviews and relevant similar items. Omit fields with no reliable values.
6. Synchronise SKU, title, gallery, price, discount, capacity, colour, stock, URL, specifications, cart line and bulk form when variants change. Ensure direct links, reload and browser history keep the correct selection.
7. Test Yera Cosmos 125 → 170 → 250 ml and back. Verify that 170 ml uses CT6 if still confirmed and never shows a photograph labelled CT4.5U. Confirm the quoted product and cart match. Also test Dubblin Bold and a Pigeon cooker.
8. On mobile arrange content in buying order. Use a compact sticky action only where it leaves the content, keyboard and dialogs accessible.

Test choice controls, zoom, keyboard and touch operation, quantity, out-of-stock and missing-photo states. Record screenshots and outcomes.
```

## Milestone 12 — Shopping cart and checkout

```text
Inspect the existing retail purchase flow. Work only with local fixtures, mocks or a confirmed sandbox. Do not submit real orders, send messages, charge a payment method or change production records.

1. Show the correct thumbnail, name, colour, capacity, quantity, unit price and line total. Support quantity changes, removal, save for later where available, continue shopping and checkout.
2. Reconcile subtotal, verified discount, shipping and final amount. Use authoritative pricing and existing checkout validation. Preserve distinct variants even when their capacities match.
3. Improve customer information, address, PIN validation, service eligibility, delivery charges, available payment methods, order summary, test confirmation and recoverable error messages.
4. Compare /shipping-policy, /bulk-orders, homepage, footer, product pages, cart and checkout. Investigate Delhi-only retail versus NCR and rest-of-India timelines. Clarify dispatch versus arrival. Verify whether free delivery includes ₹999.
5. Use one source of truth for confirmed charges, coverage and timing. Test ₹998, ₹999 and ₹1,000, valid serviceable and unserviceable PIN codes and invalid inputs. If a policy is unresolved, keep existing checkout rules, remove unsupported promises and flag the owner decision.
6. Offer a separate wholesale enquiry route to potentially eligible buyers outside the retail area. Never silently convert a retail basket to a wholesale request.

Test multiple products, two variants of one product, quantity changes, removal, refresh, empty cart, invalid address, out-of-stock, duplicate submission and simulated payment failure. Verify totals and report any remaining launch blockers.
```

## Milestone 13 — Wholesale and corporate gifting

```text
Improve /bulk-orders for retailers, distributors, corporate buyers, hotels, restaurants, cafés, offices, institutions and gifting agencies.

1. Lead with a concise wholesale proposition, verified coverage and a prominent form or jump link. Keep lengthy brand histories below the main action.
2. Present available brands, categories, gifting choices, quotation process and contact routes. Distinguish retail-enabled products from confirmed wholesale-only brands.
3. Include customer name, optional company, phone, email, delivery city, PIN code, category, brand, product, SKU, capacity, quantity, required delivery date and additional requirements where relevant. Keep unnecessary fields optional and preserve backend requirements.
4. Preserve the existing SKU and capacity prefill from product detail pages. Include the readable product name, selected colour, pack and quantity where available. Verify the Yera Cosmos 170 ml form prefill against the selected SKU.
5. Preserve email, phone and WhatsApp alternatives. Improve validation, accessible errors, loading state, duplicate prevention, success confirmation and retry behaviour.
6. Do not invent minimum quantities, pricing, discount tiers, reply commitments or fulfilment timelines.

Test retail-to-quote transitions, wholesale-only routes, direct form access, invalid input and simulated success and failure. Intercept all submissions. Never send a real enquiry. Record screenshots and test evidence.
```

## Milestone 14 — Customer trust and business identity

```text
Audit About Us, founder information, business history, Contact Us, location, customer support, brand relationships, shipping, returns and refunds, privacy, terms, warranties, reviews and footer.

1. Verify business experience, the public founder information for Mr. Neeraj Kumar Jain, Gazipur operations, retail distribution, wholesale capabilities and brand relationships against available approved records. Distinguish business-provided claims from independently confirmed facts.
2. Use authentic supplied founder, office, warehouse, product inventory, premises and distribution photographs. Provide a prioritised shot list for missing images, with intended placement, framing and purpose.
3. Standardise company name, phone, email, address, opening hours, service area and delivery thresholds. Apply the confirmed rules from Milestone 12. Preserve working contact actions.
4. Remove unsupported badges, artificial scarcity, fabricated reviews and unverified promises. Avoid creating certifications, business photographs or legal claims.
5. Flag contradictory or missing policy decisions for the owner. Preserve existing substantive terms unless verified instructions or business records support the change.

Create TRUST_AND_CONTENT_AUDIT.md. Include claim, source, location, decision, change and outstanding confirmation. Test internal links and contact destinations without sending any message.
```

## Milestone 15 — Mobile and tablet optimisation

```text
Use Playwright and Chrome DevTools to inspect 320, 360, 390, 430, 768, 820, 1024, 1280, 1363, 1440 and 1920 CSS pixel widths. Test portrait and landscape where relevant.

Cover homepage, navigation, search, categories, brand pages, listings, product details, cart, checkout, wishlist, account, bulk forms and contact pages.

1. Check page overflow, text clipping, hidden controls, overlaps, distorted photos, small tap targets, broken menus, large headings, excess spacing, unusable filters, price alignment, sticky bars, form keyboard interference and image gallery gestures.
2. Keep important actions usable on narrow screens. Verify cart access, search, category drawers, filters, quantity, variant selection, form validation, dialog closing and keyboard focus.
3. Use touch emulation, keyboard navigation and available representative browser engines. Distinguish emulation from physical-device testing. Mention any behaviour, such as a real mobile keyboard, that could not be reproduced.
4. Capture evidence at each important breakpoint. Fix defects, add regression checks and rerun failures. Verify no new horizontal overflow at 1363 px or other widths.

Create RESPONSIVENESS_REPORT.md with the viewport and browser matrix, issues, fixes, screenshots and remaining limitations.
```

## Milestone 16 — SEO and website performance

```text
Use Chrome DevTools, Lighthouse and version-appropriate documentation through Context7 when available. Reuse the original baseline and take a separate pre-optimisation measurement. Use comparable production builds, routes, fixtures, throttling and cache conditions.

1. Review Largest Contentful Paint, layout shift, responsiveness, JavaScript and CSS size, image loading, fonts, requests, API timing, rendering, cache behaviour, unused dependencies and third-party scripts. Separate lab results from real-user data. Do not report field INP without suitable evidence.
2. Optimise responsive image delivery, critical image ordering, lazy loading, code splitting, font loading, rendering, data fetching and safe caching. Never share private account or cart data through public caching.
3. Review titles, meta descriptions, headings, product URLs, canonical links, product, breadcrumb and organisation structured data, sitemap, robots rules, Open Graph, alt text, internal links, duplicate pages, broken links and availability.
4. Replace raw slug titles with readable product names. Ensure structured prices, currency, stock and ratings match real visible data. Do not add fabricated SEO copy or ratings. Keep the domain configurable and preserve preview-indexing safeguards. Leave DNS and deployment untouched.
5. Aim for Lighthouse scores of 90+ performance and 95+ accessibility, best practices and SEO where measurable. These are targets. Do not hide features or alter tests to inflate results.

Run matching before-and-after measurements, preferably multiple times, and report conditions, median results and limitations. Mark unavailable readings as unmeasured. Create SEO_PERFORMANCE_REPORT.md with measured changes, remaining bottlenecks and recommended next actions.
```

## Milestone 17 — Quality assurance and final AI slop review

```text
Act as an independent QA engineer, accessibility reviewer and design critic. Recheck the entire storefront against WEBSITE_AUDIT.md, ISSUES.md and AI_SLOP_AUDIT.md.

1. Test homepage links, menus, search, filters, sorting, product pages, variant selection, image galleries, wishlist, cart, quantities, simulated checkout, login and registration fixtures, bulk enquiries, contact forms and test order tracking.
2. Run axe scans on the home, listing, product, cart and enquiry pages, including open menus and dialogs. Test keyboard navigation, accessible names, screen reader labels, text contrast, alt text, visible focus, form labels, errors, dialog focus trapping and return, reduced motion and touch accessibility. Record any manual checks that remain.
3. Use Impeccable and Frontend Design to compare the original and final interface. Recheck generic layouts, repeated sections, excess frames and badges, unnecessary motion, inconsistent spacing, weak visual hierarchy, generic descriptions, mismatched photography, unsupported claims and unverified ratings.
4. Run the production build, type checks, lint, unit, integration, browser, accessibility and visual regression tests supported by the project. Add focused tests for the previously hidden cart, Yera variant images, duplicate choices, delivery boundary and quote prefill.
5. Fix issues within scope. Rerun failed checks and relevant regression tests. Keep pre-existing failures separate. Mark tests skipped, blocked or unavailable accurately.

Create FINAL_QA_REPORT.md with totals, passes, failures, skipped checks, fixes, outstanding issues, critical launch blockers and before-and-after screenshots. Reconcile reported totals with actual test output.
```

## Milestone 18 — Final review and launch readiness

```text
Read the tracker and every audit, design, image, performance and test report. Verify each milestone individually against actual changes and evidence. Finish remaining unblocked fixes and repeat affected tests.

Create LAUNCH_READINESS.md with the following.

1. Plugin setup and active status, original defects, improvements, changed files and evidence.
2. Header, homepage, catalogue corrections, image changes, product discovery, detail pages, cart, checkout, wholesale experience and business identity.
3. Mobile coverage, AI slop review, SEO, measured performance, accessibility and test outcomes.
4. A comparison table of original condition, current result, evidence, improvement and remaining issue.
5. Side-by-side desktop and mobile screenshots using matched routes, widths and product selections. Include the 1363 px header, Cosmos variant and wholesale prefill where possible. Flag missing baseline evidence honestly.
6. Prioritised remaining business decisions, exact replacement photographs, unresolved technical risks and launch blockers.
7. Verified local preview URL, run command and simple instructions for reviewing the result.
8. Final production build and automated test results. Check the Git diff for unintended edits, exposed secrets, test fixtures and debugging code in production paths. Never print secret values.
9. A deployment checklist, backup requirements, rollback plan and post-deployment checks. Do not carry out deployment.

Choose exactly one readiness verdict and justify it with evidence.

READY FOR DEPLOYMENT
READY AFTER MINOR CORRECTIONS
BLOCKED BY CRITICAL ISSUES

Do not declare the storefront ready if a critical purchase issue or essential unverified dependency remains. Reconcile MILESTONES.md, CHANGELOG.md and ISSUES.md with the actual state. Present the final progress summary, preview, screenshots and launch report in plain English. End the run without pushing or deploying.
```

---

## Resume after an interruption

```text
Read @Swati-Milestones-01-18.md, PROJECT_CONTEXT.md, MILESTONES.md, CHANGELOG.md and ISSUES.md where available. Check the working tree, existing reports, evidence and active tools. Show progress, locate the first unfinished task and resume continuous mode through Milestone 18. Preserve existing edits and baseline screenshots. Verify prior work before repeating it. Record blockers, finish independent tasks and report the preview, screenshots and launch verdict. Do not push, deploy or change production data.
```

