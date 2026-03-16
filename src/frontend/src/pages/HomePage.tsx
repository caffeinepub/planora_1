import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Package, Palette, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import { useAddToCart, useProducts } from "../hooks/useQueries";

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

const features = [
  {
    icon: Sparkles,
    title: "Premium Quality",
    description:
      "Every planner and journal is crafted with the finest materials — thick cream pages, lay-flat binding, and archival ink.",
  },
  {
    icon: Package,
    title: "Digital & Physical",
    description:
      "Choose from instantly downloadable digital planners or beautifully made physical journals delivered to your door.",
  },
  {
    icon: Palette,
    title: "Thoughtful Design",
    description:
      "Each layout is carefully designed by stationery lovers, balancing beauty and function for your daily rituals.",
  },
];

export function HomePage() {
  const { data: products, isLoading } = useProducts();
  const addToCart = useAddToCart();
  const featured = products?.slice(0, 3) ?? [];

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[560px] flex items-center">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/generated/planora-hero.dim_1200x600.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent" />
        <div className="relative container mx-auto px-4 py-24">
          <motion.div
            className="max-w-xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Badge className="mb-5 bg-accent/15 text-accent border-accent/30 font-medium tracking-wide uppercase text-xs">
              New arrivals for 2026
            </Badge>
            <h1 className="font-display text-5xl md:text-6xl font-bold leading-tight mb-5 text-foreground">
              Plan Your{" "}
              <em className="text-primary" style={{ fontStyle: "italic" }}>
                Story
              </em>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-md">
              Beautiful planners and journals crafted for every chapter of your
              life. Discover your perfect companion for goals, gratitude, and
              growth.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/shop">
                <Button
                  size="lg"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium px-8"
                  data-ocid="hero.primary_button"
                >
                  Shop Now <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/about">
                <Button
                  size="lg"
                  variant="outline"
                  className="font-medium px-8 border-foreground/20 hover:bg-muted"
                  data-ocid="hero.secondary_button"
                >
                  Learn More
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">
                Curated Picks
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold">
                Featured Products
              </h2>
            </div>
            <Link to="/shop">
              <Button
                variant="ghost"
                className="text-primary hover:text-primary/80"
                data-ocid="featured.link"
              >
                View all <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading
              ? [1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-2xl overflow-hidden"
                    data-ocid="featured.loading_state"
                  >
                    <Skeleton className="h-64 w-full" />
                    <div className="p-5 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </div>
                ))
              : featured.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="group rounded-2xl overflow-hidden bg-card border border-border shadow-warm hover:shadow-warm-lg transition-shadow"
                    data-ocid={`featured.item.${i + 1}`}
                  >
                    <div className="relative overflow-hidden h-60">
                      <img
                        src={getProductImage(product)}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <Badge className="absolute top-3 right-3 bg-background/90 text-foreground border-border text-xs">
                        {product.productType}
                      </Badge>
                    </div>
                    <div className="p-5">
                      <p className="text-xs text-accent font-medium uppercase tracking-wide mb-1">
                        {product.category}
                      </p>
                      <h3 className="font-display text-lg font-semibold mb-2 line-clamp-1">
                        {product.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-xl font-bold text-foreground">
                          ${(Number(product.priceCents) / 100).toFixed(2)}
                        </span>
                        <Button
                          size="sm"
                          className="bg-primary text-primary-foreground hover:bg-primary/90"
                          disabled={Number(product.inStock) === 0}
                          onClick={() => {
                            addToCart.mutate({
                              productId: product.id,
                              quantity: BigInt(1),
                            });
                            toast.success(`${product.name} added to cart!`);
                          }}
                          data-ocid={`featured.primary_button.${i + 1}`}
                        >
                          Add to Cart
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
          </div>
        </motion.div>
      </section>

      {/* Why Planora */}
      <section className="bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">
              Our Promise
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold">
              Why Planora?
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="bg-card rounded-2xl p-8 border border-border shadow-warm text-center"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-5">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-3">
                  {f.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {f.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
