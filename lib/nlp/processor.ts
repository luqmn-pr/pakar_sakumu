import { STOCK_KEYWORDS, EXPANSION_KEYWORDS, NEGATION_WORDS } from "./dictionary";
import { stem } from "./stemmer";
import { removeStopwords as swRemove, ind } from "stopword";

export type NLPResult = {
  // NLP Transparency Logs (untuk dipelajari/didemo)
  originalText: string;
  tokens: string[];
  tokensWithoutStopwords: string[];
  phrases: string[];
  stemmedTokens: string[];
  
  // TF Weighting
  stockScores: { slow: number; fast: number };
  expansionScores: { positive: number; negative: number };

  // Final Classification Facts
  kondisiStok: "slow" | "fast" | "unknown";
  rencanaEkspansi: boolean | "unknown";
};

/**
 * Persiapkan daftar Stopwords dari library, TAPI kecualikan kata-kata penting
 * agar library tidak membuang konteks bisnis.
 */
const IMPORTANT_WORDS = new Set([
  "banyak", "sedikit", "tidak", "belum", "jangan", "kurang", "masih",
  ...STOCK_KEYWORDS.slow,
  ...STOCK_KEYWORDS.fast,
  ...EXPANSION_KEYWORDS.positive,
  ...EXPANSION_KEYWORDS.negative
]);
const customStopwords = ind.filter((word) => !IMPORTANT_WORDS.has(word));

/**
 * 1. Parsing & Lexical Analysis (Tokenization)
 */
function tokenize(text: string): string[] {
  // Ubah ke huruf kecil
  let cleanText = text.toLowerCase();
  // Ganti tanda baca dengan spasi, lalu hapus multiple spasi
  cleanText = cleanText.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, " ").replace(/\s{2,}/g, " ").trim();
  // Pisahkan berdasarkan spasi
  return cleanText.split(" ");
}

/**
 * 2. Stop-word Removal menggunakan Library 'stopword'
 */
function removeStopwords(tokens: string[]): string[] {
  // Hapus stopwords bawaan (yang sudah difilter)
  const cleaned = swRemove(tokens, customStopwords);
  // Tambahan: pastikan token yg tersisa panjangnya lebih dari 1 huruf untuk keamanan
  return cleaned.filter(token => token.length > 1);
}

/**
 * 3. Phrase Detection (Bigrams for Negation)
 * Contoh: ["tidak", "ada", "ekspansi"] -> ["tidak_ada", "tidak_ekspansi", "ada_ekspansi"]
 * Sederhana: gabungkan kata negasi dengan kata setelahnya.
 */
function detectPhrases(tokens: string[]): string[] {
  const phrases: string[] = [];
  let skipNext = false;

  for (let i = 0; i < tokens.length; i++) {
    if (skipNext) {
      skipNext = false;
      continue;
    }

    if (NEGATION_WORDS.has(tokens[i]) && i + 1 < tokens.length) {
      // Buat frasa negasi (contoh: "tidak_buka")
      phrases.push(`${tokens[i]}_${tokens[i+1]}`);
      // Masukkan juga token aslinya just in case
      phrases.push(tokens[i]);
      phrases.push(tokens[i+1]);
      skipNext = true;
    } else {
      phrases.push(tokens[i]);
    }
  }

  // Jika tidak ada perubahan, return array baru
  return phrases.length > 0 ? phrases : [...tokens];
}

/**
 * 4. Stemming
 * Terapkan stemmer ke array kata
 */
function applyStemming(tokens: string[]): string[] {
  return tokens.map(token => {
    // Jangan stem frasa gabungan bergaris bawah
    if (token.includes("_")) {
      const parts = token.split("_");
      return parts.map(p => stem(p)).join("_");
    }
    return stem(token);
  });
}

/**
 * 5. Weighting (Term Frequency) & 6. Indexing/Matching
 */
function classify(stemmedTokens: string[]): Pick<NLPResult, "stockScores" | "expansionScores" | "kondisiStok" | "rencanaEkspansi"> {
  const stockScores = { slow: 0, fast: 0 };
  const expansionScores = { positive: 0, negative: 0 };

  for (const token of stemmedTokens) {
    // Check Stock Keywords
    if (STOCK_KEYWORDS.slow.includes(token)) stockScores.slow += 1;
    if (STOCK_KEYWORDS.fast.includes(token)) stockScores.fast += 1;

    // Check Expansion Keywords
    if (EXPANSION_KEYWORDS.positive.includes(token)) expansionScores.positive += 1;
    if (EXPANSION_KEYWORDS.negative.includes(token)) expansionScores.negative += 1;
  }

  // Determination Logic (Indexing)
  let kondisiStok: "slow" | "fast" | "unknown" = "unknown";
  if (stockScores.slow > stockScores.fast) kondisiStok = "slow";
  else if (stockScores.fast > stockScores.slow) kondisiStok = "fast";
  // Jika seri dan > 0, kita anggap default 'slow' (pessimistic approach)
  else if (stockScores.slow > 0 && stockScores.slow === stockScores.fast) kondisiStok = "slow";

  let rencanaEkspansi: boolean | "unknown" = "unknown";
  if (expansionScores.positive > expansionScores.negative) rencanaEkspansi = true;
  else if (expansionScores.negative > expansionScores.positive) rencanaEkspansi = false;
  else if (expansionScores.positive > 0 && expansionScores.positive === expansionScores.negative) rencanaEkspansi = false;

  return { stockScores, expansionScores, kondisiStok, rencanaEkspansi };
}

/**
 * MAIN PIPELINE
 */
export function processNLP(text: string): NLPResult {
  const originalText = text;
  
  // 1. Parsing & Lexical
  const tokens = tokenize(text);
  
  // 2. Stopwords
  const tokensWithoutStopwords = removeStopwords(tokens);
  
  // 3. Phrase Detection
  const phrases = detectPhrases(tokensWithoutStopwords);
  
  // 4. Stemming & Lemmatization
  const stemmedTokens = applyStemming(phrases);
  
  // 5 & 6. Weighting & Classification
  const classification = classify(stemmedTokens);

  return {
    originalText,
    tokens,
    tokensWithoutStopwords,
    phrases,
    stemmedTokens,
    ...classification
  };
}
