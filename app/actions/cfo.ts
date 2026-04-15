"use server";

import { createClient } from "@/lib/supabase/server";
import { runCFOEngine } from "@/lib/expert-system/cfo-engine";
import type { CFOPayload, CFODiagnosis } from "@/lib/expert-system/cfo-engine";

// ----------------------------------------------------------------
// Tipe data auto-pull keuangan
// ----------------------------------------------------------------
export type CFOFinancialSnapshot = {
  totalKas: number;
  totalHutang: number;
  trendLaba: "naik" | "turun";
  labaBulanIni: number;
  labaBulanLalu: number;
  pendapatanBulanIni: number;
  totalTransaksiCount: number;
};

// ----------------------------------------------------------------
// Auto-Pull: Hitung Fakta Kuantitatif dari Database
// ----------------------------------------------------------------
export async function getCFOFinancialSnapshot(): Promise<CFOFinancialSnapshot> {
  const supabase = await createClient();

  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split("T")[0];
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    .toISOString()
    .split("T")[0];
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
    .toISOString()
    .split("T")[0];

  // --------------------------------------------------------
  // INTEGRASI DENGAN JURNAL SAK EMKM:
  // Mulai sekarang CFO akan membaca dari journal_entries sebagai
  // Single Source of Truth, bukan lagi tabel terpisah.
  // --------------------------------------------------------
  const { data: journals } = await supabase
    .from("journal_entries")
    .select("direction, amount, debit_account, credit_account, journal_date, classification_label");

  const jList = journals ?? [];

  // Hitung Saldo Kas (Semua entri dimana Debit Kas dikurangi Kredit Kas)
  const totalKasMasuk = jList
    .filter((j) => j.debit_account === "Kas" || j.debit_account.includes("Kas"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  const totalKasKeluar = jList
    .filter((j) => j.credit_account === "Kas" || j.credit_account.includes("Kas"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  const totalKas = totalKasMasuk - totalKasKeluar;

  // Hitung Total Hutang (Semua entri dimana Kredit Hutang dikurangi Debit Hutang)
  const hutangBertambah = jList
    .filter((j) => j.credit_account.includes("Hutang"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  const hutangBerkurang = jList
    .filter((j) => j.debit_account.includes("Hutang"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  const totalHutang = hutangBertambah - hutangBerkurang;

  // Helpers untuk filter waktu
  const isThisMonth = (dateStr: string) => dateStr >= thisMonthStart;
  const isLastMonth = (dateStr: string) => dateStr >= lastMonthStart && dateStr <= lastMonthEnd;

  // Hitung Pendapatan, HPP, Beban BULAN INI
  const pendapatanBulanIni = jList
    .filter((j) => isThisMonth(j.journal_date) && j.credit_account.includes("Pendapatan"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  const hppBulanIni = jList
    .filter((j) => isThisMonth(j.journal_date) && j.debit_account.includes("HPP"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  const biayaBulanIni = jList
    .filter((j) => isThisMonth(j.journal_date) && j.debit_account.includes("Beban"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  
  const labaBulanIni = pendapatanBulanIni - hppBulanIni - biayaBulanIni;

  // Hitung Pendapatan, HPP, Beban BULAN LALU
  const pendapatanBulanLalu = jList
    .filter((j) => isLastMonth(j.journal_date) && j.credit_account.includes("Pendapatan"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  const hppBulanLalu = jList
    .filter((j) => isLastMonth(j.journal_date) && j.debit_account.includes("HPP"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  const biayaBulanLalu = jList
    .filter((j) => isLastMonth(j.journal_date) && j.debit_account.includes("Beban"))
    .reduce((sum, j) => sum + Number(j.amount), 0);
  
  const labaBulanLalu = pendapatanBulanLalu - hppBulanLalu - biayaBulanLalu;

  const trendLaba: "naik" | "turun" = labaBulanIni >= labaBulanLalu ? "naik" : "turun";

  // Ambil transaksi riil untuk sekedar jumlah Trx
  const { count } = await supabase
    .from("transactions")
    .select("*", { count: 'exact', head: true })
    .eq("status", "completed");

  return {
    totalKas,
    totalHutang: Math.max(0, totalHutang), // hindari negatif
    trendLaba,
    labaBulanIni,
    labaBulanLalu,
    pendapatanBulanIni,
    totalTransaksiCount: (count ?? 0) + jList.length,
  };
}

// ----------------------------------------------------------------
// Server Action: Jalankan Analisis CFO (Full Hybrid Forward Chaining)
// Menerima fakta kualitatif dari manajer, gabungkan dengan
// fakta kuantitatif dari DB, lalu jalankan rule engine.
// ----------------------------------------------------------------
export async function runCFOAnalysis(input: {
  kondisiStok: "slow" | "fast";
  rencanaEkspansi: boolean;
}): Promise<CFODiagnosis> {
  // Auto-pull fakta kuantitatif dari database
  const snapshot = await getCFOFinancialSnapshot();

  // Bangun payload lengkap
  const payload: CFOPayload = {
    totalKas: snapshot.totalKas,
    totalHutang: snapshot.totalHutang,
    trendLaba: snapshot.trendLaba,
    kondisiStok: input.kondisiStok,
    rencanaEkspansi: input.rencanaEkspansi,
  };

  // Jalankan Hybrid Forward Chaining
  return runCFOEngine(payload);
}
