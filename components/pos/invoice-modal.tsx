"use client";

import { CheckCircle2, Printer } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type InvoiceItem = {
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

type InvoiceModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceNumber: string;
  createdAt: string;
  total: number;
  paymentMethod: string;
  items: InvoiceItem[];
  cashReceived?: number;
  changeAmount?: number;
};

export function InvoiceModal({
  open,
  onOpenChange,
  invoiceNumber,
  createdAt,
  total,
  paymentMethod,
  items,
  cashReceived,
  changeAmount,
}: Readonly<InvoiceModalProps>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-success" />
            Transaksi Berhasil
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 rounded-lg border p-4">
          <div className="space-y-1 text-sm">
            <p className="font-semibold">Invoice: {invoiceNumber}</p>
            <p className="text-muted-foreground">
              Tanggal: {formatDate(createdAt)}
            </p>
            <p className="text-muted-foreground">Metode: {paymentMethod}</p>
          </div>

          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={`${item.productName}-${item.quantity}-${item.unitPrice}`}
                className="flex items-center justify-between text-sm"
              >
                <span>
                  {item.productName} ({item.quantity} x{" "}
                  {formatCurrency(item.unitPrice)})
                </span>
                <span className="font-medium">
                  {formatCurrency(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1 border-t pt-3 text-sm">
            <div className="flex items-center justify-between font-semibold">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(total)}</span>
            </div>

            {typeof cashReceived === "number" && (
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Diterima</span>
                <span>{formatCurrency(cashReceived)}</span>
              </div>
            )}

            {typeof changeAmount === "number" && (
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Kembalian</span>
                <span>{formatCurrency(changeAmount)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => globalThis.print()}
          >
            <Printer className="mr-2 h-4 w-4" />
            Cetak
          </Button>
          <Button
            type="button"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            Selesai
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
