import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, Menu, ShoppingCart, User, X, Package } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { DEPARTMENTS } from "@/lib/departments";
import { HeaderSearch } from "@/components/layout/HeaderSearch";

const BRAND_LINKS = [
  { slug: "pigeon", name: "Pigeon" },
  { slug: "dubblin", name: "Dubblin" },
  { slug: "yera", name: "Yera" },
];

export function Header() {
  const { user, isAdmin } = useAuth();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-brand-primary text-white shadow-[var(--shadow-header)]">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-3 md:h-16 md:gap-6 md:px-4">
        <button
          type="button"
          aria-label="Menu"
          aria-expanded={menuOpen}
          className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-white/10 lg:hidden"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link to="/" className="flex min-h-11 shrink-0 flex-col justify-center leading-tight">
          <span className="font-display text-base font-bold sm:text-lg">Swati Enterprises</span>
          <span className="hidden text-[11px] text-white/80 sm:block">
            Gazipur, East Delhi &middot; Home &amp; Kitchen
          </span>
        </Link>

        <HeaderSearch className="hidden min-w-0 flex-1 md:block" />

        <nav
          aria-label="Shop and account"
          className="ml-auto flex shrink-0 items-center gap-1 md:gap-3"
        >
          <Link
            to="/shop"
            className="hidden whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/10 lg:block"
          >
            Shop all
          </Link>
          <Link
            to="/bulk-orders"
            className="hidden items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/10 lg:flex"
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            Bulk orders
          </Link>
          <Link
            to="/about"
            className="hidden whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/10 lg:block"
          >
            About Us
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold text-white/90 hover:bg-white/10 lg:block"
            >
              Admin
            </Link>
          )}
          <Link
            to="/account/wishlist"
            className="hidden h-11 w-11 place-items-center rounded-lg hover:bg-white/10 sm:grid"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
          </Link>
          <Link
            to={user ? "/account" : "/auth"}
            className="hidden h-11 w-11 place-items-center rounded-lg hover:bg-white/10 sm:grid"
            aria-label="Account"
          >
            <User className="h-5 w-5" />
          </Link>
          <Link
            to="/cart"
            className="relative grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-white/10"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="price-num absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-cta-cart px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>

      {/* Mobile: search gets its own full-width row rather than competing with
          the wordmark and icons for space on a narrow screen. */}
      <div className="px-3 pb-2 md:hidden">
        <HeaderSearch className="w-full" />
      </div>

      {menuOpen && (
        <div className="space-y-3 border-t border-white/15 bg-surface px-4 py-4 text-ink-primary lg:hidden">
          <div className="grid gap-2 text-sm font-medium">
            <p className="pt-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Shop by category
            </p>
            {DEPARTMENTS.map((d) => (
              <Link
                key={d.slug}
                to="/department/$slug"
                params={{ slug: d.slug }}
                onClick={() => setMenuOpen(false)}
              >
                {d.name}
              </Link>
            ))}
            <Link to="/shop" onClick={() => setMenuOpen(false)}>
              All products
            </Link>

            <p className="pt-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Brands
            </p>
            {BRAND_LINKS.map((b) => (
              <Link
                key={b.slug}
                to="/brand/$slug"
                params={{ slug: b.slug }}
                onClick={() => setMenuOpen(false)}
              >
                {b.name}
              </Link>
            ))}

            <p className="pt-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              More
            </p>
            <Link
              to="/bulk-orders"
              onClick={() => setMenuOpen(false)}
              className="font-semibold text-brand-primary"
            >
              Bulk orders (pan-India)
            </Link>
            <Link to="/account/wishlist" onClick={() => setMenuOpen(false)}>
              Wishlist
            </Link>
            <Link to={user ? "/account" : "/auth"} onClick={() => setMenuOpen(false)}>
              {user ? "Account" : "Sign in"}
            </Link>
            <Link to="/about" onClick={() => setMenuOpen(false)}>
              About Us
            </Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)}>
              Contact
            </Link>
            {isAdmin && (
              <Link to="/admin" onClick={() => setMenuOpen(false)} className="text-brand-primary">
                Admin
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
