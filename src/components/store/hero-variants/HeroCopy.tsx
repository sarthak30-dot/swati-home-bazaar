import { Link } from "@tanstack/react-router";
import { Star, CheckCircle2 } from "lucide-react";

const TRUST_ITEMS = [
  "100% Genuine Products",
  "Authorised Distributor Pricing",
  "Pan-India Bulk Shipping",
];

/** The copy block every hero option shares (badge, headline, subcopy, CTAs,
 *  trust list) so the four options compare layout/motion for the media
 *  side, not different marketing copy. Identical to the live hero's text. */
export function HeroCopy({
  totalGroups,
  totalSkus,
  align = "left",
}: {
  totalGroups: number;
  totalSkus: number;
  align?: "left" | "center";
}) {
  const alignClass = align === "center" ? "mx-auto items-center text-center" : "";

  return (
    <div className={`flex flex-col ${alignClass}`}>
      <span
        className="animate-rise inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-body"
        style={{ animationDelay: "0.05s" }}
      >
        <Star className="h-3.5 w-3.5 fill-action-primary text-action-primary" aria-hidden="true" />
        Authorised Pan-India Distributor
      </span>

      <h1
        className="animate-rise mt-5 font-display text-4xl font-bold leading-[1.1] text-brand-primary sm:text-5xl lg:text-6xl"
        style={{ animationDelay: "0.15s" }}
      >
        Genuine Pigeon,{" "}
        <span className="relative inline-block">
          Dubblin
          <svg
            aria-hidden="true"
            viewBox="0 0 120 14"
            className="absolute -bottom-1.5 left-0 h-3 w-full text-action-primary"
            preserveAspectRatio="none"
          >
            <path
              d="M2 11C20 2 100 2 118 11"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </span>{" "}
        &amp; Yera
      </h1>

      <p
        className="animate-rise mt-5 max-w-xl text-base text-ink-body sm:text-lg"
        style={{ animationDelay: "0.25s" }}
      >
        {totalSkus > 0 ? `${totalSkus.toLocaleString("en-IN")}+` : "900+"} genuine SKUs across{" "}
        {totalGroups > 0 ? totalGroups.toLocaleString("en-IN") : "our"} product lines — retail
        delivery across Delhi, wholesale &amp; bulk orders shipped pan-India.
      </p>

      <div className="animate-rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: "0.35s" }}>
        <Link
          to="/shop"
          className="rounded-button bg-action-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-action-primary/25 transition hover:-translate-y-0.5 hover:bg-action-primary-hover"
        >
          Shop all products →
        </Link>
        <Link
          to="/bulk-orders"
          className="rounded-button border border-brand-primary px-6 py-3 text-sm font-semibold text-brand-primary transition hover:-translate-y-0.5 hover:bg-brand-primary-tint"
        >
          Bulk Quote
        </Link>
      </div>

      <ul
        className={`animate-rise mt-8 space-y-2 ${align === "center" ? "flex flex-wrap justify-center gap-x-6 gap-y-2 space-y-0" : ""}`}
        style={{ animationDelay: "0.45s" }}
      >
        {TRUST_ITEMS.map((item) => (
          <li key={item} className="flex items-center gap-2 text-sm text-ink-body">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-brand-emerald-accent"
              aria-hidden="true"
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
