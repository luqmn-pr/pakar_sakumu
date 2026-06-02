/**
 * Indonesian Stemmer menggunakan Sastrawi
 * Library ini mengimplementasikan algoritma Nazief-Adriani yang komprehensif.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const sastrawi = require("sastrawijs");
const sastrawiStemmer = new sastrawi.Stemmer();

export function stem(word: string): string {
  // Hanya proses kata dengan panjang lebih dari 3 huruf
  if (word.length <= 3) return word;
  
  return sastrawiStemmer.stem(word);
}
