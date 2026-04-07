import type { Product } from "@/lib/types";
import { AlertTriangle, Package } from "lucide-react";

type StockAlertBannerProps = {
  products: Product[];
  lowStockThreshold?: number;
};

export function StockAlertBanner({
  products,
  lowStockThreshold = 10,
}: Readonly<StockAlertBannerProps>) {
  const outOfStockCount = products.filter(
    (product) => product.stock <= 0,
  ).length;
  const lowStockCount = products.filter(
    (product) => product.stock > 0 && product.stock <= lowStockThreshold,
  ).length;

  if (outOfStockCount === 0 && lowStockCount === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-foreground">
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 text-warning" />
        <div>
          <p className="font-medium">Perhatian stok inventaris</p>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Package className="h-3.5 w-3.5" />
              {lowStockCount} produk stok rendah
            </span>
            <span>{outOfStockCount} produk habis</span>
          </div>
        </div>
      </div>
    </div>
  );
}
