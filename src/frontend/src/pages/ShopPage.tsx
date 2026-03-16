import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import {
  useAddToCart,
  useProducts,
  useSeedProducts,
} from "../hooks/useQueries";

function getProductImage(product: Product) {
  const n = product.name.toLowerCase();
  if (n.includes("digital"))
    return "/assets/generated/product-digital-planner.dim_600x600.jpg";
  if (n.includes("journal"))
    return "/assets/generated/product-physical-journal.dim_600x600.jpg";
  if (n.includes("weekly") || n.includes("planner"))
    return "/assets/generated/product-weekly-planner.dim_600x600.jpg";
  return product.imageUrl || "/assets/generated/planora-hero.dim_1200x600.jpg";
}

type FilterTab = "all" | "digital" | "physical";

export function ShopPage() {
  const { data: products, isLoading } = useProducts();
  const seedProducts = useSeedProducts();
  const addToCart = useAddToCart();
  const [filter, setFilter] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [seeded, setSeeded] = useState(false);

  // Handle URL params for success/cancel
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      toast.success("Order placed successfully! 🎉");
      window.history.replaceState({}, "", "/shop");
    } else if (params.get("cancelled") === "true") {
      toast.info("Checkout cancelled. Your cart is still saved.");
      window.history.replaceState({}, "", "/shop");
    }
  }, []);

  // Seed products if empty
  useEffect(() => {
    if (!seeded && products && products.length === 0) {
      setSeeded(true);
      seedProducts.mutate();
    }
  }, [products, seeded, seedProducts]);

  const filtered = (products ?? []).filter((p) => {
    const matchesFilter = filter === "all" || p.productType === filter;
    const matchesSearch =
      search === "" ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <main className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-10">
        <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">
          Our Collection
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
          Shop Planora
        </h1>
        <p className="text-muted-foreground max-w-lg">
          Explore our full collection of planners and journals — designed to
          bring intention to your everyday.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <Tabs
          value={filter}
          onValueChange={(v) => setFilter(v as FilterTab)}
          className="w-full sm:w-auto"
        >
          <TabsList className="bg-muted" data-ocid="shop.tab">
            <TabsTrigger value="all" data-ocid="shop.tab">
              All
            </TabsTrigger>
            <TabsTrigger value="digital" data-ocid="shop.tab">
              Digital
            </TabsTrigger>
            <TabsTrigger value="physical" data-ocid="shop.tab">
              Physical
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-ocid="shop.search_input"
          />
        </div>
      </div>

      {/* Grid */}
      {isLoading || seedProducts.isPending ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          data-ocid="shop.loading_state"
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-2xl overflow-hidden border border-border"
            >
              <Skeleton className="h-64 w-full" />
              <div className="p-5 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-9 w-full mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="py-24 flex flex-col items-center text-center gap-4"
          data-ocid="shop.empty_state"
        >
          <ShoppingBag className="h-16 w-16 text-muted-foreground opacity-30" />
          <h3 className="font-display text-2xl font-semibold text-muted-foreground">
            No products found
          </h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filters
          </p>
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((product, i) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25, delay: i * 0.05 }}
                className="group rounded-2xl overflow-hidden bg-card border border-border shadow-warm hover:shadow-warm-lg transition-shadow"
                data-ocid={`shop.item.${i + 1}`}
              >
                <div className="relative overflow-hidden h-64">
                  <img
                    src={getProductImage(product)}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <Badge className="bg-background/90 text-foreground border-border text-xs capitalize">
                      {product.category}
                    </Badge>
                  </div>
                  <Badge
                    className={`absolute top-3 right-3 text-xs capitalize ${
                      product.productType === "digital"
                        ? "bg-primary/90 text-primary-foreground border-0"
                        : "bg-accent/90 text-accent-foreground border-0"
                    }`}
                  >
                    {product.productType}
                  </Badge>
                  {Number(product.inStock) === 0 && (
                    <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                      <Badge
                        variant="secondary"
                        className="text-xs font-semibold"
                      >
                        Out of Stock
                      </Badge>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-semibold mb-1 line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xl font-bold">
                      ${(Number(product.priceCents) / 100).toFixed(2)}
                    </span>
                    <Button
                      size="sm"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      disabled={
                        Number(product.inStock) === 0 || addToCart.isPending
                      }
                      onClick={() => {
                        addToCart.mutate(
                          { productId: product.id, quantity: BigInt(1) },
                          {
                            onSuccess: () =>
                              toast.success(`${product.name} added to cart!`),
                            onError: () => toast.error("Failed to add to cart"),
                          },
                        );
                      }}
                      data-ocid={`shop.primary_button.${i + 1}`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5 mr-1.5" />
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}
    </main>
  );
}
