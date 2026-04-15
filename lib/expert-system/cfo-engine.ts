/**
 * Virtual CFO Engine — Hybrid Forward Chaining
 *
 * Menggabungkan Fakta Kuantitatif (dari database) dengan
 * Fakta Kualitatif (input manajer) untuk menghasilkan
 * Diagnosis Kesehatan Bisnis dan Saran Strategis.
 *
 * Berdasarkan blueprint Mermaid di request.md (Fase 2).
 */

// ----------------------------------------------------------------
// Tipe Input — Payload dari form manajer + data auto-pull
// ----------------------------------------------------------------
export type CFOPayload = {
  // Fakta Kuantitatif (Auto-Pull)
  totalKas: number;          // Total saldo kas masuk - keluar
  totalHutang: number;       // Total hutang jatuh tempo
  trendLaba: "naik" | "turun"; // Perbandingan laba bulan ini vs bulan lalu

  // Fakta Kualitatif (Input Manajer)
  kondisiStok: "slow" | "fast"; // Perputaran stok
  rencanaEkspansi: boolean;     // Ada rencana ekspansi
};

// ----------------------------------------------------------------
// Tipe Output Diagnosis
// ----------------------------------------------------------------
export type DiagnosisLevel =
  | "KRITIS"
  | "WASPADA"
  | "SEHAT"
  | "EKSPANSI";

export type ProfitStatus = "INEFISIENSI" | "PROFIT_OPTIMAL" | "NETRAL";

export type CFODiagnosis = {
  // Diagnosis Likuiditas & Stok (Primary)
  primaryStatus: DiagnosisLevel;
  primaryLabel: string;          // Human-readable label dengan emoji
  primaryDescription: string;    // Penjelasan singkat
  primaryRecommendation: string; // Saran strategis utama

  // Diagnosis Profitabilitas (Secondary)
  profitStatus: ProfitStatus;
  profitLabel: string;
  profitRecommendation: string;

  // Fakta yang terpicu (untuk transparansi AI)
  triggeredFacts: string[];

  // Metadata
  analyzedAt: string;
};

// ----------------------------------------------------------------
// Peta Fakta — derivasi dari payload ke boolean (F1–F8)
// ----------------------------------------------------------------
type Facts = {
  F1: boolean; // Kas < Hutang
  F2: boolean; // Kas >= Hutang
  F3: boolean; // Trend Laba Turun
  F4: boolean; // Trend Laba Naik
  F5: boolean; // Stok Menumpuk (Slow Moving)
  F6: boolean; // Stok Cepat Habis (Fast Moving)
  F7: boolean; // Ada Rencana Ekspansi
  F8: boolean; // Tidak Ada Rencana Ekspansi
};

function deriveFacts(payload: CFOPayload): Facts {
  return {
    F1: payload.totalKas < payload.totalHutang,
    F2: payload.totalKas >= payload.totalHutang,
    F3: payload.trendLaba === "turun",
    F4: payload.trendLaba === "naik",
    F5: payload.kondisiStok === "slow",
    F6: payload.kondisiStok === "fast",
    F7: payload.rencanaEkspansi === true,
    F8: payload.rencanaEkspansi === false,
  };
}

