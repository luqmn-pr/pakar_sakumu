"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { analyzeFinancialHealth } from "@/app/actions/analyze";
import type { AnalysisResult } from "@/lib/expert-system/inference-engine";
import { formatCurrency, formatPercentage } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Label,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  CheckCircle2,
  DollarSign,
  Lightbulb,
  Percent,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

const STATUS_CONFIG = {
  Healthy: {
    color: "text-success",
    bg: "bg-success/10",
    border: "border-success/30",
    fill: "hsl(var(--success))",
    icon: CheckCircle2,
    label: "Sehat",
  },
  Warning: {
    color: "text-warning",
    bg: "bg-warning/10",
    border: "border-warning/30",
    fill: "hsl(var(--warning))",
    icon: AlertTriangle,
    label: "Peringatan",
  },
  Critical: {
    color: "text-critical",
    bg: "bg-critical/10",
    border: "border-critical/30",
    fill: "hsl(var(--critical))",
    icon: XCircle,
    label: "Kritis",
  },
} as const;

const chartConfig = {
  inflow: { label: "Pemasukan", color: "hsl(var(--revenue))" },
  outflow: { label: "Pengeluaran", color: "hsl(var(--expense))" },
  margin: { label: "Margin", color: "hsl(221 83% 53%)" },
} satisfies ChartConfig;

function getIndicatorColor(value: number, healthy: number, warning: number) {
  if (value >= healthy) return "hsl(var(--success))";
  if (value >= warning) return "hsl(var(--warning))";
  return "hsl(var(--critical))";
}

function getHealthScore(status: AnalysisResult["overallStatus"]) {
  if (status === "Healthy") {
    return 90;
  }

  if (status === "Warning") {
    return 55;
  }

  return 25;
}

function formatCompactNumber(value: number) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(0)}jt`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}rb`;
  return String(value);
}

function formatWeekLabel(weekStart: string) {
  const formattedDate = new Date(weekStart).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });

  return `Minggu ${formattedDate}`;
}

function getDonutViewBox(props: unknown) {
  if (typeof props !== "object" || props === null) {
    return null;
  }

  const maybeViewBox = (props as { viewBox?: unknown }).viewBox;
  if (typeof maybeViewBox !== "object" || maybeViewBox === null) {
    return null;
  }

  const viewBox = maybeViewBox as { cx?: unknown; cy?: unknown };
  if (typeof viewBox.cx !== "number" || typeof viewBox.cy !== "number") {
    return null;
  }

  return { cx: viewBox.cx, cy: viewBox.cy };
}

function createDonutLabelRenderer(healthScore: number) {
  return function DonutLabelRenderer(props: unknown) {
    const viewBox = getDonutViewBox(props);
    if (!viewBox) {
      return null;
    }

    return (
      <text
        x={viewBox.cx}
        y={viewBox.cy}
        textAnchor="middle"
        dominantBaseline="middle"
      >
        <tspan
          x={viewBox.cx}
          y={viewBox.cy}
          className="fill-foreground text-2xl font-bold"
        >
          {healthScore}
        </tspan>
      </text>
    );
  };
}

