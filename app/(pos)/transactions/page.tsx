import { Header } from "@/components/layout/header";
import { PageHeader } from "@/components/layout/page-header";
import { TransactionPOS } from "@/components/pos/transaction-pos";
import { getProducts } from "@/app/actions/products";
import { getTransactions } from "@/app/actions/transactions";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { connection } from "next/server";

export default async function TransactionsPage() {
  await connection();
  const [products, transactions] = await Promise.all([
    getProducts(),
    getTransactions(),
  ]);

  return (
    <>
      <Header title="Kasir & Transaksi" />
      <div className="p-6 md:p-8 space-y-8">
        <PageHeader
          title="Point of Sale"
          description="Pilih produk dan proses pembayaran"
        />

        <TransactionPOS products={products} />

        <Separator />

        {/* Transaction History */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Riwayat Transaksi</h3>
          {transactions.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              Belum ada transaksi
            </p>
          ) : (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Metode</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.slice(0, 20).map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="font-mono text-xs">
                        {tx.invoice_number}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(tx.created_at)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{tx.payment_method}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(tx.total_amount)}
                      </TableCell>
                      <TableCell className="text-center">
                        <StatusBadge
                          status="completed"
                          label={tx.status}
                          className="text-xs"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
