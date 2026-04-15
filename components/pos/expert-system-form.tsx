"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { classifyAndSaveJournal } from "@/app/actions/journal";
import {
  INCOME_SOURCE_OPTIONS,
  EXPENSE_PURPOSE_OPTIONS,
  RETURN_TYPE_OPTIONS,
} from "@/lib/expert-system/journal-engine";
import type {
  TransactionDirection,
  SmartFormPayload,
  JournalClassification,
} from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

// ----------------------------------------------------------------
// Tipe lokal
// ----------------------------------------------------------------
type Step = 1 | 2 | 3 | 4; // 4 = preview + konfirmasi

// ----------------------------------------------------------------
// Helper: warna per arah
// ----------------------------------------------------------------
const DIRECTION_CONFIG = {
  income: {
    label: "Uang Masuk",
    icon: ArrowUpCircle,
    color: "text-emerald-600",
    bg: "bg-emerald-500/10 border-emerald-500/30",
    activeBg: "bg-emerald-500/20 border-emerald-500 ring-2 ring-emerald-500/30",
    badgeColor:
      "bg-emerald-500/15 text-emerald-700 border-emerald-500/20 hover:bg-emerald-500/15",
  },
  expense: {
    label: "Uang Keluar",
    icon: ArrowDownCircle,
    color: "text-rose-600",
    bg: "bg-rose-500/10 border-rose-500/30",
    activeBg: "bg-rose-500/20 border-rose-500 ring-2 ring-rose-500/30",
    badgeColor:
      "bg-rose-500/15 text-rose-700 border-rose-500/20 hover:bg-rose-500/15",
  },
  return: {
    label: "Retur / Batal",
    icon: RotateCcw,
    color: "text-amber-600",
    bg: "bg-amber-500/10 border-amber-500/30",
    activeBg: "bg-amber-500/20 border-amber-500 ring-2 ring-amber-500/30",
    badgeColor:
      "bg-amber-500/15 text-amber-700 border-amber-500/20 hover:bg-amber-500/15",
  },
} satisfies Record<
  TransactionDirection,
  {
    label: string;
    icon: React.ElementType;
    color: string;
    bg: string;
    activeBg: string;
    badgeColor: string;
  }
>;

// ----------------------------------------------------------------
// Sub-label per arah
// ----------------------------------------------------------------
const DIRECTION_SUBLABELS: Record<TransactionDirection, string> = {
  income: "Ada uang yang masuk ke kas toko",
  expense: "Ada uang yang keluar dari kas toko",
  return: "Transaksi dibatalkan / barang dikembalikan",
};

