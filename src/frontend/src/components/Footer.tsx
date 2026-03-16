export function Footer() {
  const year = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer className="border-t border-border bg-muted/40 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <img
                src="/assets/uploads/IMG_20260312_223931_837-1.webp"
                alt="Planora"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Beautiful planners and journals crafted to inspire your every
              chapter.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4 uppercase tracking-wider text-muted-foreground">
              Shop
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="/shop"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  All Products
                </a>
              </li>
              <li>
                <a
                  href="/shop?type=digital"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  Digital Planners
                </a>
              </li>
              <li>
                <a
                  href="/shop?type=physical"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  Physical Journals
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4 uppercase tracking-wider text-muted-foreground">
              Company
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="/about"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/orders"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  My Orders
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            © {year} Planora. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Built with ❤️ using{" "}
            <a
              href={utmLink}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
