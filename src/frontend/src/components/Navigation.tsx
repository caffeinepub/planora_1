import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCart as useCartQuery } from "../hooks/useQueries";

export function Navigation() {
  const routerState = useRouterState();
  const location = routerState.location.pathname;
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: cartItems } = useCartQuery();
  const { openCart } = useCart();
  const { login, clear, identity, loginStatus } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const cartCount =
    cartItems?.reduce((sum, item) => sum + Number(item.quantity), 0) ?? 0;

  const links = [
    { href: "/" as const, label: "Home" },
    { href: "/shop" as const, label: "Shop" },
    { href: "/about" as const, label: "About" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" data-ocid="nav.link">
          <div className="flex items-center gap-2 group cursor-pointer">
            <img
              src="/assets/uploads/IMG_20260312_223931_837-1.webp"
              alt="Planora"
              className="h-10 w-auto object-contain"
            />
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <Link key={l.href} to={l.href} data-ocid="nav.link">
              <span
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location === l.href ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {l.label}
              </span>
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <Link to="/orders">
                <Button
                  variant="ghost"
                  size="sm"
                  data-ocid="nav.link"
                  className="hidden md:inline-flex text-sm"
                >
                  My Orders
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clear()}
                data-ocid="nav.button"
                className="hidden md:inline-flex text-sm"
              >
                Log out
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => login()}
              disabled={loginStatus === "logging-in"}
              data-ocid="nav.button"
              className="hidden md:inline-flex text-sm"
            >
              {loginStatus === "logging-in" ? "Logging in..." : "Log in"}
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            className="relative h-9 w-9 rounded-full border-border"
            onClick={openCart}
            data-ocid="nav.button"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <Badge className="absolute -top-1.5 -right-1.5 h-5 w-5 p-0 flex items-center justify-center text-[10px] font-semibold bg-accent text-accent-foreground border-0">
                {cartCount}
              </Badge>
            )}
          </Button>
          {/* Mobile hamburger */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-9 w-9"
            onClick={() => setMobileOpen((p) => !p)}
            data-ocid="nav.toggle"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 flex flex-col gap-3">
          {links.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              onClick={() => setMobileOpen(false)}
              data-ocid="nav.link"
            >
              <span
                className={`block py-1 text-sm font-medium ${
                  location === l.href ? "text-primary" : "text-foreground"
                }`}
              >
                {l.label}
              </span>
            </Link>
          ))}
          {isLoggedIn ? (
            <>
              <Link to="/orders" onClick={() => setMobileOpen(false)}>
                <span className="block py-1 text-sm font-medium text-foreground">
                  My Orders
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  clear();
                  setMobileOpen(false);
                }}
                className="text-left py-1 text-sm font-medium text-muted-foreground"
              >
                Log out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                login();
                setMobileOpen(false);
              }}
              className="text-left py-1 text-sm font-medium text-primary"
            >
              Log in
            </button>
          )}
        </div>
      )}
    </header>
  );
}
