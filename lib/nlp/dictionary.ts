/**
 * Dictionary untuk NLP Sistem Pakar
 * Berisi Stopwords (kata buangan) dan Keywords (kata kunci berbobot).
 */

// Stopwords kini menggunakan library eksternal 'stopword'

// Kata kunci untuk deteksi sentimen stok: 'slow' (menumpuk) vs 'fast' (cepat habis)
// Semua keywords harus dalam bentuk kata dasar (stemmed)
export const STOCK_KEYWORDS = {
  slow: ["tumpuk", "sisa", "lambat", "sepi", "lama", "banyak", "penuh", "gudang", "susah"],
  fast: ["laku", "cepat", "habis", "ramai", "kurang", "sedikit", "laris", "kosong"]
};

// Kata kunci untuk deteksi rencana ekspansi: 'true' (ada) vs 'false' (tidak)
// Mengandung kata dan frasa
export const EXPANSION_KEYWORDS = {
  positive: [
    "ekspansi", "ekspans", "cabang", "buka", "tambah", "luas", "sewa", "beli", 
    "gedung", "tempat", "rencana", "encana", "investasi"
  ],
  negative: [
    "tunda", "batal", "tutup", "jangan", "henti", "kurang", "susut", "kecil"
  ]
};

// 1. Kata kunci untuk deteksi Masalah Piutang (SAK EMKM Bab 9: Aset Keuangan)
export const RECEIVABLE_KEYWORDS = {
  problem: ["piutang", "hutang", "kasbon", "telat", "tunggak", "nunggak", "macet", "tagih", "janji"]
};

// 2. Kata kunci untuk deteksi Persaingan Pasar (SAK EMKM Bab 14: Pendapatan)
export const COMPETITION_KEYWORDS = {
  high: ["saing", "kompetitor", "kompetisi", "sepi", "banting", "hancur", "turun", "kalah", "promo", "iklan"]
};

// 3. Kata kunci untuk deteksi Masalah Karyawan / SDM (Beban Karyawan)
export const HR_KEYWORDS = {
  problem: ["karyawan", "pegawai", "orang", "resign", "berhenti", "keluar", "gaji", "demo", "susah", "malas"]
};

// Kata penanda negasi (untuk mendeteksi frasa "tidak_ada", "belum_ekspansi", dsb)
export const NEGATION_WORDS = new Set([
  "tidak", "tak", "tiada", "bukan", "belum", "jangan", "kurang", "enggak", "gak", "ga", "tdk"
]);
