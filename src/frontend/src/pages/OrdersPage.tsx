import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { PackageSearch } from "lucide-react";
import { motion } from "motion/react";
import type { Order } from "../backend.d";
import { OrderStatus } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useUserOrders } from "../hooks/useQueries";

const statusColors: Record<string, string> = {
  [OrderStatus.pending]: "bg-yellow-100 text-yellow-800 border-yellow-200",
  [OrderStatus.paid]: "bg-blue-100 text-blue-800 border-blue-200",
  [OrderStatus.shipped]: "bg-purple-100 text-purple-800 border-purple-200",
  [OrderStatus.delivered]: "bg-green-100 text-green-800 border-green-200",
  [OrderStatus.cancelled]: "bg-red-100 text-red-800 border-red-200",
};

function formatDate(time: bigint) {
  return new Date(Number(time) / 1_000_000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function OrderRow({ order, index }: { order: Order; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="bg-card border border-border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4"
      data-ocid={`orders.item.${index + 1}`}
    >
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-1">
          Order #{order.id.slice(0, 8)}...
        </p>
        <p className="font-medium text-sm">{formatDate(order.createdAt)}</p>
        <p className="text-sm text-muted-foreground mt-1">
          {order.items.length} item{order.items.length !== 1 ? "s" : ""}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <span className="font-display text-lg font-bold">
          ${(Number(order.totalCents) / 100).toFixed(2)}
        </span>
        <Badge
          className={`capitalize text-xs font-medium ${
            statusColors[order.status] ?? "bg-muted text-muted-foreground"
          }`}
          variant="outline"
        >
          {order.status}
        </Badge>
      </div>
    </motion.div>
  );
}

export function OrdersPage() {
  const { identity, login, loginStatus } = useInternetIdentity();
  const { data: orders, isLoading } = useUserOrders();

  if (!identity) {
    return (
      <main className="container mx-auto px-4 py-24 flex flex-col items-center text-center gap-6">
        <PackageSearch className="h-16 w-16 text-muted-foreground opacity-40" />
        <h1 className="font-display text-3xl font-bold">My Orders</h1>
        <p className="text-muted-foreground max-w-sm">
          Please log in to view your order history.
        </p>
        <Button
          onClick={() => login()}
          disabled={loginStatus === "logging-in"}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-ocid="orders.primary_button"
        >
          {loginStatus === "logging-in" ? "Logging in..." : "Log In"}
        </Button>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-12">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">
          Your Account
        </p>
        <h1 className="font-display text-4xl font-bold">My Orders</h1>
      </div>

      {isLoading ? (
        <div className="space-y-4" data-ocid="orders.loading_state">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-xl p-5"
            >
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-5 w-48" />
            </div>
          ))}
        </div>
      ) : !orders || orders.length === 0 ? (
        <div
          className="py-24 flex flex-col items-center text-center gap-5"
          data-ocid="orders.empty_state"
        >
          <PackageSearch className="h-16 w-16 text-muted-foreground opacity-30" />
          <h3 className="font-display text-2xl font-semibold">No orders yet</h3>
          <p className="text-muted-foreground">
            Your order history will appear here once you make a purchase.
          </p>
          <Link to="/shop">
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="orders.primary_button"
            >
              Start Shopping
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order, i) => (
            <OrderRow key={order.id} order={order} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}
