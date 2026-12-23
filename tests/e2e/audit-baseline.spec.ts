/**
 * Milestone 2 baseline audit.
 *
 * Captures reproducible evidence of the storefront *before* any redesign:
 * horizontal overflow at every width, console errors, axe violations and
 * screenshots. Writes a machine-readable summary to reports/ so later
 * milestones can diff against it.
 *
 * Run:  npx playwright test tests/e2e/audit-baseline.spec.ts
 * Set AUDIT_TAG to name the output set (default "baseline").
 */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { ROUTES, KEY_ROUTES, VIEWPORTS } from "./routes";

const TAG = process.env["AUDIT_TAG"] ?? "baseline";
const SHOT_DIR = `docs/evidence/m02-${TAG}`;
const REPORT = `reports/audit-${TAG}.json`;

type OverflowRow = {
  route: string;
  width: number;
  documentWidth: number;
  overflowPx: number;
  widestOffenders: string[];
};
type ConsoleRow = { route: string; errors: string[] };
type AxeRow = { route: string; violations: { id: string; impact: string; nodes: number }[] };

const overflow: OverflowRow[] = [];
const consoleRows: ConsoleRow[] = [];
const axeRows: AxeRow[] = [];

test.beforeAll(() => {
  mkdirSync(SHOT_DIR, { recursive: true });
  mkdirSync("reports", { recursive: true });
});

test.afterAll(() => {
  writeFileSync(
    REPORT,
    JSON.stringify(
      {
        tag: TAG,
        capturedAt: new Date().toISOString(),
        baseURL: process.env["BASE_URL"] ?? "http://127.0.0.1:8080",
        overflow: overflow.filter((o) => o.overflowPx > 0),
        overflowChecks: overflow.length,
        console: consoleRows.filter((c) => c.errors.length > 0),
        axe: axeRows,
      },
      null,
      2,
    ),
  );
});

test("horizontal overflow across every route and width", async ({ page }) => {
  for (const route of ROUTES) {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(route.path, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(250);

      const measured = await page.evaluate(() => {
        const doc = document.documentElement;
        const docWidth = Math.max(doc.scrollWidth, document.body.scrollWidth);
        const viewport = doc.clientWidth;
        const offenders: string[] = [];
        if (docWidth > viewport + 1) {
          for (const el of Array.from(document.querySelectorAll<HTMLElement>("body *"))) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.right > viewport + 1) {
              const id = el.id ? `#${el.id}` : "";
              const cls =
                typeof el.className === "string" && el.className
                  ? `.${el.className.trim().split(/\s+/).slice(0, 3).join(".")}`
                  : "";
              offenders.push(
                `${el.tagName.toLowerCase()}${id}${cls} right=${Math.round(r.right)}`,
              );
            }
            if (offenders.length >= 6) break;
          }
        }
        return { docWidth, viewport, offenders };
      });

      overflow.push({
        route: route.path,
        width: vp.width,
        documentWidth: measured.docWidth,
        overflowPx: Math.max(0, measured.docWidth - measured.viewport),
        widestOffenders: measured.offenders,
      });
    }
  }

  const bad = overflow.filter((o) => o.overflowPx > 0);
  // Recorded as evidence rather than asserted at baseline: Milestone 15 flips
  // this into a hard assertion once the layout defects are fixed.
  console.log(`OVERFLOW_CHECKS=${overflow.length} OVERFLOW_FAILURES=${bad.length}`);
  for (const b of bad.slice(0, 40)) {
    console.log(
      `  ${b.route} @${b.width} -> doc ${b.documentWidth} (+${b.overflowPx}px) ${b.widestOffenders[0] ?? ""}`,
    );
  }
  expect(overflow.length).toBeGreaterThan(0);
});

test("console errors on every route", async ({ page }) => {
  for (const route of ROUTES) {
    const errors: string[] = [];
    const onMsg = (m: { type: () => string; text: () => string }) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 300));
    };
    page.on("console", onMsg);
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 300)}`));
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(route.path, { waitUntil: "networkidle" }).catch(() => {});
    await page.waitForTimeout(400);
    page.off("console", onMsg);
    consoleRows.push({ route: route.path, errors });
  }
  const withErrors = consoleRows.filter((c) => c.errors.length);
  console.log(`ROUTES=${consoleRows.length} ROUTES_WITH_CONSOLE_ERRORS=${withErrors.length}`);
  for (const r of withErrors) console.log(`  ${r.route}: ${r.errors[0]}`);
  expect(consoleRows.length).toBe(ROUTES.length);
});

test("baseline screenshots, mobile and desktop", async ({ page }) => {
  for (const route of KEY_ROUTES) {
    for (const vp of [
      { name: "mobile-390", width: 390, height: 844 },
      { name: "desktop-1440", width: 1440, height: 900 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(route.path, { waitUntil: "networkidle" }).catch(() => {});
      await page.waitForTimeout(600);
      await page.screenshot({
        path: `${SHOT_DIR}/${route.label}--${vp.name}.png`,
        fullPage: true,
        scale: "css",
      });
    }
  }
  console.log(`SCREENSHOTS=${KEY_ROUTES.length * 2} -> ${SHOT_DIR}`);
  expect(KEY_ROUTES.length).toBeGreaterThan(0);
});

test("axe accessibility scan on key pages", async ({ page }) => {
  for (const route of KEY_ROUTES) {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(route.path, { waitUntil: "networkidle" }).catch(() => {});
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    axeRows.push({
      route: route.path,
      violations: r.violations.map((v) => ({
        id: v.id,
        impact: v.impact ?? "unknown",
        nodes: v.nodes.length,
      })),
    });
  }
  const total = axeRows.reduce((n, r) => n + r.violations.length, 0);
  console.log(`AXE_PAGES=${axeRows.length} AXE_VIOLATION_TYPES=${total}`);
  for (const r of axeRows) {
    if (r.violations.length) {
      console.log(
        `  ${r.route}: ${r.violations.map((v) => `${v.id}(${v.impact},${v.nodes})`).join(", ")}`,
      );
    }
  }
  expect(axeRows.length).toBe(KEY_ROUTES.length);
});
