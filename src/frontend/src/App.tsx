import { Toaster } from "@/components/ui/sonner";
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useNavigate,
} from "@tanstack/react-router";
import { CartDrawer } from "./components/CartDrawer";
import { Footer } from "./components/Footer";
import { Navigation } from "./components/Navigation";
import { CartProvider } from "./context/CartContext";
import { AboutPage } from "./pages/AboutPage";
import { AdminPage } from "./pages/AdminPage";
import { HomePage } from "./pages/HomePage";
import { OrdersPage } from "./pages/OrdersPage";
import { ShopPage } from "./pages/ShopPage";

function Layout() {
  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <CartDrawer />
        <Outlet />
        <Footer />
      </div>
      <Toaster richColors position="top-right" />
    </CartProvider>
  );
}

function NotFoundPage() {
  return (
    <main className="flex-1 container mx-auto px-4 py-24 flex flex-col items-center justify-center text-center">
      <h1 className="font-display text-5xl font-bold mb-4">404</h1>
      <p className="text-muted-foreground mb-8">This page doesn't exist.</p>
      <Link to="/" className="text-primary underline">
        Go home
      </Link>
    </main>
  );
}

const rootRoute = createRootRoute({ component: Layout });
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
const shopRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/shop",
  component: ShopPage,
});
const ordersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/orders",
  component: OrdersPage,
});
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});
const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: AboutPage,
});
const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  component: NotFoundPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  shopRoute,
  ordersRoute,
  adminRoute,
  aboutRoute,
  notFoundRoute,
]);
const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// suppress unused import warnings
void useNavigate;

export default function App() {
  return <RouterProvider router={router} />;
}
