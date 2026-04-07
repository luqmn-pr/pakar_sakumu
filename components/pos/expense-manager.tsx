"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Expense, EXPENSE_CATEGORIES } from "@/lib/types";
import {
  createExpense,
  updateExpense,
  deleteExpense,
} from "@/app/actions/expenses";
import { formatCurrency, formatDateShort } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Plus,
  Pencil,
  Trash2,
  Receipt,
  Wallet,
  TrendingDown,
} from "lucide-react";
import toast from "react-hot-toast";

type ExpenseManagerProps = {
  expenses: Expense[];
};

export function ExpenseManager({ expenses }: Readonly<ExpenseManagerProps>) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("Lainnya");
  const [expenseType, setExpenseType] = useState("variable");

  const [filterCategory, setFilterCategory] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filteredExpenses = expenses.filter((expense) => {
    const byCategory =
      filterCategory === "all" || expense.category === filterCategory;
    const byType = filterType === "all" || expense.expense_type === filterType;
    const byDateFrom = !dateFrom || expense.expense_date >= dateFrom;
    const byDateTo = !dateTo || expense.expense_date <= dateTo;
    return byCategory && byType && byDateFrom && byDateTo;
  });

  const totalExpenses = filteredExpenses.reduce(
    (sum, item) => sum + item.amount,
    0,
  );
  const fixedExpenses = filteredExpenses
    .filter((item) => item.expense_type === "fixed")
    .reduce((sum, item) => sum + item.amount, 0);
  const variableExpenses = filteredExpenses
    .filter((item) => item.expense_type === "variable")
    .reduce((sum, item) => sum + item.amount, 0);

  async function submitForm(form: HTMLFormElement) {
    setLoading(true);

    try {
      const formData = new FormData(form);
      formData.set("category", category);
      formData.set("expense_type", expenseType);

      if (editExpense) {
        await updateExpense(editExpense.id, formData);
        toast.success("Pengeluaran diperbarui");
      } else {
        await createExpense(formData);
        toast.success("Pengeluaran ditambahkan");
      }

      router.refresh();
      setFormOpen(false);
      setEditExpense(null);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Gagal menyimpan"));
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit: React.ComponentProps<"form">["onSubmit"] = (event) => {
    event.preventDefault();
    void submitForm(event.currentTarget);
  };

  async function handleDelete(id: string) {
    if (!confirm("Yakin hapus pengeluaran ini?")) return;

    try {
      await deleteExpense(id);
      toast.success("Pengeluaran dihapus");
      router.refresh();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Gagal menghapus pengeluaran"));
    }
  }

  function openAdd() {
    setEditExpense(null);
    setCategory("Lainnya");
    setExpenseType("variable");
    setFormOpen(true);
  }

  function openEdit(expense: Expense) {
    setEditExpense(expense);
    setCategory(expense.category);
    setExpenseType(expense.expense_type);
    setFormOpen(true);
  }

  let submitLabel = "Simpan";
  if (loading) {
    submitLabel = "Menyimpan...";
  } else if (editExpense) {
    submitLabel = "Perbarui";
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/10">
                <Wallet className="h-5 w-5 text-rose-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Total Pengeluaran
                </p>
                <p className="text-xl font-bold">
                  {formatCurrency(totalExpenses)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <Receipt className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Biaya Tetap</p>
                <p className="text-xl font-bold">
                  {formatCurrency(fixedExpenses)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <TrendingDown className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Biaya Variabel</p>
                <p className="text-xl font-bold">
                  {formatCurrency(variableExpenses)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 rounded-lg border p-3 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1">
          <Label htmlFor="filter-date-from">Dari Tanggal</Label>
          <Input
            id="filter-date-from"
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="filter-date-to">Sampai Tanggal</Label>
          <Input
            id="filter-date-to"
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
          />
        </div>

        <div className="space-y-1">
          <Label>Kategori</Label>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Semua kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua kategori</SelectItem>
              {EXPENSE_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label>Tipe Biaya</Label>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger>
              <SelectValue placeholder="Semua tipe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua tipe</SelectItem>
              <SelectItem value="fixed">Tetap</SelectItem>
              <SelectItem value="variable">Variabel</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={openAdd} id="add-expense-btn">
          <Plus className="mr-2 h-4 w-4" />
          Tambah Pengeluaran
        </Button>
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
          <Receipt className="mb-3 h-12 w-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">
            Tidak ada data pengeluaran untuk filter ini
          </p>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Tipe</TableHead>
                <TableHead>Deskripsi</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="text-sm">
                    {formatDateShort(expense.expense_date)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{expense.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        expense.expense_type === "fixed"
                          ? "bg-amber-500/15 text-amber-600 border-amber-500/20 hover:bg-amber-500/15"
                          : "bg-blue-500/15 text-blue-600 border-blue-500/20 hover:bg-blue-500/15"
                      }
                    >
                      {expense.expense_type === "fixed" ? "Tetap" : "Variabel"}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-48 truncate text-sm text-muted-foreground">
                    {expense.description || "-"}
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {formatCurrency(expense.amount)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(expense)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(expense.id)}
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

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editExpense ? "Edit Pengeluaran" : "Tambah Pengeluaran"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tipe Biaya</Label>
                <Select value={expenseType} onValueChange={setExpenseType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Tetap</SelectItem>
                    <SelectItem value="variable">Variabel</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="amount">Jumlah (Rp)</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  defaultValue={editExpense?.amount}
                  placeholder="0"
                  min="0"
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Deskripsi</Label>
                <Input
                  id="description"
                  name="description"
                  defaultValue={editExpense?.description || ""}
                  placeholder="Keterangan pengeluaran"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="expense_date">Tanggal</Label>
                <Input
                  id="expense_date"
                  name="expense_date"
                  type="date"
                  defaultValue={
                    editExpense?.expense_date ||
                    new Date().toISOString().split("T")[0]
                  }
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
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
    </div>
  );
}
