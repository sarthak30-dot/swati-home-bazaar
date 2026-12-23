# Changelog

Changes made during the Milestone 1–18 programme. Newest first. Existing
project history lives in git; this file records programme work only.

Format: each entry names the milestone, what changed, why, and the evidence.

---

## Milestone 1 — Project understanding and progress tracking

**Date:** 2026-12-23 · **Baseline:** `f225f9b`

### Added

- `PROJECT_CONTEXT.md` — business facts, stack, repository map, data layer,
  run commands, tooling states, safety limits, testing approach, evidence
  locations.
- `MILESTONES.md` — tracker for all 18 milestones plus Milestone 0 tooling,
  with checks, affected files, dependencies and a resume point.
- `ISSUES.md` — 7 issues opened from code and database tracing, plus the
  brief's unverified claims carried into Milestone 2.
- `CHANGELOG.md` — this file.
- `Swati-Milestones-01-18.md` — the programme brief, saved to the repository
  root as it instructs.

### Verified, no change made

- **Wholesale-only handling of La Opala and Cello.** Confirmed against the live
  catalogue: neither brand has any row in `products`. Both exist only as
  `BULK_ONLY_BRANDS` in `src/lib/company-profile.ts`, surfaced on
  `/bulk-orders` and `/about`. The brief's description is accurate.
- **Retail brand counts.** Pigeon 444 active products / 565 variants,
  Yera 57 / 250, Dubblin 54 / 105.
- **No fabricated ratings in the database.** `reviews` is empty, so every
  `rating` is `NULL`. Recorded as SWE-005 pending a UI check.

### No storefront code changed

Milestone 1 is a reading and recording step. No component, route, style or
database row was modified.

---

## Pre-programme

### Dev tooling (commit `f225f9b`)

Added `@playwright/test` 1.63.0 (pinned to the pre-installed Chromium),
`@axe-core/playwright` 4.14.1 and `lighthouse` 13.9.1 as devDependencies, and
regenerated `bun.lock` to stay in sync with `package-lock.json`. Verified with
`npm test` (58 pass) and `npm run build`.
