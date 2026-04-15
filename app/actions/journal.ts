"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { classifyJournal } from "@/lib/expert-system/journal-engine";
import type { SmartFormPayload, JournalEntry } from "@/lib/types";

/**
 * Jalankan Forward Chaining, lalu simpan hasil jurnal ke Supabase.
 * Mengembalikan JournalClassification agar front-end bisa preview.
 */
export async function classifyAndSaveJournal(payload: SmartFormPayload) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Forward Chaining — jalankan rule engine
  const classification = classifyJournal(payload);

  // Simpan entri utama ke database
  const { error } = await supabase.from("journal_entries").insert({
    user_id: user.id,
    direction: payload.direction,
    sub_category: payload.subCategory,
    description: payload.notes ?? null,
    amount: payload.amount,
    classification_label: classification.label,
    debit_account: classification.debitAccount,
    credit_account: classification.creditAccount,
    trigger_hpp: classification.triggerHpp,
    trigger_stock_revert: classification.triggerStockRevert,
    journal_date: payload.journalDate,
  });

  if (error) throw error;

  revalidatePath("/journal");
  return classification;
}

/**
 * Ambil semua entri jurnal milik user yang sedang login,
 * diurutkan berdasarkan tanggal terbaru.
 */
export async function getJournalEntries(): Promise<JournalEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("journal_entries")
    .select("*")
    .order("journal_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as JournalEntry[];
}

/**
 * Hapus satu entri jurnal berdasarkan ID.
 */
export async function deleteJournalEntry(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("journal_entries")
    .delete()
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/journal");
}
