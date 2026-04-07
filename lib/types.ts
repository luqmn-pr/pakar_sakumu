// Database types matching the Supabase schema

export type Product = {
  id: string;
  user_id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost_price: number;
  stock: number;
  unit: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  invoice_number: string;
  total_amount: number;
  total_cost: number;
  payment_method: string;
  status: string;
  notes: string | null;
  created_at: string;
};

export type TransactionItem = {
  id: string;
  transaction_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  cost_price: number;
  subtotal: number;
  created_at: string;
};

export type Expense = {
  id: string;
  user_id: string;
  category: string;
  expense_type: "fixed" | "variable";
  amount: number;
  description: string | null;
  expense_date: string;
  created_at: string;
  updated_at: string;
};

export type FinancialReport = {
  id: string;
  user_id: string;
  period_start: string;
  period_end: string;
  total_revenue: number;
  total_cost_of_goods: number;
  total_expenses: number;
  gross_profit: number;
  net_profit: number;
  gross_profit_margin: number;
  net_profit_margin: number;
  current_ratio: number;
  expense_ratio: number;
  health_status: "Healthy" | "Warning" | "Critical";
  recommendations: Recommendation[];
  triggered_rules: TriggeredRule[];
  created_at: string;
};

export type Recommendation = {
  ruleId: number;
  ruleName: string;
  status: "Healthy" | "Warning" | "Critical";
  recommendation: string;
  explanation: string;
};

export type TriggeredRule = {
  ruleId: number;
  ruleName: string;
  status: "Healthy" | "Warning" | "Critical";
  weight: number;
};

// Cart types for POS
export type CartItem = {
  product: Product;
  quantity: number;
  subtotal: number;
};

export type ExpenseCategory =
  | "Sewa"
  | "Listrik & Air"
  | "Gaji"
  | "Bahan Baku"
  | "Transportasi"
  | "Marketing"
  | "Perlengkapan"
  | "Lainnya";

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Sewa",
  "Listrik & Air",
  "Gaji",
  "Bahan Baku",
  "Transportasi",
  "Marketing",
  "Perlengkapan",
  "Lainnya",
];

export const PRODUCT_CATEGORIES = [
  "Makanan",
  "Minuman",
  "Elektronik",
  "Pakaian",
  "Kesehatan",
  "Perlengkapan",
  "Umum",
] as const;

export const PAYMENT_METHODS = ["Cash", "Transfer", "QRIS"] as const;