// ----------------------------------------------------------------
// FORWARD CHAINING — Diagnosis Likuiditas & Stok (Primary)
// Rule diprioritaskan dari paling kritis ke paling sehat.
// ----------------------------------------------------------------
function diagnoseLiquidityStock(f: Facts): {
  status: DiagnosisLevel;
  label: string;
  description: string;
  recommendation: string;
  triggeredFacts: string[];
} {
  // Rule 1: IF F1 AND F5 → KRITIS
  if (f.F1 && f.F5) {
    return {
      status: "KRITIS",
      label: "KRITIS — Risiko Gagal Bayar",
      description:
        "Kas lebih kecil dari hutang jatuh tempo, ditambah stok barang menumpuk tidak terjual. Kondisi ini sangat berbahaya karena toko tidak punya cukup kas untuk membayar kewajiban.",
      recommendation:
        "Buat Promo Cuci Gudang segera untuk mencairkan stok menjadi kas. Tunda semua pembelian aset dan restock barang baru. Prioritas utama: bayar hutang jatuh tempo dahulu.",
      triggeredFacts: ["F1 (Kas < Hutang)", "F5 (Stok Menumpuk)"],
    };
  }

  // Rule 2: IF F2 AND F5 → WASPADA
  if (f.F2 && f.F5) {
    return {
      status: "WASPADA",
      label: "WASPADA — Modal Terjebak di Stok",
      description:
        "Kas masih lebih besar dari hutang (aman), namun banyak modal yang 'terkunci' dalam bentuk stok barang yang lambat terjual. Ini berpotensi menjadi masalah likuiditas jika tidak ditangani.",
      recommendation:
        "Hentikan sementara restock barang baru. Evaluasi strategi marketing dan buat bundling produk untuk menghabiskan stok lama. Pertimbangkan diskon bertahap.",
      triggeredFacts: ["F2 (Kas >= Hutang)", "F5 (Stok Menumpuk)"],
    };
  }

  // Rule 4: IF F2 AND F6 AND F7 → SIAP EKSPANSI (cek dulu sebelum Sehat & Stabil)
  if (f.F2 && f.F6 && f.F7) {
    return {
      status: "EKSPANSI",
      label: "SIAP EKSPANSI",
      description:
        "Kondisi keuangan sangat baik: kas melebihi hutang, stok berputar cepat, dan Anda sudah merencanakan ekspansi. Semua indikator mendukung pertumbuhan.",
      recommendation:
        "Keuangan Mendukung. Aman untuk mengajukan Kredit KUR atau membeli aset baru. Pastikan rencana ekspansi sudah tertulis dengan proyeksi balik modal yang realistis.",
      triggeredFacts: [
        "F2 (Kas >= Hutang)",
        "F6 (Stok Fast Moving)",
        "F7 (Rencana Ekspansi)",
      ],
    };
  }

  // Rule 3: IF F2 AND F6 AND F8 → SEHAT & STABIL
  if (f.F2 && f.F6 && f.F8) {
    return {
      status: "SEHAT",
      label: "SEHAT & STABIL",
      description:
        "Kondisi keuangan toko baik dan stabil. Kas melebihi hutang, stok berputar cepat, dan tidak ada rencana pengeluaran besar. Pertahankan kondisi ini.",
      recommendation:
        "Pertahankan arus kas dan disiplin keuangan yang ada. Alokasikan sebagian surplus ke Dana Darurat Usaha (minimal 3 bulan biaya operasional). Mulai pertimbangkan investasi jangka panjang.",
      triggeredFacts: [
        "F2 (Kas >= Hutang)",
        "F6 (Stok Fast Moving)",
        "F8 (Tidak Ada Ekspansi)",
      ],
    };
  }

  // Catch-all: kondisi tidak terdefinisi (edge case)
  return {
    status: "WASPADA",
    label: "PERLU EVALUASI",
    description:
      "Terdapat kombinasi kondisi yang tidak biasa. Disarankan untuk melakukan audit keuangan menyeluruh.",
    recommendation:
      "Konsultasikan kondisi keuangan dengan akuntan atau konsultan bisnis UMKM.",
    triggeredFacts: [],
  };
}

