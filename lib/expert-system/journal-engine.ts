/**
 * Journal Forward Chaining Engine — SAK EMKM
 *
 * Mengklasifikasikan fakta input dari kasir (arah transaksi + sub-kategori)
 * menjadi struktur Jurnal Akuntansi standar SAK EMKM (Debit / Kredit).
 *
 * Berdasarkan diagram Mermaid pada request.md.
 */

import type {
  SmartFormPayload,
  JournalClassification,
  JournalLine,
} from "@/lib/types";

// ----------------------------------------------------------------
// Akun-akun SAK EMKM
// ----------------------------------------------------------------
const ACCOUNTS = {
  KAS: "Kas",
  PENDAPATAN_USAHA: "Pendapatan Usaha",
  PENDAPATAN_DIMUKA: "Pendapatan Diterima Dimuka",
  PIUTANG_USAHA: "Piutang Usaha",
  HUTANG_BANK: "Hutang Bank",
  MODAL: "Modal Pemilik",
  PENDAPATAN_LAIN: "Pendapatan Lain-lain",
  PERSEDIAAN: "Persediaan Barang",
  ASET_TETAP: "Aset Tetap",
  BEBAN_OPS: "Beban Operasional",
  BEBAN_LAIN: "Beban Lain-lain",
  PRIVE: "Prive",
  HPP: "Harga Pokok Penjualan (HPP)",
  RETUR_PENJUALAN: "Retur Penjualan",
  AKUMULASI_PENYUSUTAN: "Akumulasi Penyusutan",
} as const;

// ----------------------------------------------------------------
// Helper — bangun baris jurnal
// ----------------------------------------------------------------
function debit(account: string, amount: number): JournalLine {
  return { account, type: "debit", amount };
}
function credit(account: string, amount: number): JournalLine {
  return { account, type: "credit", amount };
}

// ----------------------------------------------------------------
// FORWARD CHAINING — Level 1: Filter Arah
// ----------------------------------------------------------------
export function classifyJournal(
  payload: SmartFormPayload
): JournalClassification {
  const { direction, subCategory, amount } = payload;

  switch (direction) {
    case "income":
      return classifyIncome(subCategory, amount);
    case "expense":
      return classifyExpense(subCategory, amount);
    case "return":
      return classifyReturn(subCategory, amount);
    default:
      throw new Error("Arah transaksi tidak dikenal");
  }
}

// ----------------------------------------------------------------
// FORWARD CHAINING — Subgraph: Penerimaan (Uang Masuk)
// ----------------------------------------------------------------
function classifyIncome(
  source: string,
  amount: number
): JournalClassification {
  switch (source) {
    // F1: Jual Barang → R_Pendapatan + TRIGGER HPP
    case "penjualan_barang":
      return {
        label: "Pendapatan Usaha — Penjualan Barang",
        debitAccount: ACCOUNTS.KAS,
        creditAccount: ACCOUNTS.PENDAPATAN_USAHA,
        triggerHpp: true,        // J_HPP: Db HPP / Cr Persediaan
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.KAS, amount),
          credit(ACCOUNTS.PENDAPATAN_USAHA, amount),
          // Trigger HPP — nominal estimasi (kasir isi nominal penjualan,
          // HPP dicatat terpisah dengan akun yang sesuai)
          debit(ACCOUNTS.HPP, amount),
          credit(ACCOUNTS.PERSEDIAAN, amount),
        ],
      };

    // F2: Jual Jasa → R_Pendapatan (tanpa HPP)
    case "penjualan_jasa":
      return {
        label: "Pendapatan Usaha — Penjualan Jasa",
        debitAccount: ACCOUNTS.KAS,
        creditAccount: ACCOUNTS.PENDAPATAN_USAHA,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.KAS, amount),
          credit(ACCOUNTS.PENDAPATAN_USAHA, amount),
        ],
      };

    // F19: Bayar Kasbon Pelanggan → R_Piutang
    case "pelunasan_kasbon":
      return {
        label: "Pelunasan Piutang Usaha",
        debitAccount: ACCOUNTS.KAS,
        creditAccount: ACCOUNTS.PIUTANG_USAHA,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.KAS, amount),
          credit(ACCOUNTS.PIUTANG_USAHA, amount),
        ],
      };

    // F20: Titip DP / Pre-Order → R_DP
    case "titipan_dp":
      return {
        label: "Pendapatan Diterima Dimuka (DP/Pre-Order)",
        debitAccount: ACCOUNTS.KAS,
        creditAccount: ACCOUNTS.PENDAPATAN_DIMUKA,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.KAS, amount),
          credit(ACCOUNTS.PENDAPATAN_DIMUKA, amount),
        ],
      };

    // F5+F6: Uang Pemilik, Bukan Pinjaman → R_Modal
    case "modal_pemilik":
      return {
        label: "Ekuitas / Modal Pemilik",
        debitAccount: ACCOUNTS.KAS,
        creditAccount: ACCOUNTS.MODAL,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.KAS, amount),
          credit(ACCOUNTS.MODAL, amount),
        ],
      };

    // F3+F4: Pinjaman Bank, Wajib Lunas → R_Hutang
    case "pinjaman_bank":
      return {
        label: "Liabilitas / Hutang Bank",
        debitAccount: ACCOUNTS.KAS,
        creditAccount: ACCOUNTS.HUTANG_BANK,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.KAS, amount),
          credit(ACCOUNTS.HUTANG_BANK, amount),
        ],
      };

    // F_Else_In → R_LainMasuk (catch-all)
    default:
      return {
        label: "Pendapatan Lain-lain",
        debitAccount: ACCOUNTS.KAS,
        creditAccount: ACCOUNTS.PENDAPATAN_LAIN,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.KAS, amount),
          credit(ACCOUNTS.PENDAPATAN_LAIN, amount),
        ],
      };
  }
}

