/// <reference types="vite/client" />

// `process.env.NEXT_PUBLIC_STORE_PHONE` is statically replaced by vite.config.ts's
// `define` at build time, never read from a real Node `process` in the browser
// (see there) — this just adds the one extra var to the ambient ProcessEnv
// (from @types/node) that the rest of the app's existing process.env[...]
// usages already rely on, instead of redeclaring `process` itself.
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_STORE_PHONE?: string;
    }
  }
}

export {};
