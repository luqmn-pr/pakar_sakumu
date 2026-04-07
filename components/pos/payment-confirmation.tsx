"use client";

import { useMemo, useState } from "react";
import { PAYMENT_METHODS } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type PaymentConfirmationProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  total: number;
  onConfirm: (payload: {
    paymentMethod: string;
    notes?: string;
    cashReceived?: number;
  }) => void;
  isProcessing: boolean;
};

export function PaymentConfirmation({
  open,
  onOpenChange,
  total,
  onConfirm,
  isProcessing,
}: Readonly<PaymentConfirmationProps>) {
  const [paymentMethod, setPaymentMethod] = useState<string>(
    PAYMENT_METHODS[0],
  );
  const [notes, setNotes] = useState("");
  const [cashReceived, setCashReceived] = useState<string>("");

  const numericCashReceived = Number(cashReceived || 0);

  const changeAmount = useMemo(() => {
    if (paymentMethod !== "Cash") {
      return 0;
    }

    return Math.max(numericCashReceived - total, 0);
  }, [paymentMethod, numericCashReceived, total]);

  const isCashInsufficient =
    paymentMethod === "Cash" && numericCashReceived < total;

  function handleConfirm() {
    onConfirm({
      paymentMethod,
      notes: notes.trim() || undefined,
      cashReceived: paymentMethod === "Cash" ? numericCashReceived : undefined,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Konfirmasi Pembayaran</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg bg-muted p-4">
            <p className="text-sm text-muted-foreground">Total Pembayaran</p>
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(total)}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-method">Metode Pembayaran</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger id="payment-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {paymentMethod === "Cash" && (
            <div className="space-y-2">
              <Label htmlFor="cash-received">Nominal Diterima</Label>
              <Input
                id="cash-received"
                type="number"
                min={0}
                value={cashReceived}
                onChange={(event) => setCashReceived(event.target.value)}
                placeholder="Masukkan nominal"
              />
              <p className="text-sm text-muted-foreground">
                Kembalian:{" "}
                <span className="font-medium text-foreground">
                  {formatCurrency(changeAmount)}
                </span>
              </p>
              {isCashInsufficient && (
                <p className="text-xs text-destructive">
                  Nominal diterima harus lebih besar atau sama dengan total.
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="payment-notes">Catatan (Opsional)</Label>
            <Input
              id="payment-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Catatan transaksi"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="flex-1"
              onClick={handleConfirm}
              disabled={isProcessing || isCashInsufficient}
            >
              {isProcessing ? "Memproses..." : "Bayar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
