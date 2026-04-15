import { Header } from "@/components/layout/header";
import { PageHeader } from "@/components/layout/page-header";
import { VirtualCFODashboard } from "@/components/dashboard/virtual-cfo-dashboard";
import { getCFOFinancialSnapshot } from "@/app/actions/cfo";
import { connection } from "next/server";
import { BrainCircuit, Database, ClipboardList, Lightbulb } from "lucide-react";

export default async function VirtualCFOPage() {
  await connection();
  const snapshot = await getCFOFinancialSnapshot();

  return (
    <>
      <Header title="Virtual CFO — Sistem Pakar Analitikal" />
      <div className="p-6 md:p-8 space-y-6">
        {/* Page Header */}
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <BrainCircuit className="h-6 w-6 text-primary" />
          </div>
          <PageHeader
            title="Virtual CFO"
            description="Sistem Pakar Analitikal berbasis Hybrid Forward Chaining. Jawab 2 pertanyaan kondisi lapangan, sistem akan mendiagnosis kesehatan bisnis dan memberikan saran strategis."
          />
        </div>

        {/* How it Works */}
        <div className="grid gap-2 rounded-xl border bg-muted/30 p-4 sm:grid-cols-3 text-center">
          <div className="space-y-1 p-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Langkah 1
            </p>
            <p className="text-sm font-medium flex items-center justify-center gap-1.5">
              <Database className="h-4 w-4 text-emerald-600" /> Data Otomatis
            </p>
            <p className="text-xs text-muted-foreground">
              Sistem tarik data keuangan dari database POS
            </p>
          </div>
          <div className="space-y-1 p-2 border-y sm:border-x sm:border-y-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Langkah 2
            </p>
            <p className="text-sm font-medium flex items-center justify-center gap-1.5">
              <ClipboardList className="h-4 w-4 text-blue-600" /> Jawab Kuesioner
            </p>
            <p className="text-xs text-muted-foreground">
              Input 2 kondisi lapangan yang sistem tidak bisa deteksi sendiri
            </p>
          </div>
          <div className="space-y-1 p-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Langkah 3
            </p>
            <p className="text-sm font-medium flex items-center justify-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-amber-600" /> Diagnosis & Saran
            </p>
            <p className="text-xs text-muted-foreground">
              Forward Chaining menghasilkan diagnosis dan rekomendasi strategis
            </p>
          </div>
        </div>

        {/* Main Dashboard */}
        <VirtualCFODashboard snapshot={snapshot} />
      </div>
    </>
  );
}
