import { Header } from "@/components/layout/header";
import { PageHeader } from "@/components/layout/page-header";
import { ExpertSystemForm } from "@/components/pos/expert-system-form";
import { JournalLedger } from "@/components/pos/journal-ledger";
import { getJournalEntries } from "@/app/actions/journal";
import { connection } from "next/server";
import { Separator } from "@/components/ui/separator";
import { BookOpen, BrainCircuit, AlertTriangle } from "lucide-react";
import type { JournalEntry } from "@/lib/types";

export default async function JournalPage() {
  await connection();

  // Graceful fallback jika tabel journal_entries belum di-migrate
  let entries: JournalEntry[] = [];
  let migrationNeeded = false;
  try {
    entries = await getJournalEntries();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("journal_entries") || msg.includes("PGRST205")) {
      migrationNeeded = true;
    } else {
      throw err; // re-throw jika bukan masalah tabel
    }
  }

  return (
    <>
      <Header title="Jurnal SAK EMKM — Sistem Pakar" />
      <div className="p-6 md:p-8 space-y-8">
        <PageHeader
          title="Jurnal Keuangan SAK EMKM"
          description="Catat transaksi keuangan dengan panduan sistem pakar. Jurnal akuntansi dibuat otomatis menggunakan Forward Chaining."
        />

        {/* Migration Notice */}
        {migrationNeeded && (
          <div className="flex gap-3 rounded-xl border border-amber-400/40 bg-amber-50/60 p-4 dark:bg-amber-500/10">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="space-y-2">
              <p className="font-semibold text-amber-800 dark:text-amber-400">
                Setup Database Diperlukan
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-400/80">
                Tabel <code className="font-mono font-bold">journal_entries</code>{" "}
                belum ada di database Supabase. Jalankan SQL berikut di{" "}
                <strong>Supabase Dashboard → SQL Editor</strong>:
              </p>
              <div className="rounded-lg bg-amber-900/10 p-3 font-mono text-xs text-amber-900 dark:text-amber-300 whitespace-pre-wrap">
              </div>
              <p className="text-xs text-amber-600 dark:text-amber-500">
                File SQL juga tersedia di: <code className="font-mono">supabase/journal_entries_migration.sql</code>
              </p>
            </div>
          </div>
        )}

        {/* Smart Form Section */}
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="flex items-center gap-2.5 border-b px-6 py-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <BrainCircuit className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Form Pencatatan Cerdas</h2>
              <p className="text-xs text-muted-foreground">
                Jawab pertanyaan sederhana — jurnal akuntansi dibuat otomatis
              </p>
            </div>
          </div>
          <div className="p-6">
            <ExpertSystemForm />
          </div>
        </div>

        <Separator />

        {/* Journal Ledger Section */}
        {!migrationNeeded && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">Buku Besar Jurnal</h2>
                <p className="text-xs text-muted-foreground">
                  Riwayat semua entri jurnal yang telah dicatat
                </p>
              </div>
            </div>
            <JournalLedger entries={entries} />
          </div>
        )}
      </div>
    </>
  );
}
