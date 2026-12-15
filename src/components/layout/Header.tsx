import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  Heart,
  Menu,
  MoreHorizontal,
  PackageSearch,
  ShoppingCart,
  Star,
  User,
  X,
  Package,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { DEPARTMENTS } from "@/lib/departments";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { COMPANY } from "@/lib/company-profile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const BRAND_LINKS = [
  { slug: "pigeon", name: "Pigeon", navLabel: "Pigeon Cookware" },
  { slug: "yera", name: "Yera", navLabel: "Yera Glassware" },
  { slug: "dubblin", name: "Dubblin", navLabel: "Dubblin Flasks" },
];

export function Header() {
  const { user, isAdmin } = useAuth();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 shadow-[var(--shadow-header)]">
      {/* Top announcement bar — real distributor + contact facts, not marketing filler. */}
      <div className="hidden bg-brand-primary px-4 py-2 text-center text-xs text-white md:block">
        <span className="inline-flex items-center gap-1.5">
          <Star className="h-3 w-3 fill-current text-action-primary" aria-hidden="true" />
          Authorised Distributor for Pigeon, Dubblin &amp; Yera
        </span>
        <span className="mx-2 text-white/40">|</span>
        Pan-India Shipping &amp; Bulk Inquiry: {COMPANY.phoneDisplay}
        <span className="mx-2 text-white/40">|</span>
        Wholesale Pricing Available
      </div>

      <div className="border-b border-border-subtle bg-surface">
        <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-3 px-3 md:h-16 md:gap-6 md:px-4">
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-ink-primary hover:bg-canvas xl:hidden"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex min-h-11 shrink-0 items-center gap-2 leading-tight">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-action-primary/40 bg-action-primary/10 text-action-primary"
            >
              <Package className="h-4.5 w-4.5" />
            </span>
            <span className="flex flex-col justify-center">
              <span className="font-display text-base font-bold text-brand-primary sm:text-lg">
                Swati Enterprises
              </span>
              <span className="hidden text-[11px] uppercase tracking-wide text-ink-muted sm:block">
                Home &amp; Kitchen
              </span>
            </span>
          </Link>

          <nav
            aria-label="Categories and brands"
            className="hidden shrink-0 items-center gap-0.5 xl:flex"
          >
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-ink-primary hover:bg-canvas focus:outline-none">
                Categories
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {DEPARTMENTS.map((d) => (
                  <DropdownMenuItem key={d.slug} asChild>
                    <Link to="/department/$slug" params={{ slug: d.slug }}>
                      {d.name}
                    </Link>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem asChild>
                  <Link to="/shop">All products</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {BRAND_LINKS.map((b) => (
              <Link
                key={b.slug}
                to="/brand/$slug"
                params={{ slug: b.slug }}
                className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-ink-primary hover:bg-canvas"
              >
                {b.navLabel}
              </Link>
            ))}
            <Link
              to="/about"
              className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-ink-primary hover:bg-canvas"
            >
              About Us
            </Link>
          </nav>

          <HeaderSearch className="hidden min-w-[140px] flex-1 md:block" />

          <nav
            aria-label="Shop and account"
            className="ml-auto flex shrink-0 items-center gap-1 md:gap-2"
          >
            <Link
              to="/bulk-orders"
              aria-label="Bulk quote"
              className="hidden items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-ink-primary hover:bg-canvas lg:flex"
            >
              <Package className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline">Bulk Quote</span>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="More links"
                className="hidden items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-ink-primary hover:bg-canvas focus:outline-none xl:flex"
              >
                <MoreHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden 2xl:inline">More</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link to="/account/orders" className="flex items-center gap-2">
                    <PackageSearch className="h-4 w-4" aria-hidden="true" />
                    Track Order
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/contact">Contact</Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin">Admin</Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <Link
              to="/account/wishlist"
              className="hidden h-11 w-11 place-items-center rounded-lg text-ink-primary hover:bg-canvas sm:grid"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
            </Link>
            <Link
              to={user ? "/account" : "/auth"}
              className="hidden h-11 w-11 place-items-center rounded-lg text-ink-primary hover:bg-canvas sm:grid"
              aria-label="Account"
            >
              <User className="h-5 w-5" />
            </Link>
            <Link
              to="/cart"
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-lg text-ink-primary hover:bg-canvas"
              aria-label="Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && (
                <span className="price-num absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-action-primary px-1 text-[10px] font-bold text-white">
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
      </div>

      {menuOpen && (
        <div className="space-y-3 border-t border-border-subtle bg-surface px-4 py-4 text-ink-primary xl:hidden">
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
            <Link to="/account/orders" onClick={() => setMenuOpen(false)}>
              Track Order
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
