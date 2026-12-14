/**
 * Verified facts from the "Swati Enterprises — Company Profile" PDF the
 * owner supplied (founder bio, brand portfolio, clientele, financials,
 * vision). Nothing here is invented: nothing beyond what the PDF states is
 * added (no portraits, no reviews, no bulk-only retail prices) — nested
 * SHOW_DETAILED_FINANCIALS lets the Gross/Net columns be hidden without
 * touching the source data if that ever needs to happen.
 */

export const SHOW_DETAILED_FINANCIALS = true;

export const COMPANY = {
  name: "Swati Enterprises",
  tagline: "Distributors of Kitchen and Household Appliances",
  hqLine: "Gazipur, East Delhi",
  /** India Post PIN for Gazipur, East Delhi — a public postal fact, not from the PDF. */
  pincode: "110096",
  /** E.164, used for tel:/wa.me links. */
  phoneE164: "+919810035356",
  phoneDisplay: "+91 98100 35356",
  whatsapp: "919810035356",
  email: "neeswae@gmail.com",
} as const;

export const FOUNDER = {
  name: "Mr. Neeraj Kumar Jain",
  qualification: "B.Com",
  experienceYears: 40,
  role: "Founder & Managing Proprietor",
  bio: "Mr. Neeraj Kumar Jain is the visionary leader and founder of Swati Enterprises, a well-established distribution house for kitchenware and appliances in East Delhi. With a Bachelor's degree in Commerce, Mr. Jain combines academic knowledge with real-world experience to manage every aspect of the business — from procurement and vendor relations to client servicing and financial management.",
  journey:
    "He began his career over four decades ago with a modest operation and a clear goal: to provide quality kitchenware products to retailers at competitive prices with unmatched service. Today, Swati Enterprises stands as a testament to his unwavering dedication, strategic thinking, and deep-rooted values.",
  vision:
    "Mr. Jain envisions Swati Enterprises growing into a multi-city distribution network, integrating modern technologies, and venturing into e-commerce and private labeling in the near future. His goal is not only to expand the business but also to leave a lasting legacy by mentoring the next generation and promoting ethical business practices.",
} as const;

export type RetailBrand = {
  slug: string;
  name: string;
  company: string;
  founded: number;
  description: string;
  motto?: string;
  countries?: number;
  shopHref: string;
};

/** Retail brands Swati Enterprises distributes, drawn from the PDF's "Our Brand
 *  Portfolio" section. Yera is deliberately not listed here — it's real and in
 *  the live catalog, but it isn't named in this PDF, so no PDF-sourced facts
 *  are claimed for it; Header/Footer still link to it separately. */
export const RETAIL_BRANDS: RetailBrand[] = [
  {
    slug: "pigeon",
    name: "Pigeon",
    company: "Stovekraft Limited",
    founded: 1999,
    description:
      "A flagship brand of Stovekraft Limited, trusted in Indian kitchens since 1999. Pressure cookers, non-stick cookware, chimneys, gas stoves and small domestic appliances, with a presence in 12+ countries.",
    countries: 12,
    shopHref: "/shop?brand=Pigeon",
  },
  {
    slug: "dubblin",
    name: "Dubblin",
    company: "Sona Enterprises",
    founded: 2008,
    description:
      "Established in 2008 by Sona Enterprises. Stainless steel vacuum/sports bottles, flasks, sippers, borosilicate glass bottles, lunch boxes and double-wall mugs, with a pan-India distribution network.",
    motto: "Survival by Quality and Development by Innovation",
    shopHref: "/shop?brand=Dubblin",
  },
];

export type BulkOnlyBrand = {
  slug: string;
  name: string;
  company: string;
  founded: number;
  hqLine?: string;
  description: string;
  stats: { label: string; value: string }[];
  lines: string[];
  accolade?: string;
  /** Lowercased search terms this brand's "Bulk Order Only" result card should
   *  surface for (Header search, /shop search). */
  searchKeywords: string[];
};

/** Brands Swati Enterprises distributes on a bulk/wholesale-only basis — no
 *  retail SKUs, no Add-to-Cart, and (per the brief) no invented bulk prices. */
