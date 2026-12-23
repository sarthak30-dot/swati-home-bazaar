/**
 * Shared route and viewport fixtures for the storefront browser tests.
 *
 * Product slugs are real, active SKUs taken from the live catalogue, chosen
 * because the brief names them or because they exercise multi-variant grouping.
 */

export const VIEWPORTS = [
  { name: "360", width: 360, height: 800 },
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 1024 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1280", width: 1280, height: 800 },
  // 1363 is the width the brief reports horizontal overflow at.
  { name: "1363", width: 1363, height: 900 },
  { name: "1440", width: 1440, height: 900 },
  { name: "1920", width: 1920, height: 1080 },
] as const;

/** The extra widths Milestone 15 adds on top of the Milestone 2 set. */
export const EXTRA_VIEWPORTS = [
  { name: "320", width: 320, height: 640 },
  { name: "430", width: 430, height: 932 },
  { name: "820", width: 820, height: 1180 },
] as const;

export type RouteSpec = { path: string; label: string; group: string };

export const ROUTES: RouteSpec[] = [
  { path: "/", label: "home", group: "storefront" },
  { path: "/shop", label: "shop", group: "discovery" },
  { path: "/shop?department=bottles-flasks", label: "shop-bottles", group: "discovery" },
  { path: "/shop?q=3L+cooker", label: "search-3l-cooker", group: "discovery" },
  { path: "/brand/pigeon", label: "brand-pigeon", group: "discovery" },
  { path: "/brand/yera", label: "brand-yera", group: "discovery" },
  { path: "/brand/dubblin", label: "brand-dubblin", group: "discovery" },
  { path: "/product/yera-cosmos-mug-cup", label: "product-cosmos", group: "product" },
  { path: "/product/yera-ksm-jar", label: "product-ksm-jar", group: "product" },
  { path: "/product/pigeon-inox-outer-lid", label: "product-inox-lid", group: "product" },
  { path: "/product/dubblin-fresher", label: "product-fresher", group: "product" },
  { path: "/cart", label: "cart", group: "purchase" },
  { path: "/checkout", label: "checkout", group: "purchase" },
  { path: "/bulk-orders", label: "bulk-orders", group: "wholesale" },
  { path: "/about", label: "about", group: "trust" },
  { path: "/contact", label: "contact", group: "trust" },
  { path: "/shipping-policy", label: "shipping-policy", group: "trust" },
  { path: "/returns-policy", label: "returns-policy", group: "trust" },
  { path: "/privacy-policy", label: "privacy-policy", group: "trust" },
  { path: "/terms", label: "terms", group: "trust" },
  { path: "/auth", label: "auth", group: "account" },
  { path: "/account", label: "account", group: "account" },
];

/** The pages worth screenshotting and axe-scanning; the rest are width-checked only. */
export const KEY_ROUTES = ROUTES.filter((r) =>
  [
    "home",
    "shop",
    "shop-bottles",
    "brand-pigeon",
    "product-cosmos",
    "product-ksm-jar",
    "cart",
    "checkout",
    "bulk-orders",
    "about",
    "contact",
  ].includes(r.label),
);
