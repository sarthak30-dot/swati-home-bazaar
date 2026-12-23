/**
 * Milestone 3 competitor probe.
 *
 * Reads public pages only — no orders, no form submissions, no sign-ins.
 * Extracts structural facts we can cite (nav depth, search affordance, product
 * card anatomy, trust signals, CTA wording) rather than relying on recall, and
 * saves a screenshot per page.
 *
 * Run: npx playwright test tests/e2e/competitor-probe.spec.ts --timeout=180000
 */
import { test, expect } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const SHOT_DIR = "docs/evidence/m03-competitors";
const OUT = "reports/competitor-probe.json";

type Target = { key: string; url: string; note: string };

const TARGETS: Target[] = [
  { key: "borosil-home", url: "https://myborosil.com/", note: "premium kitchenware, Shopify" },
  { key: "milton-home", url: "https://www.milton.in/", note: "mass-market Indian kitchenware" },
  {
    key: "indusvalley-home",
    url: "https://www.theindusvalley.in/",
    note: "D2C editorial cookware",
  },
  { key: "ikea-in-home", url: "https://www.ikea.com/in/en/", note: "large-catalogue retailer" },
  { key: "amazon-in-home", url: "https://www.amazon.in/", note: "marketplace benchmark" },
];

const findings: Record<string, unknown>[] = [];

test.beforeAll(() => {
  mkdirSync(SHOT_DIR, { recursive: true });
  mkdirSync("reports", { recursive: true });
});

test.afterAll(() => {
  writeFileSync(OUT, JSON.stringify({ capturedAt: new Date().toISOString(), findings }, null, 2));
});

for (const t of TARGETS) {
  test(`probe ${t.key}`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });

    let reachable = true;
    let status: number | null = null;
    try {
      const resp = await page.goto(t.url, { waitUntil: "domcontentloaded", timeout: 60_000 });
      status = resp?.status() ?? null;
      await page.waitForTimeout(3500);
    } catch {
      reachable = false;
    }

    if (!reachable) {
      findings.push({ key: t.key, url: t.url, reachable: false, note: t.note });
      console.log(`${t.key}: UNREACHABLE`);
      return;
    }

    const facts = await page.evaluate(() => {
      const txt = (el: Element | null) => (el?.textContent ?? "").trim().replace(/\s+/g, " ");
      const vis = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };

      // Search affordance
      const searchInputs = Array.from(
        document.querySelectorAll<HTMLInputElement>(
          'input[type="search"], input[name*="q" i], input[placeholder*="search" i], input[aria-label*="search" i]',
        ),
      ).filter(vis);
      const searchBox = searchInputs[0];
      const searchRect = searchBox?.getBoundingClientRect();

      // Top-level nav
      const navLinks = Array.from(document.querySelectorAll("header nav a, nav a"))
        .filter(vis)
        .slice(0, 24)
        .map((a) => txt(a))
        .filter((s) => s.length > 0 && s.length < 40);

      // Headings, for hierarchy
      const h1 = Array.from(document.querySelectorAll("h1")).filter(vis).map(txt);
      const h2 = Array.from(document.querySelectorAll("h2")).filter(vis).slice(0, 12).map(txt);

      // Price-bearing elements above the fold
      const priceNodes = Array.from(document.querySelectorAll("body *")).filter((el) => {
        if (!vis(el)) return false;
        if (el.children.length > 0) return false;
        const s = txt(el);
        return /(?:₹|Rs\.?|INR)\s?[\d,]{2,}/.test(s) && s.length < 40;
      });
      const pricesAboveFold = priceNodes.filter(
        (el) => el.getBoundingClientRect().top < window.innerHeight,
      ).length;

      // Images above the fold
      const imgs = Array.from(document.querySelectorAll("img")).filter(vis);
      const imgsAboveFold = imgs.filter(
        (i) => i.getBoundingClientRect().top < window.innerHeight,
      ).length;
      const imgsWithAlt = imgs.filter((i) => (i.getAttribute("alt") ?? "").trim().length > 0).length;

      // Fonts actually used on headings and body
      const bodyFont = getComputedStyle(document.body).fontFamily;
      const headingFont = document.querySelector("h1,h2")
        ? getComputedStyle(document.querySelector("h1,h2") as Element).fontFamily
        : null;

      // Trust / wholesale signals in visible text
      const pageText = (document.body.innerText || "").toLowerCase();
      const signal = (re: RegExp) => re.test(pageText);

      return {
        docTitle: document.title,
        hasSearchInput: Boolean(searchBox),
        searchPlaceholder: searchBox?.getAttribute("placeholder") ?? null,
        searchWidthPx: searchRect ? Math.round(searchRect.width) : null,
        searchInHeader: searchBox ? Boolean(searchBox.closest("header")) : false,
        topNavLabels: navLinks,
        h1Count: h1.length,
        h1: h1.slice(0, 2),
        h2Sample: h2,
        pricesAboveFold,
        imgsAboveFold,
        imgTotal: imgs.length,
        imgsWithAlt,
        bodyFont,
        headingFont,
        signals: {
          bulkOrWholesale: signal(/bulk|wholesale|b2b|corporate|dealer|distributor/),
          warranty: signal(/warranty|guarantee/),
          freeShipping: signal(/free (ship|deliver)/),
          returns: signal(/return|exchange|refund/),
          reviews: signal(/review|rating/),
          cod: signal(/cash on delivery|\bcod\b/),
        },
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
      };
    });

    await page.screenshot({
      path: `${SHOT_DIR}/${t.key}.webp`,
      fullPage: false,
      scale: "css",
      type: "jpeg",
      quality: 80,
    });

    findings.push({ key: t.key, url: t.url, note: t.note, reachable: true, status, ...facts });
    console.log(
      `${t.key}: status=${status} search=${facts.hasSearchInput}(${facts.searchWidthPx}px, header=${facts.searchInHeader}) ` +
        `nav=${facts.topNavLabels.length} h1=${facts.h1Count} pricesAF=${facts.pricesAboveFold} ` +
        `imgsAF=${facts.imgsAboveFold} alt=${facts.imgsWithAlt}/${facts.imgTotal} ` +
        `overflow=${facts.documentWidth - facts.viewportWidth}px bulk=${facts.signals.bulkOrWholesale}`,
    );
    expect(status === null || status < 500).toBeTruthy();
  });
}
