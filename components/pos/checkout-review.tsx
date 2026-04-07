"use client";

import type { CartItem } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CheckoutReviewProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cart: CartItem[];
  total: number;
  onContinue: () => void;
};

export function CheckoutReview({
  open,
  onOpenChange,
  cart,
  total,
  onContinue,
}: Readonly<CheckoutReviewProps>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Review Pesanan</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={item.product.id}
                className="space-y-1 rounded-lg border p-3 text-sm"
              >
                <div className="font-medium">{item.product.name}</div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>
                    {item.quantity} x {formatCurrency(item.product.price)}
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-center justify-between text-base font-semibold">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Kembali
            </Button>
            <Button type="button" className="flex-1" onClick={onContinue}>
              Lanjut Pembayaran
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
