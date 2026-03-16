import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Pencil, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Variant_physical_digital } from "../backend.d";
import type { Product } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  OrderStatus,
  useAddProduct,
  useAllOrders,
  useDeleteProduct,
  useIsAdmin,
  useProducts,
  useUpdateOrderStatus,
  useUpdateProduct,
} from "../hooks/useQueries";

const blankProduct: Omit<Product, "id" | "createdAt"> = {
  name: "",
  description: "",
  category: "",
  priceCents: BigInt(0),
  inStock: BigInt(100),
  productType: Variant_physical_digital.physical,
  imageUrl: "",
};

export function AdminPage() {
  const { identity, login, loginStatus } = useInternetIdentity();
  const { data: isAdmin, isLoading: isAdminLoading } = useIsAdmin();
  const { data: products } = useProducts();
  const { data: orders } = useAllOrders();
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const updateOrderStatus = useUpdateOrderStatus();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] =
    useState<Omit<Product, "id" | "createdAt">>(blankProduct);

  if (!identity) {
    return (
      <main className="container mx-auto px-4 py-24 flex flex-col items-center text-center gap-6">
        <ShieldAlert className="h-16 w-16 text-muted-foreground opacity-40" />
        <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Please log in to access the admin panel.
        </p>
        <Button
          onClick={() => login()}
          disabled={loginStatus === "logging-in"}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-ocid="admin.primary_button"
        >
          {loginStatus === "logging-in" ? "Logging in..." : "Log In"}
        </Button>
      </main>
    );
  }

  if (isAdminLoading) {
    return (
      <main
        className="container mx-auto px-4 py-24 flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="container mx-auto px-4 py-24 flex flex-col items-center text-center gap-4">
        <ShieldAlert className="h-16 w-16 text-destructive opacity-60" />
        <h1 className="font-display text-3xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground">
          You don't have permission to access this page.
        </p>
      </main>
    );
  }

  const openAdd = () => {
    setEditingProduct(null);
    setForm(blankProduct);
    setDialogOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      priceCents: product.priceCents,
      inStock: product.inStock,
      productType: product.productType,
      imageUrl: product.imageUrl,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({ ...editingProduct, ...form });
        toast.success("Product updated");
      } else {
        await addProduct.mutateAsync({
          ...form,
          id: crypto.randomUUID(),
          createdAt: BigInt(Date.now()) * BigInt(1_000_000),
        });
        toast.success("Product added");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save product");
    }
  };

  const handleDelete = async (productId: string) => {
    try {
      await deleteProduct.mutateAsync(productId);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
  };

  return (
    <main className="container mx-auto px-4 py-12">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">
          Dashboard
        </p>
        <h1 className="font-display text-4xl font-bold">Admin Panel</h1>
      </div>

      <Tabs defaultValue="products" data-ocid="admin.tab">
        <TabsList className="mb-8">
          <TabsTrigger value="products" data-ocid="admin.tab">
            Products
          </TabsTrigger>
          <TabsTrigger value="orders" data-ocid="admin.tab">
            Orders
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <div className="flex justify-end mb-4">
            <Button
              onClick={openAdd}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="admin.open_modal_button"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </div>
          <div className="rounded-xl border border-border overflow-hidden">
            <Table data-ocid="admin.table">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Category
                  </TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="hidden md:table-cell">Stock</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(products ?? []).map((product, i) => (
                  <TableRow key={product.id} data-ocid={`admin.row.${i + 1}`}>
                    <TableCell className="font-medium">
                      {product.name}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {product.category}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-xs">
                        {product.productType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      ${(Number(product.priceCents) / 100).toFixed(2)}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {Number(product.inStock)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openEdit(product)}
                          data-ocid={`admin.edit_button.${i + 1}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(product.id)}
                          data-ocid={`admin.delete_button.${i + 1}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="orders">
          <div className="rounded-xl border border-border overflow-hidden">
            <Table data-ocid="admin.table">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Order ID</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(orders ?? []).map((order, i) => (
                  <TableRow key={order.id} data-ocid={`admin.row.${i + 1}`}>
                    <TableCell className="font-mono text-xs">
                      {order.id.slice(0, 12)}...
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {new Date(
                        Number(order.createdAt) / 1_000_000,
                      ).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      ${(Number(order.totalCents) / 100).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={order.status}
                        onValueChange={(v) => {
                          updateOrderStatus.mutate(
                            { orderId: order.id, status: v as OrderStatus },
                            {
                              onSuccess: () => toast.success("Status updated"),
                            },
                          );
                        }}
                      >
                        <SelectTrigger
                          className="w-32 h-7 text-xs"
                          data-ocid={`admin.select.${i + 1}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(OrderStatus).map((s) => (
                            <SelectItem
                              key={s}
                              value={s}
                              className="text-xs capitalize"
                            >
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Product Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg" data-ocid="admin.dialog">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editingProduct ? "Edit Product" : "Add Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Yearly Goal Planner"
                data-ocid="admin.input"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="desc">Description</Label>
              <Textarea
                id="desc"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Brief product description"
                rows={3}
                data-ocid="admin.textarea"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={form.category}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, category: e.target.value }))
                  }
                  placeholder="e.g. Planners"
                  data-ocid="admin.input"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="price">Price (cents)</Label>
                <Input
                  id="price"
                  type="number"
                  value={Number(form.priceCents)}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      priceCents: BigInt(e.target.value || 0),
                    }))
                  }
                  placeholder="2999"
                  data-ocid="admin.input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="stock">Stock</Label>
                <Input
                  id="stock"
                  type="number"
                  value={Number(form.inStock)}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      inStock: BigInt(e.target.value || 0),
                    }))
                  }
                  data-ocid="admin.input"
                />
              </div>
              <div className="grid gap-1.5">
                <Label>Type</Label>
                <Select
                  value={form.productType}
                  onValueChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      productType: v as Variant_physical_digital,
                    }))
                  }
                >
                  <SelectTrigger data-ocid="admin.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={Variant_physical_digital.physical}>
                      Physical
                    </SelectItem>
                    <SelectItem value={Variant_physical_digital.digital}>
                      Digital
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input
                id="imageUrl"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, imageUrl: e.target.value }))
                }
                placeholder="https://..."
                data-ocid="admin.input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={addProduct.isPending || updateProduct.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="admin.save_button"
            >
              {addProduct.isPending || updateProduct.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
