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
import { runCFOAnalysis } from "@/app/actions/cfo";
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

  // Fakta Kualitatif — input manajer
  const [kondisiStok, setKondisiStok] = useState<"slow" | "fast" | null>(null);
  const [rencanaEkspansi, setRencanaEkspansi] = useState<boolean | null>(null);

  // Hasil diagnosis
  const [diagnosis, setDiagnosis] = useState<CFODiagnosis | null>(null);

  const canAnalyze = kondisiStok !== null && rencanaEkspansi !== null;

  function handleAnalyze() {
    if (!canAnalyze) return;

    startTransition(async () => {
      try {
        const result = await runCFOAnalysis({
          kondisiStok: kondisiStok!,
          rencanaEkspansi: rencanaEkspansi!,
        });
        setDiagnosis(result);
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
    setKondisiStok(null);
    setRencanaEkspansi(null);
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

        <div className="grid gap-4 md:grid-cols-2">
          {/* Pertanyaan 1: Kondisi Stok */}
          <QuestionCard
            questionNumber="Q1"
            question="Bagaimana kondisi perputaran stok di gudang saat ini?"
            factCodes="F5 / F6"
          >
            <RadioOption
              id="stok-slow"
              selected={kondisiStok === "slow"}
              onClick={() => setKondisiStok("slow")}
              label="Banyak stok menumpuk / lambat terjual"
              subLabel="Slow Moving"
              factCode="F5"
              color="amber"
            />
            <RadioOption
              id="stok-fast"
              selected={kondisiStok === "fast"}
              onClick={() => setKondisiStok("fast")}
              label="Perputaran cepat / barang cepat habis"
              subLabel="Fast Moving"
              factCode="F6"
              color="emerald"
            />
          </QuestionCard>

          {/* Pertanyaan 2: Rencana Ekspansi */}
          <QuestionCard
            questionNumber="Q2"
            question="Apakah ada rencana pembelian aset mahal atau ekspansi bulan depan?"
            factCodes="F7 / F8"
          >
            <RadioOption
              id="ekspansi-ya"
              selected={rencanaEkspansi === true}
              onClick={() => setRencanaEkspansi(true)}
              label="Ya, ada rencana ekspansi"
              subLabel="Beli aset / buka cabang / ambil kredit"
              factCode="F7"
              color="blue"
            />
            <RadioOption
              id="ekspansi-tidak"
              selected={rencanaEkspansi === false}
              onClick={() => setRencanaEkspansi(false)}
              label="Tidak ada rencana ekspansi"
              subLabel="Operasional bisnis seperti biasa"
              factCode="F8"
              color="emerald"
            />
          </QuestionCard>
        </div>

        {/* Tombol Analisis */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {!canAnalyze && (
            <p className="text-xs text-muted-foreground">
              Jawab kedua pertanyaan di atas untuk mengaktifkan analisis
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

          {/* Fakta yang terpicu (Transparency) */}
          {diagnosis.triggeredFacts.length > 0 && (
            <div className="rounded-lg border p-4 space-y-2">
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

// ----------------------------------------------------------------
// Sub-komponen: Question Card (Bagian B)
// ----------------------------------------------------------------
function QuestionCard({
  questionNumber,
  question,
  factCodes,
  children,
}: {
  questionNumber: string;
  question: string;
  factCodes: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-card p-5 space-y-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="font-mono text-xs">
            {questionNumber}
          </Badge>
          <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground">
            Fakta {factCodes}
          </Badge>
        </div>
        <p className="text-sm font-medium leading-snug">{question}</p>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

// ----------------------------------------------------------------
// Sub-komponen: Radio Option
// ----------------------------------------------------------------
const OPTION_COLORS = {
  amber: {
    selected: "border-amber-500 bg-amber-500/5",
    indicator: "border-amber-500 bg-amber-500",
    badge: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  },
  emerald: {
    selected: "border-emerald-500 bg-emerald-500/5",
    indicator: "border-emerald-500 bg-emerald-500",
    badge: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  },
  blue: {
    selected: "border-blue-500 bg-blue-500/5",
    indicator: "border-blue-500 bg-blue-500",
    badge: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  },
};

function RadioOption({
  id,
  selected,
  onClick,
  label,
  subLabel,
  factCode,
  color,
}: {
  id: string;
  selected: boolean;
  onClick: () => void;
  label: string;
  subLabel: string;
  factCode: string;
  color: "amber" | "emerald" | "blue";
}) {
  const colors = OPTION_COLORS[color];

  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition-all duration-150 hover:bg-accent",
        selected ? colors.selected : "border-border"
      )}
    >
      {/* Radio indicator */}
      <span
        className={cn(
          "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          selected ? colors.indicator : "border-muted-foreground"
        )}
      >
        {selected && (
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
        )}
      </span>

      {/* Label */}
      <span className="flex-1">
        <span className="block font-medium leading-snug">{label}</span>
        <span className="text-xs text-muted-foreground">{subLabel}</span>
      </span>

      {/* Fact badge */}
      <Badge
        className={cn(
          "shrink-0 font-mono text-[10px]",
          selected ? colors.badge : "bg-muted text-muted-foreground border-border"
        )}
      >
        {factCode}
      </Badge>
    </button>
  );
}