// ----------------------------------------------------------------
// Komponen Utama
// ----------------------------------------------------------------
export function ExpertSystemForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [step, setStep] = useState<Step>(1);
  const [direction, setDirection] = useState<TransactionDirection | null>(null);
  const [subCategory, setSubCategory] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [journalDate, setJournalDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [preview, setPreview] = useState<JournalClassification | null>(null);
  const [saved, setSaved] = useState(false);

  // Opsi sub-kategori berdasarkan arah yang dipilih
  const subOptions =
    direction === "income"
      ? INCOME_SOURCE_OPTIONS
      : direction === "expense"
        ? EXPENSE_PURPOSE_OPTIONS
        : RETURN_TYPE_OPTIONS;

  // Label sub-kategori yang dipilih
  const selectedSubLabel =
    subOptions.find((o) => o.value === subCategory)?.label ?? "";

  // Apakah tombol lanjut aktif
  const canGoToStep2 = direction !== null;
  const canGoToStep3 = direction !== null && subCategory !== "";
  const canPreview =
    canGoToStep3 && amount !== "" && parseFloat(amount) > 0;

  // ----------------------------------------------------------------
  // Preview — jalankan forward chaining di client sebelum simpan
  // ----------------------------------------------------------------
  async function handlePreview() {
    if (!canPreview || !direction) return;

    const { classifyJournal } = await import(
      "@/lib/expert-system/journal-engine"
    );
    const result = classifyJournal({
      direction,
      subCategory,
      amount: parseFloat(amount),
      notes,
      journalDate,
    });
    setPreview(result);
    setStep(4);
  }

  // ----------------------------------------------------------------
  // Simpan — kirim ke server action
  // ----------------------------------------------------------------
  function handleSave() {
    if (!canPreview || !direction) return;

    const payload: SmartFormPayload = {
      direction,
      subCategory,
      amount: parseFloat(amount),
      notes,
      journalDate,
    };

    startTransition(async () => {
      try {
        await classifyAndSaveJournal(payload);
        setSaved(true);
        toast.success("Jurnal berhasil disimpan!");
        router.refresh();
        // reset setelah 1.5 detik
        setTimeout(() => {
          setStep(1);
          setDirection(null);
          setSubCategory("");
          setAmount("");
          setNotes("");
          setPreview(null);
          setSaved(false);
          setJournalDate(new Date().toISOString().split("T")[0]);
        }, 1500);
      } catch {
        toast.error("Gagal menyimpan jurnal. Coba lagi.");
      }
    });
  }

  function handleReset() {
    setStep(1);
    setDirection(null);
    setSubCategory("");
    setAmount("");
    setNotes("");
    setPreview(null);
    setSaved(false);
  }

  // ----------------------------------------------------------------
  // Render
  // ----------------------------------------------------------------
  const directionConfig = direction ? DIRECTION_CONFIG[direction] : null;

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <StepProgress currentStep={step} />

      {/* ── STEP 1: Pilih Arah ── */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold">
              Langkah 1: Apa yang terjadi dengan uang toko?
            </h3>
            <p className="text-sm text-muted-foreground">
              Pilih salah satu untuk melanjutkan
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              Object.entries(DIRECTION_CONFIG) as [
                TransactionDirection,
                (typeof DIRECTION_CONFIG)[TransactionDirection],
              ][]
            ).map(([key, config]) => {
              const Icon = config.icon;
              const isActive = direction === key;
              return (
                <button
                  key={key}
                  type="button"
                  id={`direction-${key}`}
                  onClick={() => {
                    setDirection(key);
                    setSubCategory("");
                  }}
                  className={cn(
                    "flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-all duration-200 hover:scale-[1.02]",
                    isActive ? config.activeBg : config.bg
                  )}
                >
                  <Icon
                    className={cn("h-8 w-8", config.color)}
                    strokeWidth={1.5}
                  />
                  <div>
                    <p className={cn("font-semibold", config.color)}>
                      {config.label}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {DIRECTION_SUBLABELS[key]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex justify-end">
            <Button
              id="step1-next"
              onClick={() => setStep(2)}
              disabled={!canGoToStep2}
            >
              Lanjut <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ── STEP 2: Sub-kategori ── */}
      {step === 2 && direction && directionConfig && (
        <div className="space-y-4">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <Badge className={directionConfig.badgeColor}>
                {directionConfig.label}
              </Badge>
            </div>
            <h3 className="text-base font-semibold">
              {direction === "income"
                ? "Langkah 2: Dari mana uang ini berasal?"
                : direction === "expense"
                  ? "Langkah 2: Untuk apa uang ini digunakan?"
                  : "Langkah 2: Apa jenis retur ini?"}
            </h3>
            <p className="text-sm text-muted-foreground">
              Pilih yang paling sesuai
            </p>
          </div>

          <div className="space-y-2">
            {subOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                id={`sub-${opt.value}`}
                onClick={() => setSubCategory(opt.value)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-all duration-150 hover:bg-accent",
                  subCategory === opt.value
                    ? "border-primary bg-primary/5 font-medium"
                    : "border-border"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    subCategory === opt.value
                      ? "border-primary bg-primary"
                      : "border-muted-foreground"
                  )}
                >
                  {subCategory === opt.value && (
                    <span className="h-2 w-2 rounded-full bg-primary-foreground" />
                  )}
                </span>
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)} id="step2-back">
              <ChevronLeft className="mr-1 h-4 w-4" /> Kembali
            </Button>
            <Button
              id="step2-next"
              onClick={() => setStep(3)}
              disabled={!canGoToStep3}
            >
              Lanjut <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ── STEP 3: Nominal & Catatan ── */}
      {step === 3 && direction && directionConfig && (
        <div className="space-y-4">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <Badge className={directionConfig.badgeColor}>
                {directionConfig.label}
              </Badge>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {selectedSubLabel}
              </span>
            </div>
            <h3 className="text-base font-semibold">
              Langkah 3: Berapa nominalnya?
            </h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="journal-amount">Nominal (Rp) *</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                  Rp
                </span>
                <Input
                  id="journal-amount"
                  type="number"
                  min="1"
                  step="1000"
                  placeholder="0"
                  className="pl-10 text-lg font-semibold"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              {amount && parseFloat(amount) > 0 && (
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(parseFloat(amount))}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="journal-date">Tanggal Transaksi</Label>
              <Input
                id="journal-date"
                type="date"
                value={journalDate}
                onChange={(e) => setJournalDate(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="journal-notes">
                Catatan{" "}
                <span className="text-xs text-muted-foreground">(opsional)</span>
              </Label>
              <textarea
                id="journal-notes"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Tambahkan keterangan transaksi..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(2)} id="step3-back">
              <ChevronLeft className="mr-1 h-4 w-4" /> Kembali
            </Button>
            <Button
              id="step3-preview"
              onClick={handlePreview}
              disabled={!canPreview}
              className="gap-2"
            >
              <Sparkles className="h-4 w-4" />
              Lihat Jurnal Otomatis
            </Button>
          </div>
        </div>
      )}

      {/* ── STEP 4: Preview Jurnal ── */}
      {step === 4 && preview && direction && directionConfig && (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold">
              Sistem Pakar telah mengklasifikasikan transaksi ini:
            </h3>
            <p className="text-sm text-muted-foreground">
              Periksa jurnal di bawah, lalu simpan jika sudah benar.
            </p>
          </div>

          {/* Klasifikasi label */}
          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="text-xs text-muted-foreground">
              Klasifikasi SAK EMKM
            </p>
            <p className="mt-1 text-lg font-bold">{preview.label}</p>
          </div>

          {/* Baris jurnal */}
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-2.5 text-left font-medium">
                    Keterangan
                  </th>
                  <th className="px-4 py-2.5 text-right font-medium text-emerald-600">
                    Debit
                  </th>
                  <th className="px-4 py-2.5 text-right font-medium text-rose-600">
                    Kredit
                  </th>
                </tr>
              </thead>
              <tbody>
                {preview.lines.map((line, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase",
                            line.type === "debit"
                              ? "bg-emerald-500/15 text-emerald-700"
                              : "bg-rose-500/15 text-rose-700"
                          )}
                        >
                          {line.type}
                        </span>
                        <span className="font-medium">{line.account}</span>
                        {i >= 2 && (
                          <Badge
                            variant="outline"
                            className="text-[10px] text-muted-foreground"
                          >
                            Auto-Trigger
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono">
                      {line.type === "debit"
                        ? formatCurrency(line.amount)
                        : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono">
                      {line.type === "credit"
                        ? formatCurrency(line.amount)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Trigger info */}
          {(preview.triggerHpp || preview.triggerStockRevert) && (
            <div className="rounded-lg border border-dashed border-amber-400/50 bg-amber-50/50 p-3 dark:bg-amber-500/5">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                ⚡ Jurnal tambahan dicatat otomatis oleh sistem:
              </p>
              <ul className="mt-1 list-inside list-disc text-xs text-amber-600 dark:text-amber-400/80">
                {preview.triggerHpp && (
                  <li>Pencatatan HPP (Harga Pokok Penjualan) otomatis</li>
                )}
                {preview.triggerStockRevert && (
                  <li>Pembalikkan stok persediaan otomatis</li>
                )}
              </ul>
            </div>
          )}

          {/* Ringkasan */}
          <Card className="bg-muted/20">
            <CardContent className="grid grid-cols-2 gap-2 pt-4 text-sm">
              <span className="text-muted-foreground">Arah:</span>
              <span className="font-medium">{directionConfig.label}</span>
              <span className="text-muted-foreground">Kategori:</span>
              <span className="font-medium">{selectedSubLabel}</span>
              <span className="text-muted-foreground">Nominal:</span>
              <span className="font-bold text-base">
                {formatCurrency(parseFloat(amount))}
              </span>
              <span className="text-muted-foreground">Tanggal:</span>
              <span>{journalDate}</span>
              {notes && (
                <>
                  <span className="text-muted-foreground">Catatan:</span>
                  <span className="italic">{notes}</span>
                </>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setStep(3)}
              id="step4-back"
              disabled={isPending || saved}
            >
              <ChevronLeft className="mr-1 h-4 w-4" /> Koreksi
            </Button>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={handleReset}
                disabled={isPending || saved}
                id="step4-reset"
              >
                Batal
              </Button>
              <Button
                id="step4-save"
                onClick={handleSave}
                disabled={isPending || saved}
                className="gap-2 min-w-36"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : saved ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Tersimpan!
                  </>
                ) : (
                  "Simpan Transaksi"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------
// Step Progress Indicator
// ----------------------------------------------------------------
function StepProgress({ currentStep }: { currentStep: Step }) {
  const steps = [
    { n: 1, label: "Arah" },
    { n: 2, label: "Kategori" },
    { n: 3, label: "Nominal" },
    { n: 4, label: "Konfirmasi" },
  ];

  return (
    <div className="flex items-center gap-1">
      {steps.map((s, i) => (
        <div key={s.n} className="flex items-center gap-1">
          <div
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
              currentStep > s.n
                ? "bg-primary text-primary-foreground"
                : currentStep === s.n
                  ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
                  : "bg-muted text-muted-foreground"
            )}
          >
            {currentStep > s.n ? <CheckCircle2 className="h-4 w-4" /> : s.n}
          </div>
          <span
            className={cn(
              "hidden text-xs sm:inline",
              currentStep === s.n ? "font-semibold" : "text-muted-foreground"
            )}
          >
            {s.label}
          </span>
          {i < steps.length - 1 && (
            <div
              className={cn(
                "mx-1 h-px flex-1 min-w-4 transition-colors",
                currentStep > s.n ? "bg-primary" : "bg-muted"
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
