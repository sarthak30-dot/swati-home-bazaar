import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Mail, Phone } from "lucide-react";
import {
  BULK_ONLY_BRANDS,
  CLIENTS,
  COMPANY,
  FOUNDER,
  RETAIL_BRANDS,
  ROLE_POINTS,
  STATS,
  VISION_STEPS,
} from "@/lib/company-profile";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Swati Enterprises — Gazipur, East Delhi distributor" },
      {
        name: "description",
        content:
          "Swati Enterprises distributes Pigeon, Dubblin and bulk-only brands La Opala and Cello World from Gazipur, East Delhi. Founded by Mr. Neeraj Kumar Jain, 40+ years in kitchenware distribution.",
      },
      { property: "og:title", content: "About Swati Enterprises" },
      {
        property: "og:description",
        content: "40+ years distributing kitchen & household appliances from East Delhi.",
      },
    ],
  }),
  component: About,
});

const STAT_TILES = [
  { label: "Years in business", value: STATS.yearsInBusiness },
  { label: "Brands distributed", value: STATS.brandsDistributed },
  { label: "Headquarters", value: STATS.hq },
];

function About() {
  return (
    <div className="bg-canvas">
      {/* 1. Hero + stats */}
      <section className="bg-brand-primary text-white">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/70">About Us</p>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight sm:text-4xl">
            {COMPANY.tagline}
          </h1>
          <p className="price-num mt-3 max-w-xl text-sm text-white/85 sm:text-base">
            {STATS.yearsInBusiness} years of trust, consistency and genuine brands — distributed
            from our headquarters in {COMPANY.hqLine}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="rounded-button bg-white px-5 py-2.5 text-sm font-bold text-brand-primary hover:bg-white/90"
            >
              Shop all products
            </Link>
            <Link
              to="/bulk-orders"
              className="rounded-button border border-white/40 px-5 py-2.5 text-sm font-bold hover:bg-white/10"
            >
              Enquire about bulk orders
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:py-10">
        <div className="-mt-16 grid grid-cols-1 gap-3 sm:-mt-20 sm:grid-cols-3">
          {STAT_TILES.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-border-subtle bg-white p-4 text-center shadow-sm"
            >
              <p className="price-num font-display text-xl font-bold text-ink-primary sm:text-2xl">
                {s.value}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">{s.label}</p>
            </div>
          ))}
        </div>

        {/* 2. About + Founder */}
        <section className="mt-10 rounded-xl border border-border-subtle bg-white p-5 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Who we are
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-ink-primary sm:text-2xl">
                A trusted link between brands and retailers
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Swati Enterprises is a highly reputed distribution company operating in the
                kitchenware and household appliances industry in East Delhi. Over the years, the
                company has built a strong presence in the market through trust, consistency, and an
                unyielding focus on delivering high-quality products from well-established brands.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                The company operates from its headquarters in {COMPANY.hqLine}, where all
                procurement, logistics, inventory management and sales operations are efficiently
                coordinated.
              </p>
            </div>

            <div className="flex gap-5 rounded-xl border border-border-subtle bg-canvas p-5">
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-primary font-display text-xl font-bold text-white"
              >
                NJ
              </div>
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-ink-primary">{FOUNDER.name}</p>
                <p className="text-xs text-ink-secondary">
                  {FOUNDER.role} &middot; {FOUNDER.qualification} &middot; {FOUNDER.experienceYears}
                  + years' experience
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{FOUNDER.bio}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{FOUNDER.journey}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Brands, 2x2 */}
        <section className="mt-6">
          <h2 className="font-display text-xl font-bold text-ink-primary sm:text-2xl">
            Our brand portfolio
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {RETAIL_BRANDS.map((brand) => (
              <div key={brand.slug} className="rounded-xl border border-border-subtle bg-white p-5">
                <h3 className="font-display text-lg font-bold text-ink-primary">{brand.name}</h3>
                <p className="text-xs text-ink-secondary">
                  {brand.company} &middot; Est. {brand.founded}
                  {brand.countries ? ` · ${brand.countries}+ countries` : ""}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {brand.description}
                </p>
                {brand.motto && (
                  <p className="mt-2 text-xs italic text-ink-muted">&ldquo;{brand.motto}&rdquo;</p>
                )}
                <Link
                  to="/shop"
                  search={{ brand: brand.name }}
                  className="mt-4 inline-block text-sm font-semibold text-brand-primary hover:underline"
                >
                  Browse &rarr;
                </Link>
              </div>
            ))}
            {BULK_ONLY_BRANDS.map((brand) => (
              <div key={brand.slug} className="rounded-xl border border-border-subtle bg-white p-5">
                <span className="inline-block rounded-button bg-status-warning/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-status-warning">
                  Bulk order only
                </span>
                <h3 className="mt-1.5 font-display text-lg font-bold text-ink-primary">
                  {brand.name}
                </h3>
                <p className="text-xs text-ink-secondary">
                  Est. {brand.founded}
                  {brand.hqLine ? ` · ${brand.hqLine}` : ""}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {brand.description}
                </p>
                <Link
                  to="/bulk-orders"
                  search={{ brand: brand.name }}
                  className="mt-4 inline-block text-sm font-semibold text-brand-primary hover:underline"
                >
                  Request a bulk quote &rarr;
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Role + Clients + Vision */}
        <section className="mt-6 rounded-xl border border-border-subtle bg-white p-5 md:p-8">
          <h2 className="font-display text-xl font-bold text-ink-primary sm:text-2xl">
            Our role as a distributor
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ROLE_POINTS.map((p) => (
              <div key={p.title} className="rounded-xl border border-border-subtle p-4">
                <p className="text-sm font-bold text-ink-primary">{p.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{p.text}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-8 font-display text-xl font-bold text-ink-primary sm:text-2xl">
            Our clientele
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
            Swati Enterprises has built a strong and loyal client base over the years, serving a
            diverse range of retailers across East Delhi.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CLIENTS.map((c) => (
              <span
                key={c}
                className="rounded-button border border-border-subtle bg-canvas px-3 py-1.5 text-sm font-medium text-ink-primary"
              >
                {c}
              </span>
            ))}
          </div>

          <h2 className="mt-8 font-display text-xl font-bold text-ink-primary sm:text-2xl">
            Future vision
          </h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VISION_STEPS.map((step, i) => (
              <li key={step.title} className="rounded-xl border border-border-subtle p-4">
                <span className="price-num font-display text-2xl font-bold text-brand-primary/30">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-1 text-sm font-bold text-ink-primary">{step.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* 5. CTA band */}
      <section className="bg-[#172337] text-white">
        <div className="mx-auto max-w-[1280px] px-4 py-10 text-center sm:py-12">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Partner with Swati Enterprises
          </h2>
          <p className="mt-2 text-sm text-white/75 sm:text-base">
            For partnership inquiries or more information, reach out to us directly.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`tel:${COMPANY.phoneE164}`}
              className="flex items-center gap-2 rounded-button bg-white px-5 py-2.5 text-sm font-bold text-[#172337] hover:bg-white/90"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {COMPANY.phoneDisplay}
            </a>
            <a
              href={`mailto:${COMPANY.email}`}
              className="flex items-center gap-2 rounded-button border border-white/30 px-5 py-2.5 text-sm font-bold hover:bg-white/10"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {COMPANY.email}
            </a>
            <a
              href="/docs/swati-enterprises-business-profile.pdf"
              download
              className="flex items-center gap-2 rounded-button border border-white/30 px-5 py-2.5 text-sm font-bold hover:bg-white/10"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download company profile
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