export const BULK_ONLY_BRANDS: BulkOnlyBrand[] = [
  {
    slug: "la-opala",
    name: "La Opala RG Limited",
    company: "La Opala RG Limited",
    founded: 1987,
    hqLine: "Kolkata, West Bengal",
    description:
      "A leading Indian manufacturer and exporter of opal glass and crystal tableware. Pioneered opal glass technology in India in 1988. State-of-the-art manufacturing facilities in Sitarganj, Uttarakhand, serving domestic and international markets across 30+ countries.",
    stats: [
      { label: "Established", value: "1987" },
      { label: "Exports to", value: "30+ countries" },
      { label: "Manufacturing", value: "Sitarganj, Uttarakhand" },
    ],
    lines: [
      "La Opala (everyday opalware)",
      "Diva (premium opalware)",
      "Solitaire Crystal (24% lead crystalware)",
      "Cook Serve Store (borosilicate glassware)",
    ],
    accolade: "Economic Times Bengal Corporate Award for Best Financial Performance",
    searchKeywords: ["la opala", "diva", "solitaire", "crystal", "opalware"],
  },
  {
    slug: "cello",
    name: "Cello World",
    company: "Cello World",
    founded: 1962,
    description:
      "One of India's most recognized consumer houseware brands: plasticware, glassware, opalware, melamine, porcelain, cookware and cleaning aids. 13 manufacturing facilities across India, producing over 15,000 SKUs, with a strong pan-India distribution network.",
    stats: [
      { label: "Established", value: "1962" },
      { label: "Manufacturing", value: "13 plants in India" },
      { label: "Product range", value: "15,000+ SKUs" },
    ],
    lines: [
      "Plasticware",
      "Glassware",
      "Opalware",
      "Melamine",
      "Porcelain",
      "Cookware",
      "Cleaning Aids",
    ],
    searchKeywords: ["cello", "opalware"],
  },
];

/** Case-insensitive, substring match against each brand's searchKeywords —
 *  used by HeaderSearch and /shop so typing "la opala" or "cello" surfaces a
 *  "Bulk Order Only" card instead of (or alongside) regular catalog results. */
export function matchBulkOnlyBrands(term: string): BulkOnlyBrand[] {
  const needle = term.trim().toLowerCase();
  if (!needle) return [];
  return BULK_ONLY_BRANDS.filter((b) =>
    b.searchKeywords.some((k) => needle.includes(k) || k.includes(needle)),
  );
}

export const ROLE_POINTS: { title: string; text: string }[] = [
  {
    title: "Fast-moving & seasonal stock",
    text: "Maintaining a robust inventory of fast-moving and seasonal products from every partner brand.",
  },
  {
    title: "Timely East Delhi delivery",
    text: "Managing timely and accurate deliveries, with continuous support to our retail partners.",
  },
  {
    title: "Stock advisory",
    text: "Staying updated with market trends to advise retailers on in-demand products, optimal stock planning and seasonal demand cycles.",
  },
  {
    title: "Retail marketing & training",
    text: "Assisting with marketing materials, promotional campaigns and product training so retailers can serve their customers better.",
  },
];

export const CLIENTS: string[] = [
  "Novelty Palace",
  "Shri Krishna Bartan Bhandar",
  "Fair Deals",
  "SN Enterprises",
];

export type FinancialYear = {
  year: string;
  turnoverCr: number;
  grossProfitL: number;
  netProfitL: number;
};

/** Crores/Lakhs, exactly as the PDF's "Financial Overview" table states them. */
export const FINANCIALS: FinancialYear[] = [
  { year: "2022-2023", turnoverCr: 8.35, grossProfitL: 63.0, netProfitL: 14.0 },
  { year: "2023-2024", turnoverCr: 5.45, grossProfitL: 68.0, netProfitL: 6.03 },
  { year: "2024-2025", turnoverCr: 6.84, grossProfitL: 97.54, netProfitL: 15.18 },
];

export const VISION_STEPS: { title: string; text: string }[] = [
  {
    title: "Geographic expansion",
    text: "Expanding operations into emerging NCR and North India markets, where demand for quality kitchen and household products is growing rapidly.",
  },
  {
    title: "Sustainable & smart brands",
    text: "Onboarding new, innovative brands aligned with evolving consumer preferences — sustainable, smart and space-saving kitchen solutions.",
  },
  {
    title: "Digital transformation",
    text: "Advanced inventory and supply chain systems for faster order processing, real-time tracking and efficient stock management, plus a B2B ordering platform.",
  },
  {
    title: "Retail engagement",
    text: "Marketing support, product training and festive promotions to help retail partners grow, building toward a preferred distributor across Northern India.",
  },
];

export const STATS = {
  yearsInBusiness: "40+",
  brandsDistributed: "4+",
  hq: "Gazipur, East Delhi",
};
