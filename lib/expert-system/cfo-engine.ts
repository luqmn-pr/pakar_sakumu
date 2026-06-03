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
  masalahPiutang: boolean;
  persainganPasar: "ketat" | "aman";
  masalahSDM: boolean;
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
// Peta Fakta — derivasi dari payload ke boolean (F1–F11)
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
  F9: boolean; // Masalah Piutang (SAK EMKM Aset Keuangan)
  F10: boolean; // Persaingan Ketat (SAK EMKM Pendapatan)
  F11: boolean; // Masalah SDM (SAK EMKM Beban)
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
    F9: payload.masalahPiutang === true,
    F10: payload.persainganPasar === "ketat",
    F11: payload.masalahSDM === true,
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

  // Rule Baru (NLP - SAK EMKM Bab 9): IF Kas Aman TAPI Piutang Macet → WASPADA
  if (f.F2 && f.F9) {
    return {
      status: "WASPADA",
      label: "WASPADA — Kolektibilitas Piutang",
      description:
        "Kas saat ini aman, namun Anda melaporkan adanya masalah piutang/kasbon macet (SAK EMKM Bab 9: Penurunan Nilai Aset Keuangan). Jika dibiarkan, arus kas riil Anda bisa tersendat.",
      recommendation:
        "Segera lakukan penagihan agresif (Follow-up Piutang). Pertimbangkan untuk menghentikan sementara fasilitas kasbon bagi pelanggan yang menunggak.",
      triggeredFacts: ["F2 (Kas >= Hutang)", "F9 (Masalah Piutang)"],
    };
  }

  // Rule 4: IF F2 AND F6 AND F7 → SIAP EKSPANSI
  if (f.F2 && f.F6 && f.F7) {
    return {
      status: "EKSPANSI",
      label: "SIAP EKSPANSI",
      description:
        "Kondisi keuangan sangat baik: kas melebihi hutang, stok berputar cepat, dan Anda merencanakan ekspansi. Semua indikator mendukung pertumbuhan.",
      recommendation:
        "Aman untuk mengajukan Kredit atau membeli aset baru. Pastikan rencana ekspansi sudah tertulis dengan proyeksi balik modal yang realistis.",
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
        "Alokasikan sebagian surplus ke Dana Darurat Usaha (minimal 3 bulan biaya operasional). Mulai pertimbangkan investasi jangka panjang.",
      triggeredFacts: [
        "F2 (Kas >= Hutang)",
        "F6 (Stok Fast Moving)",
        "F8 (Tidak Ada Ekspansi)",
      ],
    };
  }

  // Catch-all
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
  // Rule Baru (NLP - SAK EMKM Beban/SDM): Laba Turun + Masalah Karyawan
  if (f.F3 && f.F11) {
    return {
      status: "INEFISIENSI",
      label: "Profitabilitas Turun & Isu SDM",
      recommendation:
        "Laba sedang turun dan Anda mengeluhkan masalah Karyawan. Menurut SAK EMKM, Beban Karyawan yang tinggi namun tidak produktif adalah pemborosan. Segera perbaiki manajemen SDM Anda.",
    };
  }

  // Rule Baru (NLP - SAK EMKM Pendapatan): Laba Turun + Persaingan Ketat
  if (f.F3 && f.F10) {
    return {
      status: "INEFISIENSI",
      label: "Profitabilitas Turun & Persaingan Ketat",
      recommendation:
        "Laba turun diduga kuat karena persaingan ketat (SAK EMKM Bab 14: Pendapatan tergerus). Pertimbangkan Inovasi Produk atau peliharalah pelanggan loyal Anda, jangan sekadar ikut perang harga.",
    };
  }

  // Rule 5: IF F1 AND F3 → INEFISIENSI
  if (f.F1 && f.F3) {
    return {
      status: "INEFISIENSI",
      label: "Profitabilitas: Inefisiensi Terdeteksi",
      recommendation:
        "Audit Pengeluaran Kasir segera. Tekan beban habis pakai yang tidak esensial. Review harga pokok dan margin produk.",
    };
  }

  // Rule 6: IF F2 AND F4 → PROFIT OPTIMAL
  if (f.F2 && f.F4) {
    // Tambahan pemanis NLP: jika laba optimal tapi saingan ketat
    if (f.F10) {
      return {
        status: "PROFIT_OPTIMAL",
        label: "Profit Optimal (Di Tengah Persaingan)",
        recommendation:
          "Hebat! Laba Anda naik meskipun persaingan ketat. Pertahankan keunggulan kompetitif (Competitive Advantage) Anda.",
      };
    }
    return {
      status: "PROFIT_OPTIMAL",
      label: "Profitabilitas: Profit Optimal",
      recommendation:
        "Pertahankan efisiensi biaya operasional yang ada. Fokuskan energi untuk meningkatkan skala penjualan.",
    };
  }

  // Netral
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
