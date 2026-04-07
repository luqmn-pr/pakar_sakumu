import { Header } from "@/components/layout/header";
import { PageHeader } from "@/components/layout/page-header";
import { ExpenseManager } from "@/components/pos/expense-manager";
import { getExpenses } from "@/app/actions/expenses";
import { connection } from "next/server";

export default async function ExpensesPage() {
  await connection();
  const expenses = await getExpenses();

  return (
    <>
      <Header title="Pengeluaran Operasional" />
      <div className="p-6 md:p-8">
        <PageHeader
          title="Pengeluaran"
          description="Catat dan kelola biaya operasional UMKM Anda"
        />
        <ExpenseManager expenses={expenses} />
      </div>
    </>
  );
}
