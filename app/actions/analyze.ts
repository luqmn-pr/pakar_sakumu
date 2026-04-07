"use server";

import { createClient } from "@/lib/supabase/server";
import { runInferenceEngine } from "@/lib/expert-system/inference-engine";
import { calculateDailyCashFlow } from "@/lib/expert-system/financial-calculator";
import { revalidatePath } from "next/cache";

export async function analyzeFinancialHealth(periodDays: number = 30) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Calculate period dates
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - periodDays);

  // Fetch transactions for the period
  const { data: transactions, error: txError } = await supabase
    .from("transactions")
    .select("*")
    .gte("created_at", startDate.toISOString())
    .lte("created_at", endDate.toISOString());

  if (txError) throw txError;

  // Fetch expenses for the period
  const { data: expenses, error: expError } = await supabase
    .from("expenses")
    .select("*")
    .gte("expense_date", startDate.toISOString().split("T")[0])
    .lte("expense_date", endDate.toISOString().split("T")[0]);

  if (expError) throw expError;

  // Run inference engine
  const analysis = runInferenceEngine(transactions || [], expenses || []);

  // Calculate daily cash flow for charts
  const dailyCashFlow = calculateDailyCashFlow(
    transactions || [],
    expenses || [],
    periodDays
  );

  // Cache the report
  const { error: reportError } = await supabase.from("financial_reports").insert({
    user_id: user.id,
    period_start: startDate.toISOString().split("T")[0],
    period_end: endDate.toISOString().split("T")[0],
    total_revenue: analysis.facts.totalRevenue,
    total_cost_of_goods: analysis.facts.totalCostOfGoods,
    total_expenses: analysis.facts.totalExpenses,
    gross_profit: analysis.facts.grossProfit,
    net_profit: analysis.facts.netProfit,
    gross_profit_margin: analysis.facts.grossProfitMargin,
    net_profit_margin: analysis.facts.netProfitMargin,
    current_ratio: analysis.facts.currentRatio,
    expense_ratio: analysis.facts.expenseRatio,
    health_status: analysis.overallStatus,
    recommendations: analysis.recommendations,
    triggered_rules: analysis.triggeredRules,
  });

  // Don't throw on cache error, analysis still valid
  if (reportError) {
    console.error("Failed to cache report:", reportError);
  }

  revalidatePath("/overview");

  return {
    analysis,
    dailyCashFlow,
  };
}

export async function getLatestReport() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("financial_reports")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  return data;
}
