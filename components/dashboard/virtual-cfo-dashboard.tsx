"use client";

import { useState, useTransition } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Landmark,
  BrainCircuit,
  Loader2,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  Info,
  AlertCircle,
  Rocket,
  ShieldCheck,
  BarChart2,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { CFOFinancialSnapshot } from "@/app/actions/cfo";
import type { CFODiagnosis } from "@/lib/expert-system/cfo-engine";
import {
  STATUS_CONFIG,
  PROFIT_STATUS_CONFIG,
} from "@/lib/expert-system/cfo-engine";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

// ----------------------------------------------------------------
// Props
// ----------------------------------------------------------------
type VirtualCFODashboardProps = {
  snapshot: CFOFinancialSnapshot;
};

// ----------------------------------------------------------------
// Komponen Utama
// ----------------------------------------------------------------
export function VirtualCFODashboard({
  snapshot,
}: Readonly<VirtualCFODashboardProps>) {
  const [isPending, startTransition] = useTransition();

  // Fakta Kualitatif — input manajer via NLP
  const [userText, setUserText] = useState("");
  const [nlpDetails, setNlpDetails] = useState<any>(null);

  // Hasil diagnosis
  const [diagnosis, setDiagnosis] = useState<CFODiagnosis | null>(null);

  const canAnalyze = userText.trim().length > 5;

  function handleAnalyze() {
    if (!canAnalyze) return;

    startTransition(async () => {
      try {
        const res = await fetch("/api/cfo/analyze-nlp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userText: userText,
            totalKas: snapshot.totalKas,
            totalHutang: snapshot.totalHutang,
            trendLaba: snapshot.trendLaba,
          }),
        });

        if (!res.ok) throw new Error("Gagal mengambil data");
        const data = await res.json();

        setDiagnosis(data.diagnosis);
        setNlpDetails(data.nlpDetails);

        // scroll ke hasil
        setTimeout(() => {
          document
            .getElementById("cfo-result-panel")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      } catch {
        toast.error("Gagal menjalankan analisis. Coba lagi.");
      }
    });
  }

  function handleReset() {
    setDiagnosis(null);
    setNlpDetails(null);
    setUserText("");
    document
      .getElementById("cfo-top")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  const statusConfig = diagnosis
    ? STATUS_CONFIG[diagnosis.primaryStatus]
    : null;

  const profitConfig = diagnosis
    ? PROFIT_STATUS_CONFIG[diagnosis.profitStatus]
    : null;

  const getPrimaryIcon = (status: DiagnosisLevel) => {
    switch (status) {
      case "KRITIS":
        return <AlertCircle className="h-10 w-10" />;
      case "WASPADA":
        return <AlertTriangle className="h-10 w-10" />;
      case "SEHAT":
        return <ShieldCheck className="h-10 w-10" />;
      case "EKSPANSI":
        return <Rocket className="h-10 w-10" />;
      default:
        return <Info className="h-10 w-10" />;
    }
  };

  const getProfitIcon = (status: ProfitStatus) => {
    switch (status) {
      case "INEFISIENSI":
        return <TrendingDown className="h-8 w-8" />;
      case "PROFIT_OPTIMAL":
        return <TrendingUp className="h-8 w-8" />;
      default:
        return <BarChart2 className="h-8 w-8" />;
    }
  };

  return (
    <div id="cfo-top" className="space-y-8">
      {/* ═══════════════════════════════════════════════════════
          BAGIAN A: Ringkasan Data Sistem (Auto-Pull Facts)
      ═══════════════════════════════════════════════════════ */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
            A
          </div>
          <h2 className="text-sm font-semibold">
            Ringkasan Data Keuangan Sistem
          </h2>
          <Badge variant="outline" className="gap-1 text-[10px] text-muted-foreground">
            <RefreshCw className="h-2.5 w-2.5" />
            Auto-Pull dari Database
          </Badge>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Saldo Kas */}
          <AutoFactCard
            icon={<Wallet className="h-5 w-5" />}
            iconBg="bg-emerald-500/10"
            iconColor="text-emerald-600"
            label="Estimasi Saldo Kas"
            value={formatCurrency(snapshot.totalKas)}
            subText="Pendapatan − HPP − Pengeluaran"
            isWarning={snapshot.totalKas < snapshot.totalHutang}
          />

          {/* Hutang Jatuh Tempo */}
          <AutoFactCard
            icon={<Landmark className="h-5 w-5" />}
            iconBg="bg-rose-500/10"
            iconColor="text-rose-600"
            label="Total Hutang Bank"
            value={formatCurrency(snapshot.totalHutang)}
            subText="Dari entri jurnal (Hutang Bank)"
            isWarning={snapshot.totalHutang > snapshot.totalKas}
          />

          {/* Trend Laba */}
          <AutoFactCard
            icon={
              snapshot.trendLaba === "naik" ? (
                <TrendingUp className="h-5 w-5" />
              ) : (
                <TrendingDown className="h-5 w-5" />
              )
            }
            iconBg={
              snapshot.trendLaba === "naik"
                ? "bg-emerald-500/10"
                : "bg-amber-500/10"
            }
            iconColor={
              snapshot.trendLaba === "naik"
                ? "text-emerald-600"
                : "text-amber-600"
            }
            label="Trend Laba"
            value={snapshot.trendLaba === "naik" ? "↗ Naik" : "↘ Turun"}
            subText={`Bulan ini: ${formatCurrency(snapshot.labaBulanIni)}`}
          />

          {/* Total Transaksi */}
          <AutoFactCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            iconBg="bg-blue-500/10"
            iconColor="text-blue-600"
            label="Total Transaksi POS"
            value={`${snapshot.totalTransaksiCount} trx`}
            subText={`Omzet bulan ini: ${formatCurrency(snapshot.pendapatanBulanIni)}`}
          />
        </div>

        {/* Info box Fakta yang terpicu otomatis */}
        <div className="flex items-start gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <strong>Fakta Kuantitatif Auto-Terpicu:</strong>{" "}
            {snapshot.totalKas < snapshot.totalHutang
              ? "F1 (Kas < Hutang)"
              : "F2 (Kas ≥ Hutang)"}
            {" · "}
            {snapshot.trendLaba === "naik"
              ? "F4 (Trend Laba Naik)"
              : "F3 (Trend Laba Turun)"}
          </span>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          BAGIAN B: Kuesioner Manajer (Qualitative Facts)
      ═══════════════════════════════════════════════════════ */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
            B
          </div>
          <h2 className="text-sm font-semibold">
            Kuesioner Kondisi Lapangan
          </h2>
          <Badge variant="outline" className="text-[10px] text-muted-foreground">
            Input Manajer
          </Badge>
        </div>

        <div className="rounded-xl border bg-card p-5 space-y-4">
          <p className="text-sm font-medium leading-snug">
            Ceritakan kondisi bisnis Anda saat ini. (Misal: Apakah stok barang menumpuk atau cepat habis? Apakah ada rencana buka cabang baru?)
          </p>
          <textarea
            className="min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Ketik di sini seperti sedang ngobrol..."
            value={userText}
            onChange={(e) => setUserText(e.target.value)}
            disabled={isPending}
          />
        </div>

        {/* Tombol Analisis */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {!canAnalyze && (
            <p className="text-xs text-muted-foreground">
              Ketikkan kondisi bisnis Anda untuk memulai analisis (min. 5 karakter)
            </p>
          )}
          <Button
            id="cfo-analyze-btn"
            size="lg"
            onClick={handleAnalyze}
            disabled={!canAnalyze || isPending}
            className="gap-2 min-w-48"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Menganalisis...
              </>
            ) : (
              <>
                <BrainCircuit className="h-4 w-4" />
                Analisis Bisnis Saya
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          BAGIAN C: Panel Hasil Diagnosis
      ═══════════════════════════════════════════════════════ */}
      {diagnosis && statusConfig && profitConfig && (
        <section
          id="cfo-result-panel"
          className="space-y-4 scroll-mt-6"
        >
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
              C
            </div>
            <h2 className="text-sm font-semibold">Hasil Diagnosis</h2>
          </div>

          {/* Primary Diagnosis Card */}
          <div
            className={cn(
              "rounded-xl border-2 p-6 ring-4 transition-all",
              statusConfig.bg,
              statusConfig.border,
              statusConfig.ring
            )}
          >
            {/* Status */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  Status Diagnosis Utama
                </p>
                <h3
                  className={cn(
                    "text-2xl font-extrabold leading-tight",
                    statusConfig.text
                  )}
                >
                  {diagnosis.primaryLabel}
                </h3>
              </div>
              <span className={statusConfig.text}>
                {getPrimaryIcon(diagnosis.primaryStatus)}
              </span>
            </div>

            {/* Divider */}
            <div className={cn("my-4 h-px opacity-30", statusConfig.border.replace("border-", "bg-"))} />

            {/* Deskripsi */}
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Kondisi Bisnis
                </p>
                <p
                  className={cn(
                    "mt-1 text-sm leading-relaxed",
                    statusConfig.text
                  )}
                >
                  {diagnosis.primaryDescription}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4" />
                  Rekomendasi Strategis
                </p>
                <p
                  className={cn(
                    "mt-1 text-sm font-medium leading-relaxed",
                    statusConfig.text
                  )}
                >
                  {diagnosis.primaryRecommendation}
                </p>
              </div>
            </div>
          </div>

          {/* Secondary — Profitabilitas */}
          <div
            className={cn(
              "rounded-xl border p-5",
              profitConfig.bg
            )}
          >
            <div className="flex items-start gap-4">
              <span className={profitConfig.text}>
                {getProfitIcon(diagnosis.profitStatus)}
              </span>
              <div className="flex-1 space-y-1">
                <p
                  className={cn(
                    "font-semibold",
                    profitConfig.text
                  )}
                >
                  {diagnosis.profitLabel}
                </p>
                <p className="text-sm text-muted-foreground">
                  {diagnosis.profitRecommendation}
                </p>
              </div>
            </div>
          </div>

          {/* Fakta yang terpicu & Transparansi NLP */}
          {diagnosis.triggeredFacts.length > 0 && (
            <div className="rounded-lg border p-4 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <BrainCircuit className="h-3.5 w-3.5 text-muted-foreground" />
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Fakta yang memicu diagnosis (Forward Chaining)
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {diagnosis.triggeredFacts.map((fact) => (
                    <Badge
                      key={fact}
                      variant="outline"
                      className="text-xs font-mono"
                    >
                      ✓ {fact}
                    </Badge>
                  ))}
                </div>
              </div>
              {nlpDetails && (
                <div className="space-y-2 border-t pt-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Proses Analisis Bahasa Alami (NLP)
                  </p>
                  <div className="grid gap-2 text-xs">
                    <div className="flex items-start gap-2">
                      <span className="font-mono text-muted-foreground w-16">CaseFold:</span>
                      <span className="font-mono">{nlpDetails.caseFoldedText}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="font-mono text-muted-foreground w-16">Tokens:</span>
                      <span className="font-mono">{JSON.stringify(nlpDetails.tokens)}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="font-mono text-muted-foreground w-16">No StopW:</span>
                      <span className="font-mono">{JSON.stringify(nlpDetails.tokensWithoutStopwords)}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="font-mono text-muted-foreground w-16">Phrases:</span>
                      <span className="font-mono">{JSON.stringify(nlpDetails.phrases)}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="font-mono text-muted-foreground w-16">Stemmed:</span>
                      <span className="font-mono">{JSON.stringify(nlpDetails.stemmedTokens)}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="font-mono text-muted-foreground w-16">Hasil:</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">
                        Stok={nlpDetails.kondisiStok}, Eksp={String(nlpDetails.rencanaEkspansi)}, Piutang={String(nlpDetails.masalahPiutang)}, Saing={String(nlpDetails.persainganPasar)}, SDM={String(nlpDetails.masalahSDM)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Waktu analisis + Reset */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Dianalisis:{" "}
              {new Date(diagnosis.analyzedAt).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              id="cfo-reset-btn"
              className="gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Analisis Ulang
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}

// ----------------------------------------------------------------
// Sub-komponen: Auto-Fact Card (Bagian A)
// ----------------------------------------------------------------
function AutoFactCard({
  icon,
  iconBg,
  iconColor,
  label,
  value,
  subText,
  isWarning = false,
}: {
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  label: string;
  value: string;
  subText?: string;
  isWarning?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative rounded-xl border bg-card p-4 transition-colors",
        isWarning && "border-amber-400/40"
      )}
    >
      {isWarning && (
        <AlertTriangle className="absolute right-3 top-3 h-4 w-4 text-amber-500" />
      )}
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg",
            iconBg
          )}
        >
          <span className={iconColor}>{icon}</span>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="truncate text-lg font-bold">{value}</p>
          {subText && (
            <p className="truncate text-[10px] text-muted-foreground/70">
              {subText}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// Removed Sub-components QuestionCard and RadioOption since they are no longer used
