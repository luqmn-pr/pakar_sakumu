"use client";

import { useState } from "react";
import { Product, PRODUCT_CATEGORIES } from "@/lib/types";
import { createProduct, updateProduct } from "@/app/actions/products";
import { generateSKU } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import toast from "react-hot-toast";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  onSaved?: () => void;
};

export function ProductForm({
  open,
  onOpenChange,
  product,
  onSaved,
}: Readonly<Props>) {
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState(product?.category || "Umum");
  const isEdit = !!product;
  let submitLabel = "Simpan";
  if (loading) {
    submitLabel = "Menyimpan...";
  } else if (isEdit) {
    submitLabel = "Perbarui";
  }

  async function submitForm(form: HTMLFormElement) {
    setLoading(true);

    try {
      const formData = new FormData(form);
      formData.set("category", category);

      if (isEdit) {
        await updateProduct(product.id, formData);
        toast.success("Produk berhasil diperbarui");
      } else {
        await createProduct(formData);
        toast.success("Produk berhasil ditambahkan");
      }
      onSaved?.();
      onOpenChange(false);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Gagal menyimpan produk"));
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit: React.ComponentProps<"form">["onSubmit"] = (e) => {
    e.preventDefault();
    void submitForm(e.currentTarget);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Produk" : "Tambah Produk Baru"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nama Produk</Label>
              <Input
                id="name"
                name="name"
                defaultValue={product?.name}
                placeholder="Masukkan nama produk"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                name="sku"
                defaultValue={product?.sku || generateSKU(category)}
                placeholder="SKU-XXXXX"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Kategori</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Harga Jual (Rp)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                defaultValue={product?.price}
                placeholder="0"
                min="0"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cost_price">Harga Modal (Rp)</Label>
              <Input
                id="cost_price"
                name="cost_price"
                type="number"
                defaultValue={product?.cost_price}
                placeholder="0"
                min="0"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stock">Stok</Label>
              <Input
                id="stock"
                name="stock"
                type="number"
                defaultValue={product?.stock ?? 0}
                placeholder="0"
                min="0"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Satuan</Label>
              <Input
                id="unit"
                name="unit"
                defaultValue={product?.unit || "pcs"}
                placeholder="pcs"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
