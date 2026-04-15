"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpCircle,
  ArrowDownCircle,
  RotateCcw,
  Trash2,
  BookOpen,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { deleteJournalEntry } from "@/app/actions/journal";
import type { JournalEntry, TransactionDirection } from "@/lib/types";
import { formatCurrency, formatDateShort } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

// ----------------------------------------------------------------
// UI helpers
// ----------------------------------------------------------------
const DIRECTION_META: Record<
  TransactionDirection,
  { label: string; icon: React.ElementType; color: string; badgeClass: string }
> = {
  income: {
    label: "Masuk",
    icon: ArrowUpCircle,
    color: "text-emerald-600",
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 border-emerald-500/20 hover:bg-emerald-500/15",
  },
  expense: {
    label: "Keluar",
    icon: ArrowDownCircle,
    color: "text-rose-600",
    badgeClass:
      "bg-rose-500/15 text-rose-700 border-rose-500/20 hover:bg-rose-500/15",
  },
  return: {
    label: "Retur",
    icon: RotateCcw,
    color: "text-amber-600",
    badgeClass:
      "bg-amber-500/15 text-amber-700 border-amber-500/20 hover:bg-amber-500/15",
  },
};

// ----------------------------------------------------------------
// Props
// ----------------------------------------------------------------
type JournalLedgerProps = {
  entries: JournalEntry[];
};

// ----------------------------------------------------------------
// Component
// ----------------------------------------------------------------
export function JournalLedger({ entries }: Readonly<JournalLedgerProps>) {
  const router = useRouter();

  // Filter state
  const [filterDirection, setFilterDirection] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Filtered entries
  const filtered = entries.filter((e) => {
    const byDir =
      filterDirection === "all" || e.direction === filterDirection;
    const byFrom = !dateFrom || e.journal_date >= dateFrom;
    const byTo = !dateTo || e.journal_date <= dateTo;
    return byDir && byFrom && byTo;
  });

  // Totals
  const totalDebit = filtered
    .filter((e) => e.direction !== "return")
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const totalCredit = filtered
    .filter((e) => e.direction === "return")
    .reduce((sum, e) => sum + Number(e.amount), 0);

  async function handleDelete(id: string) {
    if (!confirm("Yakin hapus entri jurnal ini?")) return;
    try {
      await deleteJournalEntry(id);
      toast.success("Entri jurnal dihapus");
      router.refresh();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Gagal menghapus"));
    }
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Entri</p>
          <p className="mt-1 text-2xl font-bold">{filtered.length}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-emerald-600">Total Masuk</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {formatCurrency(
              filtered
                .filter((e) => e.direction === "income")
                .reduce((s, e) => s + Number(e.amount), 0)
            )}
          </p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-rose-600">Total Keluar</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">
            {formatCurrency(
              filtered
                .filter((e) => e.direction === "expense")
                .reduce((s, e) => s + Number(e.amount), 0)
            )}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="grid gap-3 rounded-lg border p-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="ledger-from">Dari Tanggal</Label>
          <Input
            id="ledger-from"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="ledger-to">Sampai Tanggal</Label>
          <Input
            id="ledger-to"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label>Arah Transaksi</Label>
          <Select value={filterDirection} onValueChange={setFilterDirection}>
            <SelectTrigger id="ledger-direction-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua</SelectItem>
              <SelectItem value="income">Uang Masuk</SelectItem>
              <SelectItem value="expense">Uang Keluar</SelectItem>
              <SelectItem value="return">Retur / Batal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
          <BookOpen className="mb-3 h-12 w-12 text-muted-foreground/40" />
          <p className="font-medium text-muted-foreground">Belum ada entri jurnal</p>
          <p className="text-sm text-muted-foreground/70">
            Gunakan form di atas untuk mencatat transaksi pertama
          </p>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[90px]">Tanggal</TableHead>
                <TableHead>Klasifikasi SAK EMKM</TableHead>
                <TableHead>Akun Debit</TableHead>
                <TableHead>Akun Kredit</TableHead>
                <TableHead className="text-right">Nominal</TableHead>
                <TableHead className="w-[80px] text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((entry) => {
                const meta =
                  DIRECTION_META[entry.direction as TransactionDirection];
                const DirectionIcon = meta.icon;

                return (
                  <TableRow key={entry.id}>
                    {/* Tanggal */}
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDateShort(entry.journal_date)}
                    </TableCell>

                    {/* Klasifikasi */}
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Badge className={cn("gap-1 text-xs", meta.badgeClass)}>
                            <DirectionIcon className="h-3 w-3" />
                            {meta.label}
                          </Badge>
                          {(entry.trigger_hpp || entry.trigger_stock_revert) && (
                            <Badge
                              variant="outline"
                              className="gap-1 text-[10px] text-amber-600 border-amber-400/30"
                            >
                              <Zap className="h-2.5 w-2.5" />
                              Auto-Trigger
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs font-medium">
                          {entry.classification_label}
                        </p>
                        {entry.description && (
                          <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {entry.description}
                          </p>
                        )}
                      </div>
                    </TableCell>

                    {/* Akun Debit */}
                    <TableCell>
                      <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        {entry.debit_account}
                      </span>
                    </TableCell>

                    {/* Akun Kredit */}
                    <TableCell>
                      <span className="rounded bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-700">
                        {entry.credit_account}
                      </span>
                    </TableCell>

                    {/* Nominal */}
                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatCurrency(entry.amount)}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(entry.id)}
                        id={`delete-journal-${entry.id}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {/* Footer total */}
          <div className="flex items-center justify-end gap-6 border-t bg-muted/30 px-4 py-3 text-sm">
            <span className="text-muted-foreground">
              {filtered.length} entri ditampilkan
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
