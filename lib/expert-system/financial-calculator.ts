/**
 * Financial Calculator
 * Menghitung rasio-rasio keuangan dari data mentah transaksi dan pengeluaran
 */

import type { Transaction, Expense } from "@/lib/types";

export interface FinancialFacts {
  // Raw aggregates
  totalRevenue: number;
  totalCostOfGoods: number;
  totalExpenses: number;
  grossProfit: number;
  netProfit: number;

  // Calculated ratios
  grossProfitMargin: number;
  netProfitMargin: number;
  currentRatio: number;
  expenseRatio: number;
  cashFlowRatio: number;

  // Cash flow data
  totalInflow: number;
  totalOutflow: number;
}

/**
 * Menghitung semua fakta keuangan dari data transaksi dan pengeluaran
 */
export function calculateFinancialFacts(
  transactions: Transaction[],
  expenses: Expense[]
): FinancialFacts {
  // Aggregate revenue and costs from transactions
  const totalRevenue = transactions.reduce(
    (sum, t) => sum + Number(t.total_amount),
    0
  );
  const totalCostOfGoods = transactions.reduce(
    (sum, t) => sum + Number(t.total_cost),
    0
  );

  // Aggregate expenses
  const totalExpenses = expenses.reduce(
    (sum, e) => sum + Number(e.amount),
    0
  );

  // Profit calculations
  const grossProfit = totalRevenue - totalCostOfGoods;
  const netProfit = grossProfit - totalExpenses;

  // Ratio calculations (handle division by zero)
  const grossProfitMargin =
    totalRevenue > 0 ? grossProfit / totalRevenue : 0;
  const netProfitMargin =
    totalRevenue > 0 ? netProfit / totalRevenue : 0;

  // Current Ratio: simplified for UMKM
  // Aset lancar (kas masuk) / Kewajiban lancar (biaya yang harus dibayar)
  const totalInflow = totalRevenue;
  const totalOutflow = totalCostOfGoods + totalExpenses;
  const currentRatio = totalOutflow > 0 ? totalInflow / totalOutflow : 999;

  // Expense Ratio: biaya operasional / pendapatan
  const expenseRatio = totalRevenue > 0 ? totalExpenses / totalRevenue : 0;

  // Cash Flow Ratio: arus masuk / arus keluar
  const cashFlowRatio = totalOutflow > 0 ? totalInflow / totalOutflow : 999;

  return {
    totalRevenue,
    totalCostOfGoods,
    totalExpenses,
    grossProfit,
    netProfit,
    grossProfitMargin,
    netProfitMargin,
    currentRatio,
    expenseRatio,
    cashFlowRatio,
    totalInflow,
    totalOutflow,
  };
}

/**
 * Menghitung data arus kas harian untuk chart
 */
export function calculateDailyCashFlow(
  transactions: Transaction[],
  expenses: Expense[],
  days: number = 30
): { date: string; inflow: number; outflow: number }[] {
  const now = new Date();
  const result: { date: string; inflow: number; outflow: number }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];

    const dayInflow = transactions
      .filter((t) => t.created_at.startsWith(dateStr))
      .reduce((sum, t) => sum + Number(t.total_amount), 0);

    const dayOutflow = expenses
      .filter((e) => e.expense_date === dateStr)
      .reduce((sum, e) => sum + Number(e.amount), 0);

    result.push({
      date: dateStr,
      inflow: dayInflow,
      outflow: dayOutflow,
    });
  }

  return result;
}
