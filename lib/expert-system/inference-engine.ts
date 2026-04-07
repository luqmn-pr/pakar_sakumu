/**
 * Inference Engine - Forward Chaining
 * Menjalankan aturan dari knowledge base terhadap fakta keuangan yang telah dihitung
 */

import { RULES, type HealthStatus } from "./knowledge-base";
import {
  calculateFinancialFacts,
  type FinancialFacts,
} from "./financial-calculator";
import type {
  Transaction,
  Expense,
  Recommendation,
  TriggeredRule,
} from "@/lib/types";

export interface AnalysisResult {
  facts: FinancialFacts;
  overallStatus: HealthStatus;
  triggeredRules: TriggeredRule[];
  recommendations: Recommendation[];
  analyzedAt: string;
}

/**
 * Evaluasi satu kondisi terhadap fakta
 */
function evaluateCondition(
  condition: {
    metric: string;
    operator: string;
    value: number;
    value2?: number;
  },
  facts: Record<string, number>,
): boolean {
  const factValue = facts[condition.metric];
  if (factValue === undefined) return false;

  switch (condition.operator) {
    case "<":
      return factValue < condition.value;
    case "<=":
      return factValue <= condition.value;
    case ">":
      return factValue > condition.value;
    case ">=":
      return factValue >= condition.value;
    case "==":
      return factValue === condition.value;
    case "between":
      return (
        factValue >= condition.value &&
        factValue <= (condition.value2 ?? condition.value)
      );
    default:
      return false;
  }
}

/**
 * Forward Chaining Algorithm
 * 1. Ambil data mentah → hitung fakta keuangan
 * 2. Iterasi semua aturan → evaluasi kondisi terhadap fakta
 * 3. Kumpulkan aturan yang terpicu
 * 4. Tentukan status keseluruhan (worst-case weighted)
 * 5. Generate rekomendasi dengan penjelasan
 */
export function runInferenceEngine(
  transactions: Transaction[],
  expenses: Expense[],
): AnalysisResult {
  // Step 1: Calculate financial facts
  const facts = calculateFinancialFacts(transactions, expenses);

  // Convert facts to a flat record for condition evaluation
  const factsRecord: Record<string, number> = {
    currentRatio: facts.currentRatio,
    grossProfitMargin: facts.grossProfitMargin,
    netProfitMargin: facts.netProfitMargin,
    expenseRatio: facts.expenseRatio,
    cashFlowRatio: facts.cashFlowRatio,
    totalRevenue: facts.totalRevenue,
    totalExpenses: facts.totalExpenses,
    grossProfit: facts.grossProfit,
    netProfit: facts.netProfit,
  };

  // Step 2 & 3: Forward chaining - evaluate all rules
  const triggeredRules: TriggeredRule[] = [];
  const recommendations: Recommendation[] = [];

  for (const rule of RULES) {
    // All conditions must be true (AND logic)
    const allConditionsMet = rule.conditions.every((condition) =>
      evaluateCondition(condition, factsRecord),
    );

    if (allConditionsMet) {
      triggeredRules.push({
        ruleId: rule.id,
        ruleName: rule.name,
        status: rule.conclusion.status,
        weight: rule.conclusion.weight,
      });

      recommendations.push({
        ruleId: rule.id,
        ruleName: rule.name,
        status: rule.conclusion.status,
        recommendation: rule.recommendation,
        explanation: rule.explanation,
      });
    }
  }

  // Step 4: Determine overall status using weighted scoring
  const overallStatus = determineOverallStatus(triggeredRules);

  return {
    facts,
    overallStatus,
    triggeredRules,
    recommendations,
    analyzedAt: new Date().toISOString(),
  };
}

/**
 * Tentukan status keseluruhan berdasarkan aturan yang terpicu
 * Menggunakan weighted scoring: status terburuk dengan weight tertinggi dominan
 */
function determineOverallStatus(triggeredRules: TriggeredRule[]): HealthStatus {
  if (triggeredRules.length === 0) return "Healthy";

  // If any critical rule with weight >= 8 is triggered, overall is Critical
  const hasCritical = triggeredRules.some(
    (r) => r.status === "Critical" && r.weight >= 8,
  );
  if (hasCritical) return "Critical";

  // If any critical rule (any weight) or multiple warnings
  const criticalCount = triggeredRules.filter(
    (r) => r.status === "Critical",
  ).length;
  const warningCount = triggeredRules.filter(
    (r) => r.status === "Warning",
  ).length;

  if (criticalCount > 0) return "Critical";
  if (warningCount >= 2) return "Warning";
  if (warningCount === 1) return "Warning";

  return "Healthy";
}
