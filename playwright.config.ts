import { defineConfig, devices } from "@playwright/test";

/**
 * Browser-test configuration for the storefront.
 *
 * The dev server must already be running — in this project it has to be bound
 * to IPv4 explicitly, because the container cannot listen on `::`:
 *
 *   npx vite dev --host 127.0.0.1 --port 8080 --strictPort
 *
 * Override the target with BASE_URL to audit a deployed build instead.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "./test-results",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: process.env["BASE_URL"] ?? "http://127.0.0.1:8080",
    trace: "off",
    screenshot: "off",
    video: "off",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
