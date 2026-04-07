/**
 * Knowledge Base - Sistem Pakar Kesehatan Keuangan UMKM
 * Berbasis standar SAK EMKM (Standar Akuntansi Keuangan Entitas Mikro, Kecil, dan Menengah)
 * dan pedoman OJK (Otoritas Jasa Keuangan)
 */

export type HealthStatus = "Healthy" | "Warning" | "Critical";

export interface RuleCondition {
  metric: string;
  operator: "<" | "<=" | ">" | ">=" | "==" | "between";
  value: number;
  value2?: number; // for "between"
}

export interface Rule {
  id: number;
  name: string;
  category: string;
  conditions: RuleCondition[];
  conclusion: {
    status: HealthStatus;
    weight: number; // 1-10, importance weight
  };
  recommendation: string;
  explanation: string;
}

/**
 * Knowledge Base Rules
 * Berdasarkan:
 * - SAK EMKM untuk standar pelaporan keuangan UMKM
 * - Pedoman OJK untuk rasio keuangan sehat
 * - Best practices manajemen keuangan UMKM
 */
export const RULES: Rule[] = [
  // ============================================
  // CURRENT RATIO RULES
  // ============================================
  {
    id: 1,
    name: "Current Ratio Kritis",
    category: "Likuiditas",
    conditions: [{ metric: "currentRatio", operator: "<", value: 1.0 }],
    conclusion: { status: "Critical", weight: 10 },
    recommendation:
      "Segera lakukan injeksi modal atau kurangi kewajiban jangka pendek. Pertimbangkan negosiasi ulang tenor hutang dengan pemasok.",
    explanation:
      "Current Ratio di bawah 1.0 menunjukkan aset lancar tidak mampu menutupi kewajiban jangka pendek. Berdasarkan standar SAK EMKM, ini mengindikasikan risiko likuiditas yang serius.",
  },
  {
    id: 2,
    name: "Current Ratio Peringatan",
    category: "Likuiditas",
    conditions: [
      { metric: "currentRatio", operator: ">=", value: 1.0 },
      { metric: "currentRatio", operator: "<", value: 1.5 },
    ],
    conclusion: { status: "Warning", weight: 7 },
    recommendation:
      "Tingkatkan cadangan kas dengan meningkatkan penjualan atau mengurangi pengeluaran yang tidak esensial. Monitor arus kas mingguan.",
    explanation:
      "Current Ratio antara 1.0-1.5 masih dalam zona waspada. Meskipun kewajiban masih tertutupi, bantalan keamanan keuangan masih tipis.",
  },
  {
    id: 3,
    name: "Current Ratio Sehat",
    category: "Likuiditas",
    conditions: [{ metric: "currentRatio", operator: ">=", value: 1.5 }],
    conclusion: { status: "Healthy", weight: 8 },
    recommendation:
      "Pertahankan rasio likuiditas saat ini. Pertimbangkan untuk menginvestasikan kelebihan kas ke perluasan usaha.",
    explanation:
      "Current Ratio di atas 1.5 menunjukkan likuiditas yang baik sesuai standar OJK. Usaha memiliki bantalan yang cukup untuk memenuhi kewajiban jangka pendek.",
  },

  // ============================================
  // GROSS PROFIT MARGIN RULES
  // ============================================
  {
    id: 4,
    name: "Margin Laba Kotor Kritis",
    category: "Profitabilitas",
    conditions: [{ metric: "grossProfitMargin", operator: "<", value: 0.2 }],
    conclusion: { status: "Critical", weight: 9 },
    recommendation:
      "Evaluasi ulang strategi harga jual. Negosiasikan harga beli dengan pemasok atau cari alternatif pemasok yang lebih murah. Pertimbangkan menghentikan produk dengan margin rendah.",
    explanation:
      "Margin Laba Kotor di bawah 20% sangat rendah untuk UMKM. Berdasarkan pedoman OJK, margin ini tidak cukup untuk menutupi biaya operasional dan menghasilkan laba bersih yang memadai.",
  },
  {
    id: 5,
    name: "Margin Laba Kotor Peringatan",
    category: "Profitabilitas",
    conditions: [
      { metric: "grossProfitMargin", operator: ">=", value: 0.2 },
      { metric: "grossProfitMargin", operator: "<", value: 0.4 },
    ],
    conclusion: { status: "Warning", weight: 6 },
    recommendation:
      "Optimalkan mix produk dengan memprioritaskan produk bermargin tinggi. Pertimbangkan value-added service untuk meningkatkan margin.",
    explanation:
      "Margin Laba Kotor 20-40% berada di zona moderat. Ada ruang untuk perbaikan melalui efisiensi pembelian dan strategi harga.",
  },
  {
    id: 6,
    name: "Margin Laba Kotor Sehat",
    category: "Profitabilitas",
    conditions: [{ metric: "grossProfitMargin", operator: ">=", value: 0.4 }],
    conclusion: { status: "Healthy", weight: 7 },
    recommendation:
      "Margin laba kotor sudah baik. Fokuskan pada peningkatan volume penjualan dan ekspansi pasar.",
    explanation:
      "Margin Laba Kotor di atas 40% menunjukkan strategi harga dan efisiensi pembelian yang baik sesuai tolak ukur SAK EMKM.",
  },

  // ============================================
  // NET PROFIT MARGIN RULES
  // ============================================
  {
    id: 7,
    name: "Margin Laba Bersih Kritis",
    category: "Profitabilitas",
    conditions: [{ metric: "netProfitMargin", operator: "<", value: 0.02 }],
    conclusion: { status: "Critical", weight: 9 },
    recommendation:
      "Lakukan evaluasi menyeluruh terhadap semua pos pengeluaran. Pangkas biaya operasional yang tidak efisien. Jika laba bersih negatif, segera buat rencana penghematan darurat.",
    explanation:
      "Margin Laba Bersih di bawah 2% (atau negatif) menunjukkan usaha hampir tidak menghasilkan keuntungan setelah semua biaya. Menurut standar OJK, ini adalah kondisi yang memerlukan intervensi segera.",
  },
  {
    id: 8,
    name: "Margin Laba Bersih Peringatan",
    category: "Profitabilitas",
    conditions: [
      { metric: "netProfitMargin", operator: ">=", value: 0.02 },
      { metric: "netProfitMargin", operator: "<", value: 0.1 },
    ],
    conclusion: { status: "Warning", weight: 6 },
    recommendation:
      "Identifikasi dan kurangi biaya operasional yang berlebihan. Optimalkan penggunaan sumber daya dan pertimbangkan otomatisasi proses.",
    explanation:
      "Margin Laba Bersih 2-10% masih di bawah rata-rata ideal UMKM. Perlu peningkatan efisiensi operasional.",
  },
  {
    id: 9,
    name: "Margin Laba Bersih Sehat",
    category: "Profitabilitas",
    conditions: [{ metric: "netProfitMargin", operator: ">=", value: 0.1 }],
    conclusion: { status: "Healthy", weight: 7 },
    recommendation:
      "Laba bersih sudah memadai. Alokasikan sebagian untuk dana cadangan dan reinvestasi pengembangan usaha.",
    explanation:
      "Margin Laba Bersih di atas 10% menunjukkan efisiensi operasional yang baik dan kemampuan menghasilkan keuntungan yang memadai.",
  },

  // ============================================
  // EXPENSE RATIO RULES
  // ============================================
  {
    id: 10,
    name: "Rasio Beban Operasional Kritis",
    category: "Efisiensi",
    conditions: [{ metric: "expenseRatio", operator: ">", value: 0.8 }],
    conclusion: { status: "Critical", weight: 8 },
    recommendation:
      "Beban operasional terlalu tinggi! Segera identifikasi pos-pos pengeluaran terbesar dan lakukan penghematan. Pertimbangkan renegosiasi sewa, efisiensi penggunaan utilitas, dan optimasi tenaga kerja.",
    explanation:
      "Rasio Beban Operasional di atas 80% dari pendapatan menunjukkan sebagian besar pendapatan terserap oleh biaya operasional, menyisakan sangat sedikit untuk laba.",
  },
  {
    id: 11,
    name: "Rasio Beban Operasional Peringatan",
    category: "Efisiensi",
    conditions: [
      { metric: "expenseRatio", operator: ">", value: 0.5 },
      { metric: "expenseRatio", operator: "<=", value: 0.8 },
    ],
    conclusion: { status: "Warning", weight: 5 },
    recommendation:
      "Lakukan review berkala terhadap semua pos pengeluaran. Prioritaskan pengeluaran yang memberikan dampak langsung pada pendapatan.",
    explanation:
      "Rasio Beban Operasional 50-80% berada di zona moderat. Masih ada ruang untuk efisiensi pengeluaran.",
  },
  {
    id: 12,
    name: "Rasio Beban Operasional Sehat",
    category: "Efisiensi",
    conditions: [{ metric: "expenseRatio", operator: "<=", value: 0.5 }],
    conclusion: { status: "Healthy", weight: 6 },
    recommendation:
      "Efisiensi operasional sudah baik. Pertahankan disiplin pengelolaan biaya saat ini.",
    explanation:
      "Rasio Beban Operasional di bawah 50% menunjukkan efisiensi pengelolaan biaya yang sangat baik.",
  },

  // ============================================
  // CASH FLOW RULES
  // ============================================
  {
    id: 13,
    name: "Arus Kas Negatif",
    category: "Arus Kas",
    conditions: [{ metric: "cashFlowRatio", operator: "<", value: 1.0 }],
    conclusion: { status: "Critical", weight: 10 },
    recommendation:
      "Arus kas keluar melebihi arus kas masuk! Segera percepat penagihan piutang, tunda pembelian yang tidak mendesak, dan pertimbangkan jalur pembiayaan darurat.",
    explanation:
      "Rasio arus kas di bawah 1.0 menandakan usaha mengeluarkan lebih banyak uang daripada yang masuk. Menurut pedoman OJK, ini adalah sinyal darurat keuangan.",
  },
  {
    id: 14,
    name: "Arus Kas Ketat",
    category: "Arus Kas",
    conditions: [
      { metric: "cashFlowRatio", operator: ">=", value: 1.0 },
      { metric: "cashFlowRatio", operator: "<", value: 1.2 },
    ],
    conclusion: { status: "Warning", weight: 7 },
    recommendation:
      "Arus kas masih positif tapi tipis. Buat perencanaan kas mingguan dan siapkan buffer kas minimal untuk 2 minggu operasional.",
    explanation:
      "Rasio arus kas 1.0-1.2 menunjukkan arus kas positif namun dengan bantalan yang sangat tipis.",
  },
  {
    id: 15,
    name: "Arus Kas Sehat",
    category: "Arus Kas",
    conditions: [{ metric: "cashFlowRatio", operator: ">=", value: 1.2 }],
    conclusion: { status: "Healthy", weight: 8 },
    recommendation:
      "Arus kas dalam kondisi baik. Manfaatkan surplus kas untuk membentuk dana darurat usaha atau investasi pengembangan.",
    explanation:
      "Rasio arus kas di atas 1.2 menunjukkan kondisi arus kas yang sehat dengan surplus yang memadai.",
  },
];

/**
 * Get all unique categories from rules
 */
export function getRuleCategories(): string[] {
  return [...new Set(RULES.map((r) => r.category))];
}
