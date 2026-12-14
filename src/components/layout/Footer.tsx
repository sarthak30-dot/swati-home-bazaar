import { Link } from "@tanstack/react-router";
import { ShieldCheck, Truck, BadgeIndianRupee, Store } from "lucide-react";
import { COMPANY } from "@/lib/company-profile";

const TRUST_POINTS = [
  { icon: Store, text: "Authorised Pigeon, Dubblin & Yera retailer" },
  { icon: Truck, text: "Free Delhi delivery above Rs. 999" },
  { icon: ShieldCheck, text: "Full manufacturer warranty support" },
  { icon: BadgeIndianRupee, text: "Bulk orders shipped pan-India" },
];

// Sourced from process.env.NEXT_PUBLIC_STORE_PHONE — statically inlined at
// build time by vite.config.ts's `define` (see there for why: this app has
// no real `process` global in the browser, so the literal expression below
// is substituted for its value before the bundle ships, the same mechanism
// Next.js uses for NEXT_PUBLIC_* vars). Falls back to the company's real
// published number (COMPANY.phoneE164) if the env var is ever unset, rather
// than rendering no phone line at all.
const STORE_PHONE = process.env.NEXT_PUBLIC_STORE_PHONE || COMPANY.phoneE164;

function formatPhone(e164: string): string {
  // "+919810035356" -> "+91 98100 35356" (standard Indian mobile grouping);
  // falls back to the raw value for any number that isn't a 10-digit +91 number.
  const match = /^\+91(\d{5})(\d{5})$/.exec(e164);
  return match ? `+91 ${match[1]} ${match[2]}` : e164;
}

export function Footer() {
  return (
    <footer className="mt-3 bg-[#172337] text-[#E0E0E0]">
      <div className="mx-auto max-w-7xl grid grid-cols-2 gap-4 border-b border-white/10 px-4 py-5 sm:grid-cols-4">
        {TRUST_POINTS.map((p) => (
          <div key={p.text} className="flex items-center gap-2">
            <p.icon className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
            <span className="text-xs text-white/80">{p.text}</span>
          </div>
        ))}
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <span className="font-display text-sm font-bold text-white">Swati Enterprises</span>
          <p className="mt-3 text-sm text-white/70">
            Distributors of kitchen and household appliances — Pigeon, Dubblin and Yera Glassware —
            from our Gazipur, East Delhi headquarters.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Shop</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li>
              <Link to="/shop" className="hover:text-white">
                All products
              </Link>
            </li>
            <li>
              <Link to="/brand/$slug" params={{ slug: "pigeon" }} className="hover:text-white">
                Pigeon
              </Link>
            </li>
            <li>
              <Link to="/brand/$slug" params={{ slug: "dubblin" }} className="hover:text-white">
                Dubblin
              </Link>
            </li>
            <li>
              <Link to="/brand/$slug" params={{ slug: "yera" }} className="hover:text-white">
                Yera Glassware
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Help</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li>
              <Link to="/bulk-orders" className="hover:text-white">
                Bulk order enquiry
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white">
                Contact us
              </Link>
            </li>
            <li>
              <Link to="/shipping-policy" className="hover:text-white">
                Shipping policy
              </Link>
            </li>
            <li>
              <Link to="/returns-policy" className="hover:text-white">
                Returns &amp; refunds
              </Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-white">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-white">
                Terms of service
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Visit us</h2>
          <address className="mt-3 space-y-1 text-sm not-italic text-white/70">
            <p>Swati Enterprises</p>
            <p>
              {COMPANY.hqLine} {COMPANY.pincode}
            </p>
            {STORE_PHONE && (
              <p>
                <a href={`tel:${STORE_PHONE}`} className="hover:text-white">
                  {formatPhone(STORE_PHONE)}
                </a>
              </p>
            )}
            <p>
              <a href={`mailto:${COMPANY.email}`} className="hover:text-white">
                {COMPANY.email}
              </a>
            </p>
            <p className="pt-2 text-xs">Mon&ndash;Sat, 10:00 AM &ndash; 8:00 PM</p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        &copy; {new Date().getFullYear()} Swati Enterprises. All rights reserved.
      </div>
    </footer>
  );
}
