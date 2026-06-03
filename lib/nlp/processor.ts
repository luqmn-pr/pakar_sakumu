import { 
  STOCK_KEYWORDS, 
  EXPANSION_KEYWORDS, 
  RECEIVABLE_KEYWORDS,
  COMPETITION_KEYWORDS,
  HR_KEYWORDS,
  NEGATION_WORDS 
} from "./dictionary";
import { stem } from "./stemmer";
import { removeStopwords as swRemove, ind } from "stopword";

export type NLPResult = {
  // NLP Transparency Logs
  originalText: string;
  caseFoldedText: string;
  tokens: string[];
  tokensWithoutStopwords: string[];
  phrases: string[];
  stemmedTokens: string[];
  
  // TF Weighting
  stockScores: { slow: number; fast: number };
  expansionScores: { positive: number; negative: number };
  receivableScore: number;
  competitionScore: number;
  hrScore: number;

  // Final Classification Facts
  kondisiStok: "slow" | "fast" | "unknown";
  rencanaEkspansi: boolean | "unknown";
  masalahPiutang: boolean | "unknown";
  persainganPasar: "ketat" | "unknown";
  masalahSDM: boolean | "unknown";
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
  ...EXPANSION_KEYWORDS.negative,
  ...RECEIVABLE_KEYWORDS.problem,
  ...COMPETITION_KEYWORDS.high,
  ...HR_KEYWORDS.problem
]);
const customStopwords = ind.filter((word) => !IMPORTANT_WORDS.has(word));

/**
 * 1. Case Folding (Lowercasing & Punctuation Removal)
 */
function caseFold(text: string): string {
  let cleanText = text.toLowerCase();
  cleanText = cleanText.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, " ").replace(/\s{2,}/g, " ").trim();
  return cleanText;
}

/**
 * 2. Parsing & Lexical Analysis (Tokenization)
 */
function tokenize(text: string): string[] {
  return text.split(" ");
}

/**
 * 2. Stop-word Removal menggunakan Library 'stopword'
 */
function removeStopwords(tokens: string[]): string[] {
  const cleaned = swRemove(tokens, customStopwords);
  return cleaned.filter(token => token.length > 1);
}

/**
 * 3. Phrase Detection (Bigrams for Negation)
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
      phrases.push(`${tokens[i]}_${tokens[i+1]}`);
      phrases.push(tokens[i]);
      phrases.push(tokens[i+1]);
      skipNext = true;
    } else {
      phrases.push(tokens[i]);
    }
  }
  return phrases.length > 0 ? phrases : [...tokens];
}

/**
 * 4. Stemming
 */
function applyStemming(tokens: string[]): string[] {
  return tokens.map(token => {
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
function classify(stemmedTokens: string[]): Pick<NLPResult, "stockScores" | "expansionScores" | "kondisiStok" | "rencanaEkspansi" | "receivableScore" | "competitionScore" | "hrScore" | "masalahPiutang" | "persainganPasar" | "masalahSDM"> {
  const stockScores = { slow: 0, fast: 0 };
  const expansionScores = { positive: 0, negative: 0 };
  let receivableScore = 0;
  let competitionScore = 0;
  let hrScore = 0;

  for (const token of stemmedTokens) {
    if (STOCK_KEYWORDS.slow.includes(token)) stockScores.slow += 1;
    if (STOCK_KEYWORDS.fast.includes(token)) stockScores.fast += 1;

    if (EXPANSION_KEYWORDS.positive.includes(token)) expansionScores.positive += 1;
    if (EXPANSION_KEYWORDS.negative.includes(token)) expansionScores.negative += 1;

    if (RECEIVABLE_KEYWORDS.problem.includes(token)) receivableScore += 1;
    if (COMPETITION_KEYWORDS.high.includes(token)) competitionScore += 1;
    if (HR_KEYWORDS.problem.includes(token)) hrScore += 1;
  }

  // Stock
  let kondisiStok: "slow" | "fast" | "unknown" = "unknown";
  if (stockScores.slow > stockScores.fast) kondisiStok = "slow";
  else if (stockScores.fast > stockScores.slow) kondisiStok = "fast";
  else if (stockScores.slow > 0 && stockScores.slow === stockScores.fast) kondisiStok = "slow";

  // Expansion
  let rencanaEkspansi: boolean | "unknown" = "unknown";
  if (expansionScores.positive > expansionScores.negative) rencanaEkspansi = true;
  else if (expansionScores.negative > expansionScores.positive) rencanaEkspansi = false;
  else if (expansionScores.positive > 0 && expansionScores.positive === expansionScores.negative) rencanaEkspansi = false;

  // New Variables
  const masalahPiutang = receivableScore > 0 ? true : "unknown";
  const persainganPasar = competitionScore > 0 ? "ketat" : "unknown";
  const masalahSDM = hrScore > 0 ? true : "unknown";

  return { stockScores, expansionScores, kondisiStok, rencanaEkspansi, receivableScore, competitionScore, hrScore, masalahPiutang, persainganPasar, masalahSDM };
}

/**
 * MAIN PIPELINE
 */
export function processNLP(text: string): NLPResult {
  const originalText = text;
  const caseFoldedText = caseFold(text);
  const tokens = tokenize(caseFoldedText);
  const tokensWithoutStopwords = removeStopwords(tokens);
  const phrases = detectPhrases(tokensWithoutStopwords);
  const stemmedTokens = applyStemming(phrases);
  const classification = classify(stemmedTokens);

  return {
    originalText,
    caseFoldedText,
    tokens,
    tokensWithoutStopwords,
    phrases,
    stemmedTokens,
    ...classification
  };
}
