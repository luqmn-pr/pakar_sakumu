/**
 * Dictionary untuk NLP Sistem Pakar
 * Berisi Stopwords (kata buangan) dan Keywords (kata kunci berbobot).
 */

// Stopwords kini menggunakan library eksternal 'stopword'

// Kata kunci untuk deteksi sentimen stok: 'slow' (menumpuk) vs 'fast' (cepat habis)
// Semua keywords harus dalam bentuk kata dasar (stemmed)
export const STOCK_KEYWORDS = {
  slow: [
    "tumpuk", "sisa", "lambat", "macet", "lama", "tahan", "sepi", "mandek",
    "turun", "kalah", "jelek", "buruk", "lesu", "sulit", "susah", "banyak"
  ],
  fast: [
    "habis", "laku", "laris", "kencang", "cepat", "kosong", "kurang", "ramai",
    "lancar", "naik", "tinggi", "bagus", "baik", "sedikit"
  ]
};

// Kata kunci untuk deteksi rencana ekspansi: 'true' (ada) vs 'false' (tidak)
// Mengandung kata dan frasa
export const EXPANSION_KEYWORDS = {
  positive: [
    "ekspansi", "cabang", "buka", "tambah", "luas", "sewa", "beli", "gedung",
    "ruko", "toko", "baru", "investasi", "modal", "kembang", "renovasi", "rencana"
  ],
  negative: [
    "tidak_ekspansi", "tidak_buka", "tidak_tambah", "tunda_ekspansi", "batal",
    "tutup", "susut", "kecil", "tidak_rencana"
  ]
};

// Kata negasi untuk mendeteksi pembalikan makna (Phrase Detection)
export const NEGATION_WORDS = new Set([
  "tidak", "tak", "tiada", "bukan", "belum", "jangan", "kurang", "enggak", "gak", "ga", "tdk"
]);
