# Discontinued products — archive

Products hidden from the storefront (set `products.is_active = false` in Supabase) because
they no longer appear anywhere in the brand's current official catalogue (stovekraft.com for
Pigeon, yera.com for Yera) — confirmed by checking the full site sitemap/catalogue, not just a
failed image search. If stovekraft.com relists the Ayush line (or any future one investigated
the same way), re-add it with a new PR + migration setting `is_active = true` again, or restore
the exact rows below via the Supabase SQL editor.

This branch is intentionally NOT merged to main — it's a reference snapshot. The actual hide
was applied directly against the live Supabase database (no git change needed for `is_active`,
and the storefront already filters on it in every listing query in `src/lib/catalog.ts`).

## 2026-12-14: Ayush cooktop line (4 products, 1 variant each)

Investigated as part of the broader "missing image" sourcing effort. Pigeon's official site
(stovekraft.com) has a full sitemap.xml covering every current product; searched it thoroughly
for "ayush" and found zero matches (no page, no mention) across all ~430 Pigeon product URLs —
unlike other "missing image" items in the same effort (Atmos/Black Diamond/Xtreme DLX/Aura
chimneys, Excella/Femme/Glory/Rio/Halo, etc.) which DID turn out to still be current products
just needing a photo. Ayush genuinely has no trace in the current catalogue.

| Product | Slug | Product ID | Variant code | Variant ID | MRP | Selling price | Stock |
|---|---|---|---|---|---|---|---|
| Ayush 2 Burner | pigeon-ayush-2-burner | 8396aebd-ebef-4665-9357-554eee96ee70 | 19000457 | 66419277-ae12-4ac0-ae03-862e56022b84 | 4499.00 | 3869.00 | 100 |
| Ayush 2 Burner Auto Ignition | pigeon-ayush-2-burner-auto-ignition | 91199728-f065-4782-96ad-8a32ca5c6a21 | 19003050 | a0d45a9b-eb1c-40e3-8912-09bbde522e17 | 5499.00 | 4784.00 | 100 |
| Ayush 4 Burner | pigeon-ayush-4-burner | c16e8910-7e11-485b-9968-98face18f9e0 | 19003390 | 00ec6174-7890-4357-94e8-e94d4b8dd4e7 | 7499.00 | 6299.00 | 100 |
| Ayush BLK 2 Burner | pigeon-ayush-blk-2-burner | b3e7c996-fca6-408a-b6b8-4e30cd22566f | 19001659 | 2b260b1f-eaca-41db-b32e-26d2705aa963 | 3999.00 | 3439.00 | 100 |

Shared description (all 4): "Toughened glass designed to withstand high temperatures ensures
durability and safety. Brass burners provide even flame distribution with unique pan supports
for better balance."

### Restore
```sql
update products set is_active = true
where id in (
  '8396aebd-ebef-4665-9357-554eee96ee70',
  '91199728-f065-4782-96ad-8a32ca5c6a21',
  'c16e8910-7e11-485b-9968-98face18f9e0',
  'b3e7c996-fca6-408a-b6b8-4e30cd22566f'
);
```
