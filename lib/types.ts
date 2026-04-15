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

// ============================================================
// JOURNAL / EXPERT SYSTEM (SAK EMKM) TYPES
// ============================================================

/** Arah transaksi — pilihan utama pada Smart Form */
export type TransactionDirection = "income" | "expense" | "return";

/** Sub-kategori untuk arah "Uang Masuk" */
export type IncomeSource =
  | "penjualan_barang"
  | "penjualan_jasa"
  | "pelunasan_kasbon"
  | "titipan_dp"
  | "modal_pemilik"
  | "pinjaman_bank"
  | "lainnya";

/** Sub-kategori untuk arah "Uang Keluar" */
export type ExpensePurpose =
  | "beli_stok"
  | "operasional"
  | "beli_aset"
  | "prive"
  | "lainnya";

/** Sub-kategori untuk arah "Retur / Batal" */
export type ReturnType = "retur_penjualan";

/** Payload dari Smart Form yang dikirim ke server action */
export type SmartFormPayload = {
  direction: TransactionDirection;
  subCategory: IncomeSource | ExpensePurpose | ReturnType | string;
  amount: number;
  notes?: string;
  journalDate: string;
};

/** Satu baris jurnal (debit atau kredit) */
export type JournalLine = {
  account: string;        // Nama akun (misal: "Kas", "Pendapatan Usaha")
  type: "debit" | "credit";
  amount: number;
};

/** Hasil klasifikasi Forward Chaining */
export type JournalClassification = {
  label: string;           // Label SAK EMKM (misal: "Pendapatan Usaha")
  debitAccount: string;
  creditAccount: string;
  triggerHpp: boolean;     // apakah perlu catat HPP otomatis
  triggerStockRevert: boolean; // apakah perlu balik stok otomatis
  lines: JournalLine[];    // semua baris jurnal (termasuk trigger)
};

/** Data jurnal tersimpan di database */
export type JournalEntry = {
  id: string;
  user_id: string;
  direction: TransactionDirection;
  sub_category: string;
  description: string | null;
  amount: number;
  classification_label: string;
  debit_account: string;
  credit_account: string;
  trigger_hpp: boolean;
  trigger_stock_revert: boolean;
  journal_date: string;
  created_at: string;
};
