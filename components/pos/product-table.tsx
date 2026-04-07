"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/lib/types";
import { deleteProduct } from "@/app/actions/products";
import { formatCurrency } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import { ProductForm } from "./product-form";
import { StockAlertBanner } from "./stock-alert-banner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Pencil, Trash2, Plus, Search, Package } from "lucide-react";
import toast from "react-hot-toast";

type ProductTableProps = {
  products: Product[];
};

export function ProductTable({
  products: initial,
}: Readonly<ProductTableProps>) {
  const router = useRouter();
  const products = initial;
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const lowStockCount = products.filter(
    (product) => product.stock > 0 && product.stock <= 10,
  ).length;
  const outOfStockCount = products.filter(
    (product) => product.stock <= 0,
  ).length;
  const activeProductCount = products.filter(
    (product) => product.is_active,
  ).length;

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()),
  );

  async function handleDelete(id: string) {
    if (!confirm("Yakin hapus produk ini?")) return;
    try {
      await deleteProduct(id);
      toast.success("Produk dihapus");
      router.refresh();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Gagal menghapus produk"));
    }
  }

  function stockBadge(stock: number) {
    if (stock <= 0) return <Badge variant="destructive">Habis</Badge>;
    if (stock <= 10)
      return (
        <Badge className="bg-amber-500/15 text-amber-600 border-amber-500/20 hover:bg-amber-500/15">
          Rendah ({stock})
        </Badge>
      );
    return (
      <Badge className="bg-emerald-500/15 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/15">
        {stock}
      </Badge>
    );
  }

  return (
    <div className="space-y-4">
      <StockAlertBanner products={products} />

      <div className="grid gap-3 md:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Produk Aktif</p>
            <p className="text-2xl font-bold">{activeProductCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Stok Rendah</p>
            <p className="text-2xl font-bold text-warning">{lowStockCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Stok Habis</p>
            <p className="text-2xl font-bold text-critical">
              {outOfStockCount}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            id="search-products"
          />
        </div>
        <Button
          onClick={() => {
            setEditProduct(null);
            setFormOpen(true);
          }}
          id="add-product-btn"
        >
          <Plus className="h-4 w-4 mr-2" />
          Tambah Produk
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
          <Package className="h-12 w-12 text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">Belum ada produk</p>
          <Button
            variant="link"
            className="mt-1"
            onClick={() => {
              setEditProduct(null);
              setFormOpen(true);
            }}
          >
            Tambah produk pertama
          </Button>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className="text-right">Harga Jual</TableHead>
                <TableHead className="text-right">Harga Modal</TableHead>
                <TableHead className="text-center">Stok</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell className="text-muted-foreground font-mono text-xs">
                    {product.sku}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{product.category}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(product.price)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatCurrency(product.cost_price)}
                  </TableCell>
                  <TableCell className="text-center">
                    {stockBadge(product.stock)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditProduct(product);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(product.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ProductForm
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editProduct}
        onSaved={() => router.refresh()}
      />
    </div>
  );
}
