// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

// loadEnv's `mode` argument only selects which *additional* `.env.<mode>`
// file to layer on top of the base `.env` — this project has none, so any
// mode string here still picks up the committed `.env`/`.env.example` pair.
const env = loadEnv(process.env["NODE_ENV"] ?? "development", process.cwd(), "");

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    define: {
      // Statically replaced at build time, so the browser bundle never
      // contains a real `process` global: Footer.tsx's literal
      // `process.env.NEXT_PUBLIC_STORE_PHONE` reference is substituted with
      // this JSON-stringified value before it ships, same mechanism as
      // Next.js's own build-time NEXT_PUBLIC_* inlining.
      "process.env.NEXT_PUBLIC_STORE_PHONE": JSON.stringify(env["NEXT_PUBLIC_STORE_PHONE"] ?? ""),
    },
  },
});