export function DashboardClient() {
  const [isPending, startTransition] = useTransition();
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [cashFlowData, setCashFlowData] = useState<
    { date: string; inflow: number; outflow: number }[]
  >([]);
  const [period, setPeriod] = useState(30);
  const [cashFlowView, setCashFlowView] = useState("daily");
  const autoAnalyzeTriggered = useRef(false);

  const handleAnalyze = useCallback(() => {
    startTransition(async () => {
      try {
        const result = await analyzeFinancialHealth(period);
        setAnalysis(result.analysis);
        setCashFlowData(result.dailyCashFlow);
        toast.success("Analisis selesai");
      } catch (error: unknown) {
        toast.error(getErrorMessage(error, "Gagal menganalisis"));
      }
    });
  }, [period, startTransition]);

  useEffect(() => {
    if (autoAnalyzeTriggered.current) {
      return;
    }

    autoAnalyzeTriggered.current = true;
    handleAnalyze();
  }, [handleAnalyze]);

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
          <Activity className="h-10 w-10 text-primary" />
        </div>
        <h3 className="mb-2 text-xl font-semibold">Analisis Keuangan</h3>
        <p className="mb-6 max-w-md text-center text-muted-foreground">
          Jalankan analisis untuk mendapatkan laporan kesehatan keuangan UMKM
          Anda berdasarkan standar SAK EMKM dan pedoman OJK.
        </p>
        <div className="mb-6 flex items-center gap-3">
          <Tabs
            value={String(period)}
            onValueChange={(v) => setPeriod(Number(v))}
          >
            <TabsList>
              <TabsTrigger value="7">7 Hari</TabsTrigger>
              <TabsTrigger value="30">30 Hari</TabsTrigger>
              <TabsTrigger value="90">90 Hari</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <Button size="lg" onClick={handleAnalyze} disabled={isPending}>
          {isPending ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Menganalisis...
            </>
          ) : (
            <>
              <Activity className="mr-2 h-4 w-4" />
              Jalankan Analisis
            </>
          )}
        </Button>
      </div>
    );
  }

  const config = STATUS_CONFIG[analysis.overallStatus];
  const StatusIcon = config.icon;

  const ratioData = [
    {
      id: "gpm",
      name: "Margin Laba Kotor",
      value: analysis.facts.grossProfitMargin * 100,
    },
    {
      id: "npm",
      name: "Margin Laba Bersih",
      value: analysis.facts.netProfitMargin * 100,
    },
    {
      id: "expense-ratio",
      name: "Rasio Beban",
      value: analysis.facts.expenseRatio * 100,
    },
  ];

  const healthScore = getHealthScore(analysis.overallStatus);
  const donutData = [
    { name: "Score", value: healthScore, fill: config.fill },
    { name: "Remaining", value: 100 - healthScore, fill: "hsl(var(--muted))" },
  ];

  const currentRatioRaw =
    analysis.facts.currentRatio === 999 ? 3 : analysis.facts.currentRatio;
  const currentRatioVisual = Math.min(Math.max(currentRatioRaw, 0), 3);
  const currentRatioPercent = (currentRatioVisual / 3) * 100;

  const donutLabelRenderer = createDonutLabelRenderer(healthScore);

  const cashFlowChart = cashFlowData
    .filter((point) => point.inflow > 0 || point.outflow > 0)
    .slice(-14)
    .map((point) => ({
      ...point,
      date: new Date(point.date).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
      }),
    }));

  const weeklyCashFlowChart = (() => {
    const weeklyMap = new Map<
      string,
      { weekStart: string; inflow: number; outflow: number }
    >();

    for (const point of cashFlowData) {
      const date = new Date(point.date);
      const day = date.getDay();
      const diffToMonday = (day + 6) % 7;
      const weekStartDate = new Date(date);
      weekStartDate.setDate(date.getDate() - diffToMonday);
      const weekStart = weekStartDate.toISOString().split("T")[0];

      const current = weeklyMap.get(weekStart) ?? {
        weekStart,
        inflow: 0,
        outflow: 0,
      };

      current.inflow += point.inflow;
      current.outflow += point.outflow;
      weeklyMap.set(weekStart, current);
    }

    return Array.from(weeklyMap.values())
      .sort((a, b) => a.weekStart.localeCompare(b.weekStart))
      .slice(-8)
      .map((point) => ({
        ...point,
        weekLabel: formatWeekLabel(point.weekStart),
      }));
  })();

  const recommendationSummary = analysis.recommendations.reduce(
    (acc, rec) => {
      acc[rec.status] += 1;
      return acc;
    },
    { Healthy: 0, Warning: 0, Critical: 0 },
  );

  const priorityRecommendations = analysis.recommendations
    .filter((rec) => rec.status !== "Healthy")
    .sort((a, b) => {
      if (a.status === b.status) {
        return 0;
      }
      if (a.status === "Critical") {
        return -1;
      }
      if (b.status === "Critical") {
        return 1;
      }
      return 0;
    })
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs
          value={String(period)}
          onValueChange={(v) => setPeriod(Number(v))}
        >
          <TabsList>
            <TabsTrigger value="7">7 Hari</TabsTrigger>
            <TabsTrigger value="30">30 Hari</TabsTrigger>
            <TabsTrigger value="90">90 Hari</TabsTrigger>
          </TabsList>
        </Tabs>

        <Button
          variant="outline"
          onClick={handleAnalyze}
          disabled={isPending}
          size="sm"
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${isPending ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className={`${config.border} border-2`}>
          <CardContent className="flex flex-col items-center pt-6">
            <ChartContainer config={chartConfig} className="h-32 w-32">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  innerRadius={42}
                  outerRadius={55}
                  strokeWidth={2}
                >
                  <Label content={donutLabelRenderer} />
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="mt-2 flex items-center gap-2">
              <StatusIcon className={`h-5 w-5 ${config.color}`} />
              <span className={`font-semibold ${config.color}`}>
                {config.label}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Skor Kesehatan Keuangan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <DollarSign className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Total Pendapatan
                </p>
                <p className="text-xl font-bold">
                  {formatCurrency(analysis.facts.totalRevenue)}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-sm">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
              <span className="text-muted-foreground">
                Laba kotor:{" "}
                <span className="font-medium text-emerald-600">
                  {formatCurrency(analysis.facts.grossProfit)}
                </span>
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                  analysis.facts.netProfit >= 0
                    ? "bg-emerald-500/10"
                    : "bg-rose-500/10"
                }`}
              >
                {analysis.facts.netProfit >= 0 ? (
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-rose-500" />
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Laba Bersih</p>
                <p
                  className={`text-xl font-bold ${
                    analysis.facts.netProfit >= 0
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }`}
                >
                  {formatCurrency(analysis.facts.netProfit)}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-sm">
              <Percent className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                Margin:{" "}
                <span className="font-medium">
                  {formatPercentage(analysis.facts.netProfitMargin)}
                </span>
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <ArrowUpDown className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Rasio Arus Kas</p>
                <p className="text-xl font-bold">
                  {analysis.facts.cashFlowRatio === 999
                    ? "Tak terbatas"
                    : analysis.facts.cashFlowRatio.toFixed(2)}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-sm">
              <span className="text-muted-foreground">
                Current Ratio:{" "}
                <span className="font-medium">
                  {analysis.facts.currentRatio === 999
                    ? "Tak terbatas"
                    : analysis.facts.currentRatio.toFixed(2)}
                </span>
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-5 w-5" />
              Rasio Keuangan (%)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <BarChart data={ratioData} layout="vertical">
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  tick={{ fontSize: 12 }}
                />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                  formatter={(value) => {
                    return [`${Number(value ?? 0).toFixed(1)}%`];
                  }}
                />
                <Bar
                  dataKey="value"
                  radius={[0, 4, 4, 0]}
                  barSize={24}
                  fill="hsl(var(--primary))"
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Percent className="h-5 w-5" />
              Current Ratio
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <p className="text-2xl font-bold">
                {analysis.facts.currentRatio === 999
                  ? "Tak terbatas"
                  : analysis.facts.currentRatio.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">
                Skala visual 0.00 - 3.00
              </p>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full transition-all duration-500"
                style={{
                  width: `${currentRatioPercent}%`,
                  backgroundColor: getIndicatorColor(
                    currentRatioVisual,
                    1.5,
                    1,
                  ),
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>0.0</span>
              <span>1.0 (Waspada)</span>
              <span>1.5 (Sehat)</span>
              <span>3.0</span>
            </div>

            <div className="rounded-lg border bg-muted/50 p-3 text-xs text-muted-foreground">
              Status{" "}
              <span className="font-semibold text-foreground">
                {config.label}
              </span>{" "}
              berdasarkan evaluasi rasio likuiditas dan aturan sistem pakar.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-5 w-5" />
              Arus Kas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={cashFlowView} onValueChange={setCashFlowView}>
              <TabsList className="mb-3">
                <TabsTrigger value="daily">Harian</TabsTrigger>
                <TabsTrigger value="weekly">Mingguan</TabsTrigger>
              </TabsList>

              <TabsContent value="daily">
                {cashFlowChart.length === 0 ? (
                  <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                    Belum ada data arus kas harian
                  </div>
                ) : (
                  <ChartContainer config={chartConfig} className="h-64 w-full">
                    <AreaChart data={cashFlowChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tickFormatter={formatCompactNumber} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area
                        type="monotone"
                        dataKey="inflow"
                        name="Pemasukan"
                        stackId="1"
                        stroke="hsl(var(--revenue))"
                        fill="hsl(var(--revenue) / 0.2)"
                      />
                      <Area
                        type="monotone"
                        dataKey="outflow"
                        name="Pengeluaran"
                        stackId="2"
                        stroke="hsl(var(--expense))"
                        fill="hsl(var(--expense) / 0.2)"
                      />
                    </AreaChart>
                  </ChartContainer>
                )}
              </TabsContent>

              <TabsContent value="weekly">
                {weeklyCashFlowChart.length === 0 ? (
                  <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                    Belum ada data arus kas mingguan
                  </div>
                ) : (
                  <ChartContainer config={chartConfig} className="h-64 w-full">
                    <BarChart data={weeklyCashFlowChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="weekLabel" tick={{ fontSize: 10 }} />
                      <YAxis tickFormatter={formatCompactNumber} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar
                        dataKey="inflow"
                        name="Pemasukan"
                        fill="hsl(var(--revenue))"
                        radius={4}
                      />
                      <Bar
                        dataKey="outflow"
                        name="Pengeluaran"
                        fill="hsl(var(--expense))"
                        radius={4}
                      />
                    </BarChart>
                  </ChartContainer>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ringkasan Prioritas Isu</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-critical/30 bg-critical/10 p-3">
              <p className="text-xs text-muted-foreground">Kritis</p>
              <p className="text-2xl font-semibold text-critical">
                {recommendationSummary.Critical}
              </p>
            </div>
            <div className="rounded-lg border border-warning/30 bg-warning/10 p-3">
              <p className="text-xs text-muted-foreground">Peringatan</p>
              <p className="text-2xl font-semibold text-warning">
                {recommendationSummary.Warning}
              </p>
            </div>
            <div className="rounded-lg border border-success/30 bg-success/10 p-3">
              <p className="text-xs text-muted-foreground">Sehat</p>
              <p className="text-2xl font-semibold text-success">
                {recommendationSummary.Healthy}
              </p>
            </div>
          </div>

          {priorityRecommendations.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Tidak ada isu prioritas. Kondisi finansial saat ini stabil.
            </p>
          ) : (
            <div className="space-y-2">
              {priorityRecommendations.map((rec) => {
                const recConfig = STATUS_CONFIG[rec.status];
                return (
                  <div
                    key={`priority-${rec.ruleId}`}
                    className={`rounded-lg border p-3 ${recConfig.bg} ${recConfig.border}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{rec.ruleName}</p>
                      <StatusBadge
                        status={rec.status}
                        label={recConfig.label}
                      />
                    </div>
                    <p className="mt-1 text-sm">{rec.recommendation}</p>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {analysis.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              Rekomendasi Sistem Pakar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysis.recommendations.map((rec) => {
                const recConfig = STATUS_CONFIG[rec.status];
                const RecIcon = recConfig.icon;

                return (
                  <div
                    key={rec.ruleId}
                    className={`rounded-lg border p-4 ${recConfig.bg} ${recConfig.border}`}
                  >
                    <div className="flex items-start gap-3">
                      <RecIcon
                        className={`mt-0.5 h-5 w-5 ${recConfig.color}`}
                      />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">
                            {rec.ruleName}
                          </span>
                          <StatusBadge
                            status={rec.status}
                            label={recConfig.label}
                          />
                        </div>
                        <p className="text-sm font-medium">
                          {rec.recommendation}
                        </p>
                        <p className="text-xs italic text-muted-foreground">
                          {rec.explanation}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Fakta saat ini: Current Ratio{" "}
                          {analysis.facts.currentRatio === 999
                            ? "Tak terbatas"
                            : analysis.facts.currentRatio.toFixed(2)}
                          , NPM{" "}
                          {formatPercentage(analysis.facts.netProfitMargin)},
                          GPM{" "}
                          {formatPercentage(analysis.facts.grossProfitMargin)}.
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
