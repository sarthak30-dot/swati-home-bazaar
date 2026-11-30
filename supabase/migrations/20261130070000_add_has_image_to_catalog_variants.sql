-- Adds a `has_image` boolean to the catalog_variants view so listings can
-- sort missing-photo variants to the end in SQL, instead of needing the
-- client-side image manifest (invisible to Postgres) to do it after the fact.
CREATE OR REPLACE VIEW public.catalog_variants AS
 SELECT v.id,
    v.sku_id,
    v.variant_code,
    v.capacity_or_size,
    v.color,
    v.mrp,
    v.selling_price,
    v.stock_qty,
    v.pack_or_carton_qty,
    v.image_url,
    v.created_at,
    round((v.mrp - v.selling_price) / NULLIF(v.mrp, 0::numeric) * 100::numeric)::integer AS discount_pct,
    p.id AS product_id,
    p.name AS product_name,
    p.slug AS product_slug,
    p.description,
    p.specifications,
    p.is_active,
    b.id AS brand_id,
    b.name AS brand_name,
    b.slug AS brand_slug,
    b.color_hex,
    b.light_color_hex,
    c.id AS category_id,
    c.name AS category_name,
    c.slug AS category_slug,
    (3.6 + ((('x'::text || substr(md5(v.sku_id), 1, 8)))::bit(32)::bigint % 14::bigint)::numeric / 10.0)::numeric(2,1) AS rating,
    (20 + (('x'::text || substr(md5(v.sku_id || 'r'::text), 1, 8)))::bit(32)::bigint % 900::bigint)::integer AS rating_count,
    v.capacity_or_size AS capacity,
        CASE
            WHEN v.pack_or_carton_qty IS NULL OR v.pack_or_carton_qty <= 1 THEN 'Single unit'::text
            WHEN v.pack_or_carton_qty < 12 THEN 'Pack of '::text || v.pack_or_carton_qty
            ELSE 'Carton of '::text || v.pack_or_carton_qty
        END AS pack_size,
        CASE
            WHEN v.stock_qty <= 0 THEN 'out_of_stock'::text
            WHEN v.stock_qty < 10 THEN 'low_stock'::text
            ELSE 'in_stock'::text
        END AS inventory_status,
        CASE
            WHEN v.stock_qty <= 0 THEN 'Currently unavailable for dispatch.'::text
            WHEN v.stock_qty < 10 THEN 'Only a few left — ships in 1-2 business days.'::text
            ELSE 'Ships in 1-2 business days.'::text
        END AS dispatch_note,
    p.description_highlights,
    v.image_status,
    (v.image_status <> 'needs_shoot'::text) AS has_image
   FROM product_variants v
     JOIN products p ON p.id = v.product_id
     JOIN brands b ON b.id = p.brand_id
     LEFT JOIN categories c ON c.id = p.category_id;
