-- Post-merge image cleanup: Supabase updates for this PR.
--
-- IMPORTANT: run this AFTER the PR has merged and deployed to production, not
-- before. Several of the new local photos only display once the deployed
-- build's generated image manifest (src/lib/product-images.generated.ts) is
-- live; running the image_status changes below before that point doesn't
-- break anything (image_status doesn't gate what's rendered, only this PR's
-- new `image_status = 'needs_recrop'` storefront filter does), but there is
-- no benefit to running it early either, so hold it until after deploy to
-- keep this a single, deliberate step.
--
-- Do NOT run this automatically. Prepared for a human (or a separate
-- confirmed step) to execute against the live database.

-- ---------------------------------------------------------------------------
-- 1. Flag the 4 Biryani Pot sizes whose current photo is a wide "exploded
--    parts" shot (lid + steamer insert + glass lid + two different pot sizes
--    all in one frame) as needs_recrop. No single-size official photo exists
--    for these on stovekraft.com (only the 5L variant, 19000061, has its own
--    official page/photo and is untouched here). The new catalog.ts
--    `excludeConfirmedWrongImages` filter hides anything with
--    image_status = 'needs_recrop' from storefront listings/rails/counts.
update catalog_variants
set image_status = 'needs_recrop'
where variant_code in ('19000059', '19000060', '19000062', '19000064')
  and product_name = 'Biryani Pot';
-- Expected: 4 rows (3.5L, 4L, 8.5L, 11L).

-- 2. Flag Hand Steamer 1200W Pink as needs_recrop: its current photo
--    (public/images/products/pigeon/hand-steamer.jpg) is full-bleed with
--    baked-in black letterbox bars, and stovekraft.com's sitemap only lists
--    a Blue hand steamer page (hand-steamer-blue-1200w) — no Pink product
--    page exists to re-source a correct studio photo from, so the existing
--    photo can't safely be replaced either (reusing Blue's photo would show
--    the wrong colour). Needs a distributor photo or fresh shoot.
update catalog_variants
set image_status = 'needs_recrop'
where variant_code = '16002256'
  and product_name = 'Hand Steamer 1200W Pink';
-- Expected: 1 row.

-- ---------------------------------------------------------------------------
-- 3. Already correctly flagged in a prior pass (verified during this PR,
--    no change needed here — listed for completeness / audit trail):
--    - Multi Kadai — Yellow (19001489): image_status already 'needs_shoot'.
--    - Yera Desire 295ml (T11SQ): image_status already 'needs_shoot'.
--    - Yera Comfort Mug/Cup 180ml (CS6FD): image_status already 'needs_shoot'.
--    - Yera Lumino Bowl 170ml (B6FL): image_status already 'needs_recrop'.
--    These are already excluded from the storefront (needs_recrop ones via
--    the new query filter; needs_shoot ones because they have no local file
--    match either, so `media.hasVerifiedImage` is already false and
--    `filterListableGroups` already keeps them out of any family with no
--    other verified variant).

-- ---------------------------------------------------------------------------
-- 4. Two items deliberately NOT touched here — need Vidit's manual
--    confirmation first (see scripts/manual-confirm.json):
--    - 16002281 (Edge Ceramic Knife 5") — possible 6-inch official-photo
--      substitute, not wired in.
--    - CS4.CSFD/DD (Yera Comfort Mug 120ml) — possible CS4.5 code-typo match
--      on yera.com, not wired in.

-- ---------------------------------------------------------------------------
-- Verification query — run after the two updates above to confirm the new
-- needs_recrop rows:
-- select variant_code, product_name, image_status from catalog_variants
-- where variant_code in ('19000059','19000060','19000062','19000064','16002256');
