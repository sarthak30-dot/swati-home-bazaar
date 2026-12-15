-- Post-merge image cleanup: Supabase updates for this PR.
--
-- IMPORTANT: run this AFTER the PR has merged and deployed to production, not
-- before. Part 2 below renames Dubblin image_url overrides to the new .webp
-- files that this PR's deploy adds while deleting the old .jpg catalogue-
-- sheet files; running it before the new files are live would make those
-- photos go blank (same risk already flagged for the pending Yera 102-row
-- clear, see scripts/yera-image-url-backup.json / topics/yera-official-sync.md).
--
-- Do NOT run this automatically. Prepared for a human (or a separate
-- confirmed step) to execute against the live database. All updates target
-- the real `product_variants` table, not the `catalog_variants` read view
-- (the view is not updatable).

-- ---------------------------------------------------------------------------
-- 1. Flag confirmed-wrong images as needs_recrop (hidden by the new
--    catalog.ts `excludeConfirmedWrongImages` filter).

-- 1a. Biryani Pot x4 sizes: current photo is a wide "exploded parts" shot
--     (lid + steamer insert + glass lid + two different pot sizes in one
--     frame). No single-size official photo exists on stovekraft.com (only
--     the 5L variant, 19000061, has its own page/photo and is untouched).
update product_variants
set image_status = 'needs_recrop'
where variant_code in ('19000059', '19000060', '19000062', '19000064');
-- Expected: 4 rows (3.5L, 4L, 8.5L, 11L).

-- 1b. Hand Steamer 1200W Pink: current photo is full-bleed with baked-in
--     black letterbox bars. stovekraft.com's sitemap only lists a Blue hand
--     steamer page (hand-steamer-blue-1200w) -- no Pink product page exists
--     to re-source a correct studio photo from, so reusing Blue's photo
--     would show the wrong colour. Needs a distributor photo or fresh shoot.
update product_variants
set image_status = 'needs_recrop'
where variant_code = '16002256';
-- Expected: 1 row.

-- Verification for part 1:
-- select variant_code, image_status from product_variants
-- where variant_code in ('19000059','19000060','19000062','19000064','16002256');

-- ---------------------------------------------------------------------------
-- 2. Dubblin pass-2: point the 8 re-sourced products' image_url overrides at
--    the new clean studio .webp files (this PR's deploy removes the old
--    catalogue-sheet .jpg files with the same basename). Old values are
--    backed up in scripts/dubblin-image-url-backup.json (23 rows, by id).
--    (Smartlock Flat 2000 is also fixed in this PR but has no image_url
--    override in Supabase today -- it resolves via the local manifest, which
--    picks up the new file automatically, no SQL needed for it.)
update product_variants set image_url = '/images/products/dubblin/crest.webp'
where id in ('30b310d0-dcb4-4783-8310-a3a53d704340', '4f5f119f-6ede-46ca-a5bf-12f97d2265bd');

update product_variants set image_url = '/images/products/dubblin/fresher.webp'
where id in ('3c699b1f-f55f-40dc-a72a-94305d2a8e2c', '9ce3076c-67db-405b-b6be-e5dc01f74e3d',
             '2f0b6f7a-59d0-4709-949d-4dc3bb7e2145', '8e33abd1-3d55-41f2-87d4-f78820ff71a4',
             'faab80cc-cc2c-407b-afce-8edaa5a92b7b', '88f92f0f-b735-4ccd-abb7-0dd96adeb098',
             '0634e51f-b576-4d25-a93c-c24bcf2a855e');

update product_variants set image_url = '/images/products/dubblin/hiker.webp'
where id in ('c42b7199-d344-40a6-a694-e3c422572305', '33cd09c0-c7d9-468a-8f96-4b47ccf30369',
             '2cce4ca9-4ddc-4c6c-a576-070aa1b0bb86');

update product_variants set image_url = '/images/products/dubblin/micky-3.webp'
where id = '408dd852-9872-49b0-983e-a4f19de57d40';

update product_variants set image_url = '/images/products/dubblin/ricky-3.webp'
where id = '420ca167-b8e5-4731-a453-cd9c99022853';

update product_variants set image_url = '/images/products/dubblin/snoofy.webp'
where id = '47cc00e9-0d73-4cf2-82a9-6fec5fcfe336';

update product_variants set image_url = '/images/products/dubblin/smartlock-rect.webp'
where id in ('7b1deb5b-8a73-45a1-9b1e-b4336841bbc0', 'bdc772ee-38f6-46fe-9d9a-18d4017cc133',
             '81948957-88fa-4142-84d7-38de37fa8529', '80af024f-a411-42c3-8d05-3b9703463b7d');

update product_variants set image_url = '/images/products/dubblin/smartlock-round.webp'
where id in ('2bbb9253-40c4-4b9b-8ad7-1a203c916063', '54767d5e-1c02-4972-9fda-a83bb7ff15f7',
             'ffa07daa-1ea9-46c9-8dd9-d0b3c7b9f1ac', 'a8047bd6-b0c6-4469-a141-e3ded42ed943');
-- Expected: 23 rows total across the 8 updates above.

-- Verification for part 2:
-- select id, image_url from product_variants
-- where id in (select (value->>'id')::uuid from jsonb_array_elements(
--   '<paste scripts/dubblin-image-url-backup.json rows array>'::jsonb) value);

-- ---------------------------------------------------------------------------
-- 3. Dubblin pass-2: 3 of the original 12 catalogue-sheet images were NOT
--    re-sourced -- no live product page exists on dubblin.co.in for any of
--    them (confirmed: every /product/<slug> guess for these three returns
--    the site's generic client-rendered 404, and none of the site's live
--    category listings -- SS Vacuum Bottles, SS Single Wall Bottles, SS
--    Double Wall Mugs, all fetched directly -- mention them). Flag as
--    needs_recrop so they're excluded from the storefront by the same
--    filter as the Pigeon items above, rather than keep showing the old
--    catalogue-sheet/MRP-text photo:
update product_variants
set image_status = 'needs_recrop'
where product_id in (
  '0f95e5ed-3125-4373-8730-7eb6cea265ff', -- Dolphin
  '61573ffc-2698-4b73-8a9b-871ac5784a00', -- Ice Cube
  'cdc207f6-b823-4cfc-9cf4-ec8db4ee8fc1'  -- Refresh
);
-- Expected: rows for all active variants of Dolphin (3), Ice Cube (4), Refresh (1) = 8 rows.

-- ---------------------------------------------------------------------------
-- 4. Already correctly flagged in a prior pass (verified during this PR, no
--    change needed -- listed for completeness / audit trail):
--    - Multi Kadai -- Yellow (19001489): image_status already 'needs_shoot'.
--    - Yera Desire 295ml (T11SQ): image_status already 'needs_shoot'.
--    - Yera Comfort Mug/Cup 180ml (CS6FD): image_status already 'needs_shoot'.
--    - Yera Lumino Bowl 170ml (B6FL): image_status already 'needs_recrop'.

-- ---------------------------------------------------------------------------
-- 5. Two items deliberately NOT touched here -- need Vidit's manual
--    confirmation first (see scripts/manual-confirm.json):
--    - 16002281 (Edge Ceramic Knife 5") -- possible 6-inch official-photo
--      substitute, not wired in.
--    - CS4.CSFD/DD (Yera Comfort Mug 120ml) -- possible CS4.5 code-typo match
--      on yera.com, not wired in.
