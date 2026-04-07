"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CartItem, Product } from "@/lib/types";
import { createTransaction } from "@/app/actions/transactions";
import { formatCurrency } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Search,
  ShoppingBag,
} from "lucide-react";
import toast from "react-hot-toast";
import { CheckoutReview } from "./checkout-review";
import { PaymentConfirmation } from "./payment-confirmation";
import { InvoiceModal } from "@/components/pos/invoice-modal";

type InvoiceState = {
  invoiceNumber: string;
  createdAt: string;
  total: number;
  paymentMethod: string;
  items: {
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  cashReceived?: number;
  changeAmount?: number;
};

type TransactionPOSProps = {
  products: Product[];
};

export function TransactionPOS({ products }: Readonly<TransactionPOSProps>) {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [invoiceState, setInvoiceState] = useState<InvoiceState | null>(null);

  const filteredProducts = products.filter(
    (product) =>
      product.is_active &&
      (product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase())),
  );

  const cartTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function addToCart(product: Product) {
    if (product.stock <= 0) {
      toast.error("Stok habis!");
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);

      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error("Stok tidak mencukupi");
          return prev;
        }

        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.product.price,
              }
            : item,
        );
      }

      return [...prev, { product, quantity: 1, subtotal: product.price }];
    });
  }

  function updateQuantity(productId: string, delta: number) {
    setCart(
      (prev) =>
        prev
          .map((item) => {
            if (item.product.id !== productId) {
              return item;
            }

            const newQuantity = item.quantity + delta;
            if (newQuantity <= 0) {
              return null;
            }

            if (newQuantity > item.product.stock) {
              toast.error("Stok tidak mencukupi");
              return item;
            }

            return {
              ...item,
              quantity: newQuantity,
              subtotal: newQuantity * item.product.price,
            };
          })
          .filter(Boolean) as CartItem[],
    );
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }

  async function handleCheckout(payload: {
    paymentMethod: string;
    notes?: string;
    cashReceived?: number;
  }) {
    if (cart.length === 0) {
      return;
    }

    setLoading(true);

    try {
      const items = cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice: item.product.price,
        costPrice: item.product.cost_price,
      }));

      const transaction = await createTransaction(
        items,
        payload.paymentMethod,
        payload.notes,
      );

      const changeAmount =
        typeof payload.cashReceived === "number"
          ? Math.max(payload.cashReceived - transaction.total_amount, 0)
          : undefined;

      setInvoiceState({
        invoiceNumber: transaction.invoice_number,
        createdAt: transaction.created_at,
        total: transaction.total_amount,
        paymentMethod: payload.paymentMethod,
        items: cart.map((item) => ({
          productName: item.product.name,
          quantity: item.quantity,
          unitPrice: item.product.price,
          subtotal: item.subtotal,
        })),
        cashReceived: payload.cashReceived,
        changeAmount,
      });

      setCart([]);
      setReviewOpen(false);
      setPaymentOpen(false);
      toast.success("Transaksi berhasil!");
      router.refresh();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Gagal memproses transaksi"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="flex-1 space-y-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="search-transaction-products"
            placeholder="Cari produk..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
            <ShoppingBag className="mb-3 h-12 w-12 text-muted-foreground/50" />
            <p className="text-muted-foreground">Tidak ada produk ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => addToCart(product)}
                disabled={product.stock <= 0}
                className="group relative flex flex-col rounded-xl border bg-card p-4 text-left transition-all hover:border-primary/30 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
              >
                <div className="mb-2 flex items-center justify-between">
                  <Badge variant="secondary" className="text-[10px]">
                    {product.category}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    Stok: {product.stock}
                  </span>
                </div>
                <p className="mb-1 line-clamp-2 text-sm font-medium leading-tight">
                  {product.name}
                </p>
                <p className="mt-auto text-sm font-bold text-primary">
                  {formatCurrency(product.price)}
                </p>
                <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-primary/5 opacity-0 transition-opacity group-hover:opacity-100">
                  <Plus className="h-8 w-8 text-primary" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <Card className="lg:sticky lg:top-20 lg:w-96 lg:self-start">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShoppingCart className="h-5 w-5" />
            Keranjang
            {cartCount > 0 && (
              <Badge className="ml-auto">{cartCount} item</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {cart.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Keranjang kosong - klik produk untuk menambahkan
            </p>
          ) : (
            <>
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-2 rounded-lg border p-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(item.product.price)} x {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.product.id, -1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => updateQuantity(item.product.id, 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => removeFromCart(item.product.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3">
                <div className="flex items-center justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">
                    {formatCurrency(cartTotal)}
                  </span>
                </div>
              </div>

              <Button
                type="button"
                className="w-full"
                size="lg"
                onClick={() => setReviewOpen(true)}
                id="checkout-btn"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Bayar Sekarang
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <CheckoutReview
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        cart={cart}
        total={cartTotal}
        onContinue={() => {
          setReviewOpen(false);
          setPaymentOpen(true);
        }}
      />

      <PaymentConfirmation
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        total={cartTotal}
        isProcessing={loading}
        onConfirm={handleCheckout}
      />

      {invoiceState && (
        <InvoiceModal
          open={Boolean(invoiceState)}
          onOpenChange={(open) => {
            if (!open) {
              setInvoiceState(null);
            }
          }}
          invoiceNumber={invoiceState.invoiceNumber}
          createdAt={invoiceState.createdAt}
          total={invoiceState.total}
          paymentMethod={invoiceState.paymentMethod}
          items={invoiceState.items}
          cashReceived={invoiceState.cashReceived}
          changeAmount={invoiceState.changeAmount}
        />
      )}
    </div>
  );
}
