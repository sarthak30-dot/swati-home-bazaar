import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { BULK_ONLY_BRANDS, COMPANY, FOUNDER, STATS } from "@/lib/company-profile";

/** Compact "About" + bulk-only strip shown on the homepage, above the Footer.
 *  Mirrors the fuller /about page but kept to a glance's worth of content —
 *  the full founder bio, financials and vision live on /about itself. */
export function HomeAboutSection() {
  return (
    <section className="rounded-[4px] border border-border-subtle bg-white p-5 md:p-8">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            About Swati Enterprises
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-ink-primary sm:text-2xl">
            {STATS.yearsInBusiness} years distributing kitchen &amp; household appliances
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Founded and managed by <strong className="text-ink-primary">{FOUNDER.name}</strong>,
            Swati Enterprises operates from its headquarters in {COMPANY.hqLine}, bridging leading
            kitchenware and appliance brands with retailers across the region.
          </p>
          <Link
            to="/about"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-primary hover:underline"
          >
            Read our full story <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Bulk order only
          </p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {BULK_ONLY_BRANDS.map((brand) => (
              <Link
                key={brand.slug}
                to="/bulk-orders"
                search={{ brand: brand.name }}
                className="rounded-[4px] border border-border-subtle bg-canvas p-3 hover:border-brand-primary"
              >
                <span className="inline-block rounded-[2px] bg-status-warning/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-status-warning">
                  Bulk order only
                </span>
                <p className="mt-1.5 text-sm font-bold text-ink-primary">{brand.name}</p>
                <p className="mt-0.5 text-xs text-ink-secondary">Est. {brand.founded}</p>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            Pigeon, Dubblin and Yera also take bulk orders —{" "}
            <Link to="/bulk-orders" className="font-semibold text-brand-primary hover:underline">
              send us your requirement
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