// ----------------------------------------------------------------
// FORWARD CHAINING — Subgraph: Pengeluaran (Uang Keluar)
// ----------------------------------------------------------------
function classifyExpense(
  purpose: string,
  amount: number
): JournalClassification {
  switch (purpose) {
    // F9+F10: Beli Stok, Untuk Dijual → R_Persediaan
    case "beli_stok":
      return {
        label: "Persediaan Barang Dagangan",
        debitAccount: ACCOUNTS.PERSEDIAAN,
        creditAccount: ACCOUNTS.KAS,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.PERSEDIAAN, amount),
          credit(ACCOUNTS.KAS, amount),
        ],
      };

    // F13+F14: Beli Jasa / Barang Habis Pakai → R_Beban
    case "operasional":
      return {
        label: "Beban Operasional",
        debitAccount: ACCOUNTS.BEBAN_OPS,
        creditAccount: ACCOUNTS.KAS,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.BEBAN_OPS, amount),
          credit(ACCOUNTS.KAS, amount),
        ],
      };

    // F11+F12: Beli Fisik, Umur > 1 Tahun → R_Aset
    case "beli_aset":
      return {
        label: "Aset Tetap",
        debitAccount: ACCOUNTS.ASET_TETAP,
        creditAccount: ACCOUNTS.KAS,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.ASET_TETAP, amount),
          credit(ACCOUNTS.KAS, amount),
        ],
      };

    // F7+F8: Untuk Pribadi Bos, Bukan Keperluan Toko → R_Prive
    case "prive":
      return {
        label: "Prive (Pengambilan Pribadi Pemilik)",
        debitAccount: ACCOUNTS.PRIVE,
        creditAccount: ACCOUNTS.KAS,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.PRIVE, amount),
          credit(ACCOUNTS.KAS, amount),
        ],
      };

    // F_Else_Out → R_LainKeluar (catch-all)
    default:
      return {
        label: "Beban Lain-lain",
        debitAccount: ACCOUNTS.BEBAN_LAIN,
        creditAccount: ACCOUNTS.KAS,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.BEBAN_LAIN, amount),
          credit(ACCOUNTS.KAS, amount),
        ],
      };
  }
}

// ----------------------------------------------------------------
// FORWARD CHAINING — Subgraph: Retur & Penyesuaian
// ----------------------------------------------------------------
function classifyReturn(
  returnType: string,
  amount: number
): JournalClassification {
  switch (returnType) {
    // F21+F22: Barang Dikembalikan & Uang Dikembalikan → R_Retur + Trigger Balik Stok
    case "retur_penjualan":
      return {
        label: "Retur Penjualan",
        debitAccount: ACCOUNTS.RETUR_PENJUALAN,
        creditAccount: ACCOUNTS.KAS,
        triggerHpp: false,
        triggerStockRevert: true, // J_BalikStok: Db Persediaan / Cr HPP
        lines: [
          debit(ACCOUNTS.RETUR_PENJUALAN, amount),
          credit(ACCOUNTS.KAS, amount),
          // Trigger Balik Stok otomatis
          debit(ACCOUNTS.PERSEDIAAN, amount),
          credit(ACCOUNTS.HPP, amount),
        ],
      };

    default:
      return {
        label: "Retur / Pembatalan Lain-lain",
        debitAccount: ACCOUNTS.PENDAPATAN_LAIN,
        creditAccount: ACCOUNTS.KAS,
        triggerHpp: false,
        triggerStockRevert: false,
        lines: [
          debit(ACCOUNTS.PENDAPATAN_LAIN, amount),
          credit(ACCOUNTS.KAS, amount),
        ],
      };
  }
}

// ----------------------------------------------------------------
// Human-readable labels untuk UI
// ----------------------------------------------------------------
export const DIRECTION_LABELS: Record<string, string> = {
  income: "Uang Masuk",
  expense: "Uang Keluar",
  return: "Retur / Batal",
};

export const INCOME_SOURCE_OPTIONS = [
  { value: "penjualan_barang", label: "Penjualan Barang Fisik" },
  { value: "penjualan_jasa", label: "Penjualan Jasa" },
  { value: "pelunasan_kasbon", label: "Pelunasan Kasbon (Piutang Pelanggan)" },
  { value: "titipan_dp", label: "Titipan DP / Pre-Order Barang" },
  { value: "modal_pemilik", label: "Suntikan Modal Pemilik" },
  { value: "pinjaman_bank", label: "Pinjaman Bank" },
  { value: "lainnya", label: "Lainnya (Tidak Tahu)" },
] as const;

export const EXPENSE_PURPOSE_OPTIONS = [
  { value: "beli_stok", label: "Beli Stok Barang Dagangan (Untuk dijual lagi)" },
  { value: "operasional", label: "Beli Barang Habis Pakai / Operasional (Tisu, Galon, Listrik)" },
  { value: "beli_aset", label: "Beli Aset > 1 Tahun (Kulkas, Mesin Kasir)" },
  { value: "prive", label: "Diambil Pribadi oleh Pemilik (Prive)" },
  { value: "lainnya", label: "Lainnya (Tidak Tahu)" },
] as const;

export const RETURN_TYPE_OPTIONS = [
  { value: "retur_penjualan", label: "Pelanggan Kembalikan Barang & Toko Kembalikan Uang" },
] as const;
