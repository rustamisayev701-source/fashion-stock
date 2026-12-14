"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { reportsApi } from "@/lib/api/modules";
import { BASE_URLS } from "@/lib/api/config";
import type { ReportTab, ReportsOverviewResponse } from "@/lib/api/types_extra";
import { buildMockReportsOverview } from "@/lib/mock/modules_extra";
import {
  POPULAR_MODELS,
  getDashboardSnapshot,
  getLocalizedText,
} from "@/lib/mock/dashboard";
import { SalesProfitChart } from "@/components/dashboard/SalesProfitChart";
import { CoatIllustration } from "@/components/dashboard/CoatIllustration";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TABS: ReportTab[] = ["summary", "sales", "turnover", "pnl", "managers"];

function MiniSparkline({ color, trend }: { color: string; trend: "up" | "down" }) {
  const path =
    trend === "up"
      ? "M2 18 Q 14 16, 24 11 T 46 8 T 68 3"
      : "M2 6 Q 16 14, 28 8 T 48 15 T 68 12";
  return (
    <svg viewBox="0 0 70 22" className="h-5 w-16 shrink-0" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ReportsView() {
  const { locale, t } = useI18n();
  const [tab, setTab] = useState<ReportTab>("summary");
  const [data, setData] = useState<ReportsOverviewResponse>(() => ({
    kpis: {
      revenueMln: 0,
      revenueDeltaPct: 0,
      grossMarginPct: 0,
      turnoverDays: 0,
      topModelNameRu: "—",
      topModelNameUz: "—",
      topModelUnits: 0,
    },
    chart: [],
    categories: [],
    topModels: [],
    skuTurnover: [],
    source: "backend",
  }));
  const [toast, setToast] = useState<string | null>(null);

  const chartData: never[] = [];

  useEffect(() => {
    let active = true;
    reportsApi
      .getSummary()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleExport = () => {
    const csv = [
      ["Category", "Share %"],
      ...data.categories.map((c) => [
        getLocalizedText(locale, c.labelRu, c.labelUz),
        String(c.pct),
      ]),
    ]
      .map((r) => r.join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fashion-stock-report-${tab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast(t.reportsPage.exportedToast);
    window.setTimeout(() => setToast(null), 3000);
  };

  // Build SVG Donut arcs
  const totalPct = data.categories.reduce((acc, c) => acc + c.pct, 0) || 100;
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  const donutSegments = data.categories.reduce<
    { id: string; dashArray: string; dashOffset: number; color: string }[]
  >((acc, cat) => {
    const prevPct = acc.reduce(
      (sum, _, idx) => sum + data.categories[idx].pct,
      0
    );
    const len = (cat.pct / totalPct) * circumference;
    const offset = -(prevPct / totalPct) * circumference;
    acc.push({
      id: cat.id,
      dashArray: `${len} ${circumference - len}`,
      dashOffset: offset,
      color: cat.color,
    });
    return acc;
  }, []);

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--border-active)] bg-[var(--bg-card)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--accent-green)]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Tabs + Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
          {TABS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                tab === key
                  ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {t.reportsPage.tabs[key]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="muted" className="hidden font-mono text-[10.5px] xl:inline-flex">
            {BASE_URLS.base_url_reports}
          </Badge>
          <Button type="button" variant="outline" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            <span>{t.reportsPage.exportBtn}</span>
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards with Sparklines */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-end justify-between p-4">
            <div>
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                {t.reportsPage.kpis.turnover}
              </div>
              <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
                {data.kpis.revenueMln} {t.reportsPage.kpis.mlnSuffix}
              </div>
              <div className="mt-1 text-[11px] font-semibold text-[var(--accent-green)]">
                +{data.kpis.revenueDeltaPct}%
              </div>
            </div>
            <MiniSparkline color="#2c8a62" trend="up" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-end justify-between p-4">
            <div>
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                {t.reportsPage.kpis.grossMargin}
              </div>
              <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
                {data.kpis.grossMarginPct}%
              </div>
            </div>
            <MiniSparkline color="#2c8a62" trend="up" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-end justify-between p-4">
            <div>
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                {t.reportsPage.kpis.warehouseTurnover}
              </div>
              <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
                {data.kpis.turnoverDays} {t.reportsPage.kpis.daysSuffix}
              </div>
            </div>
            <MiniSparkline color="#c44e47" trend="down" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.reportsPage.kpis.topSelling}
            </div>
            <div className="mt-2 text-lg font-bold text-[var(--text-primary)]">
              {getLocalizedText(
                locale,
                data.kpis.topModelNameRu,
                data.kpis.topModelNameUz
              )}
            </div>
            <div className="mt-1 text-xs text-[var(--text-muted)]">
              {data.kpis.topModelUnits} {t.reportsPage.kpis.unitsSuffix}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Charts & Analytics Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <SalesProfitChart data={chartData} locale={locale} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-6">
          {/* Donut Chart: Sales by Category */}
          <Card>
            <CardHeader>
              <CardTitle>{t.reportsPage.charts.salesByCategory}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-4">
              <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0 -rotate-90">
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.id}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </svg>

              <div className="flex-1 space-y-2 text-xs">
                {data.categories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-[var(--text-secondary)]">
                        {getLocalizedText(locale, cat.labelRu, cat.labelUz)}
                      </span>
                    </div>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {cat.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top 3 Models */}
          <Card>
            <CardHeader>
              <CardTitle>{t.reportsPage.charts.top3Models}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {POPULAR_MODELS.slice(0, 3).map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <CoatIllustration styleType={m.coatStyle} />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-[var(--text-primary)]">
                        {getLocalizedText(locale, m.nameRu, m.nameUz)}
                      </div>
                      <div className="font-mono text-[10.5px] text-[var(--text-muted)]">
                        {m.sku}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold text-[var(--text-primary)]">
                    {m.units} {t.reportsPage.kpis.unitsSuffix}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Turnover by SKU */}
          <Card className="sm:col-span-2">
            <CardHeader>
              <CardTitle>{t.reportsPage.charts.turnoverBySku}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.skuTurnover.map((row) => (
                <div key={row.sku} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {row.sku}{" "}
                      <span className="font-sans font-normal text-[var(--text-muted)]">
                        • {getLocalizedText(locale, row.nameRu, row.nameUz)}
                      </span>
                    </span>
                    <span className="font-medium text-[var(--text-secondary)]">
                      {row.days} {t.reportsPage.kpis.daysSuffix}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-gold)]"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
