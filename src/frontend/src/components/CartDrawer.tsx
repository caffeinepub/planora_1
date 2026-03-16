import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { ShoppingItem } from "../backend.d";
import { useCart } from "../context/CartContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddToCart,
  useCart as useCartQuery,
  useCreateCheckoutSession,
  useIsStripeConfigured,
  useProducts,
  useRemoveFromCart,
} from "../hooks/useQueries";

export function CartDrawer() {
  const { isCartOpen, closeCart } = useCart();
  const { data: cartItems, isLoading: cartLoading } = useCartQuery();
  const { data: products } = useProducts();
  const addToCart = useAddToCart();
  const removeFromCart = useRemoveFromCart();
  const { data: stripeConfigured } = useIsStripeConfigured();
  const createCheckout = useCreateCheckoutSession();
  const { identity, login } = useInternetIdentity();

  if (!isCartOpen) return null;

  const getProduct = (productId: string) =>
    products?.find((p) => p.id === productId);

  const subtotal =
    cartItems?.reduce((sum, item) => {
      const product = getProduct(item.productId);
      return (
        sum + (product ? Number(product.priceCents) * Number(item.quantity) : 0)
      );
    }, 0) ?? 0;

  const handleCheckout = async () => {
    if (!identity) {
      toast.error("Please log in to checkout");
      login();
      return;
    }
    if (!stripeConfigured) {
      toast.info("Checkout coming soon");
      return;
    }
    if (!cartItems || cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    const items: ShoppingItem[] = cartItems
      .map((item) => {
        const product = getProduct(item.productId);
        if (!product) return null;
        return {
          productName: product.name,
          currency: "usd",
          quantity: item.quantity,
          priceInCents: product.priceCents,
          productDescription: product.description,
        } as ShoppingItem;
      })
      .filter(Boolean) as ShoppingItem[];

    try {
      const url = await createCheckout.mutateAsync({
        items,
        successUrl: `${window.location.origin}/shop?success=true`,
        cancelUrl: `${window.location.origin}/shop?cancelled=true`,
      });
      window.location.href = url;
    } catch {
      toast.error("Failed to create checkout session. Please try again.");
    }
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm"
        onClick={closeCart}
        onKeyDown={(e) => e.key === "Escape" && closeCart()}
        role="button"
        tabIndex={-1}
        aria-label="Close cart"
      />
      {/* Drawer */}
      <aside
        className="fixed right-0 top-0 z-50 h-full w-full max-w-sm bg-card shadow-warm-lg flex flex-col animate-slide-in-right"
        data-ocid="cart.panel"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="font-display text-xl font-semibold">Your Cart</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={closeCart}
            className="h-8 w-8"
            data-ocid="cart.close_button"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Items */}
        <ScrollArea className="flex-1 px-6">
          {cartLoading ? (
            <div className="py-6 space-y-4" data-ocid="cart.loading_state">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-16 w-16 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : !cartItems || cartItems.length === 0 ? (
            <div
              className="py-16 flex flex-col items-center text-center gap-4"
              data-ocid="cart.empty_state"
            >
              <ShoppingBag className="h-12 w-12 text-muted-foreground opacity-40" />
              <p className="font-display text-lg text-muted-foreground">
                Your cart is empty
              </p>
              <p className="text-sm text-muted-foreground">
                Add some beautiful planners to get started
              </p>
            </div>
          ) : (
            <ul className="py-4 space-y-4">
              {cartItems.map((item, i) => {
                const product = getProduct(item.productId);
                if (!product) return null;
                return (
                  <li
                    key={item.productId}
                    className="flex gap-3"
                    data-ocid={`cart.item.${i + 1}`}
                  >
                    <img
                      src={
                        product.imageUrl ||
                        "/assets/generated/planora-hero.dim_1200x600.jpg"
                      }
                      alt={product.name}
                      className="h-16 w-16 rounded-lg object-cover border border-border flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {product.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        ${(Number(product.priceCents) / 100).toFixed(2)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => {
                            if (Number(item.quantity) <= 1) {
                              removeFromCart.mutate(item.productId);
                            } else {
                              addToCart.mutate({
                                productId: item.productId,
                                quantity: BigInt(Number(item.quantity) - 1),
                              });
                            }
                          }}
                          data-ocid={`cart.secondary_button.${i + 1}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="text-sm w-5 text-center">
                          {Number(item.quantity)}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() =>
                            addToCart.mutate({
                              productId: item.productId,
                              quantity: BigInt(Number(item.quantity) + 1),
                            })
                          }
                          data-ocid={`cart.secondary_button.${i + 1}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 ml-auto text-muted-foreground hover:text-destructive"
                          onClick={() => removeFromCart.mutate(item.productId)}
                          data-ocid={`cart.delete_button.${i + 1}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </ScrollArea>

        {/* Footer */}
        {cartItems && cartItems.length > 0 && (
          <div className="px-6 py-5 border-t border-border space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Subtotal</span>
              <span className="font-display text-xl font-semibold">
                ${(subtotal / 100).toFixed(2)}
              </span>
            </div>
            <Separator />
            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
              onClick={handleCheckout}
              disabled={createCheckout.isPending}
              data-ocid="cart.primary_button"
            >
              {createCheckout.isPending ? "Processing..." : "Checkout"}
            </Button>
          </div>
        )}
      </aside>
    </>
  );
}