// ----------------------------------------------------------------
// FORWARD CHAINING — Diagnosis Profitabilitas (Secondary)
// ----------------------------------------------------------------
function diagnoseProfitability(f: Facts): {
  status: ProfitStatus;
  label: string;
  recommendation: string;
} {
  // Rule 5: IF F1 AND F3 → INEFISIENSI
  if (f.F1 && f.F3) {
    return {
      status: "INEFISIENSI",
      label: "Profitabilitas: Inefisiensi Terdeteksi",
      recommendation:
        "Audit Pengeluaran Kasir segera. Tekan beban habis pakai yang tidak esensial. Review harga pokok dan margin produk — ada kemungkinan menjual di bawah harga modal.",
    };
  }

  // Rule 6: IF F2 AND F4 → PROFIT OPTIMAL
  if (f.F2 && f.F4) {
    return {
      status: "PROFIT_OPTIMAL",
      label: "Profitabilitas: Profit Optimal",
      recommendation:
        "Pertahankan efisiensi biaya operasional yang ada. Fokuskan energi untuk meningkatkan skala penjualan (bukan hanya margin) agar profit absolut tumbuh signifikan.",
    };
  }

  // Netral: tidak ada sinyal kuat
  return {
    status: "NETRAL",
    label: "Profitabilitas: Data Netral",
    recommendation:
      "Pantau tren laba secara rutin minimal 3 bulan ke depan untuk melihat pola yang lebih jelas.",
  };
}

// ----------------------------------------------------------------
// MAIN ENTRY POINT — Jalankan Hybrid Forward Chaining
// ----------------------------------------------------------------
export function runCFOEngine(payload: CFOPayload): CFODiagnosis {
  // Step 1: Derivasi semua fakta dari payload
  const facts = deriveFacts(payload);

  // Step 2: Forward Chaining — Likuiditas & Stok (Primary)
  const primary = diagnoseLiquidityStock(facts);

  // Step 3: Forward Chaining — Profitabilitas (Secondary)
  const profit = diagnoseProfitability(facts);

  // Step 4: Gabungkan semua triggered facts
  const allTriggeredFacts = [
    ...primary.triggeredFacts,
    ...(profit.status !== "NETRAL"
      ? [
          facts.F3 ? "F3 (Trend Laba Turun)" : "F4 (Trend Laba Naik)",
        ]
      : []),
  ];

  return {
    primaryStatus: primary.status,
    primaryLabel: primary.label,
    primaryDescription: primary.description,
    primaryRecommendation: primary.recommendation,
    profitStatus: profit.status,
    profitLabel: profit.label,
    profitRecommendation: profit.recommendation,
    triggeredFacts: allTriggeredFacts,
    analyzedAt: new Date().toISOString(),
  };
}

// ----------------------------------------------------------------
// Helper: Warna dan style per status untuk UI
// ----------------------------------------------------------------
export const STATUS_CONFIG = {
  KRITIS: {
    bg: "bg-red-500/10 dark:bg-red-500/15",
    border: "border-red-500/40",
    text: "text-red-700 dark:text-red-400",
    badge: "bg-red-500/20 text-red-700 border-red-500/30",
    ring: "ring-red-500/30",
  },
  WASPADA: {
    bg: "bg-amber-500/10 dark:bg-amber-500/15",
    border: "border-amber-500/40",
    text: "text-amber-700 dark:text-amber-400",
    badge: "bg-amber-500/20 text-amber-700 border-amber-500/30",
    ring: "ring-amber-500/30",
  },
  SEHAT: {
    bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    border: "border-emerald-500/40",
    text: "text-emerald-700 dark:text-emerald-400",
    badge: "bg-emerald-500/20 text-emerald-700 border-emerald-500/30",
    ring: "ring-emerald-500/30",
  },
  EKSPANSI: {
    bg: "bg-blue-500/10 dark:bg-blue-500/15",
    border: "border-blue-500/40",
    text: "text-blue-700 dark:text-blue-400",
    badge: "bg-blue-500/20 text-blue-700 border-blue-500/30",
    ring: "ring-blue-500/30",
  },
} satisfies Record<DiagnosisLevel, object>;

export const PROFIT_STATUS_CONFIG = {
  INEFISIENSI: {
    text: "text-red-600",
    bg: "bg-red-500/10",
  },
  PROFIT_OPTIMAL: {
    text: "text-emerald-600",
    bg: "bg-emerald-500/10",
  },
  NETRAL: {
    text: "text-muted-foreground",
    bg: "bg-muted/50",
  },
} satisfies Record<ProfitStatus, object>;
