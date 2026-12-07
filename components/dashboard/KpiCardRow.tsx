"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import type { DashboardKpis } from "@/lib/mock/dashboard";
import { formatNumber, formatUZS } from "@/lib/mock/dashboard";
import type { CurrencyCode } from "@/components/providers/AppProviders";
import { useI18n } from "@/lib/i18n/context";
import { ROUTES, type AppRoutePath } from "@/lib/routes";

export type KpiDetailId =
  | "sales"
  | "grossProfit"
  | "netProfit"
  | "expenses"
  | "debts"
  | "stock";

export interface SelectedKpiInfo {
  id: KpiDetailId;
  title: string;
  value: string;
  subline: string;
  targetRoute: AppRoutePath;
}

interface KpiCardRowProps {
  kpis: DashboardKpis;
  currency: CurrencyCode;
  onSelectKpi: (info: SelectedKpiInfo) => void;
}

export function KpiCardRow({ kpis, currency, onSelectKpi }: KpiCardRowProps) {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {/* 1. Sales */}
      <button
        type="button"
        onClick={() =>
          onSelectKpi({
            id: "sales",
            title: t.dashboard.kpis.salesTitle,
            value: formatUZS(kpis.sales, currency),
            subline: `+${kpis.salesDeltaPct}% ${t.dashboard.kpis.salesDeltaSuffix} • ${formatNumber(kpis.unitsSold)} ${t.dashboard.kpis.unitsSuffix}`,
            targetRoute: ROUTES.SALES,
          })
        }
        className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-left shadow-2xs transition-all hover:border-[var(--border-active)] hover:shadow-sm"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)]">
            {t.dashboard.kpis.salesTitle}
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-green-bg)] text-[var(--accent-green)]">
            <TrendingUp className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="mt-2.5 text-[19px] font-bold tracking-tight text-[var(--text-primary)]">
          {formatUZS(kpis.sales, currency)}
        </div>

        <div className="mt-2 space-y-1.5">
          <div className="text-[11.5px] font-medium text-[var(--accent-green)]">
            +{kpis.salesDeltaPct}%{" "}
            <span className="font-normal text-[var(--text-muted)]">
              {t.dashboard.kpis.salesDeltaSuffix}
            </span>
          </div>
          <span className="inline-flex items-center rounded-md bg-[var(--accent-green-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-green)]">
            {formatNumber(kpis.unitsSold)} {t.dashboard.kpis.unitsSuffix}
          </span>
        </div>
      </button>

      {/* 2. Gross Profit */}
      <button
        type="button"
        onClick={() =>
          onSelectKpi({
            id: "grossProfit",
            title: t.dashboard.kpis.grossProfitTitle,
            value: formatUZS(kpis.grossProfit, currency),
            subline: `${t.dashboard.kpis.marginLabel} ${kpis.grossMarginPct}% (+${kpis.grossDeltaPct}%)`,
            targetRoute: ROUTES.FINANCE,
          })
        }
        className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-left shadow-2xs transition-all hover:border-[var(--border-active)] hover:shadow-sm"
      >
        <div className="text-[12.5px] font-medium text-[var(--text-secondary)]">
          {t.dashboard.kpis.grossProfitTitle}
        </div>

        <div className="mt-2.5 text-[19px] font-bold tracking-tight text-[var(--text-primary)]">
          {formatUZS(kpis.grossProfit, currency)}
        </div>

        <div className="mt-2 space-y-1.5">
          <div className="text-[11.5px] text-[var(--text-muted)]">
            {t.dashboard.kpis.marginLabel} {kpis.grossMarginPct}%
          </div>
          <span className="inline-flex items-center rounded-md bg-[var(--accent-green-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-green)]">
            +{kpis.grossDeltaPct}%
          </span>
        </div>
      </button>

      {/* 3. Net Profit */}
      <button
        type="button"
        onClick={() =>
          onSelectKpi({
            id: "netProfit",
            title: t.dashboard.kpis.netProfitTitle,
            value: formatUZS(kpis.netProfit, currency),
            subline: t.dashboard.kpis.netProfitSub,
            targetRoute: ROUTES.REPORTS,
          })
        }
        className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-left shadow-2xs transition-all hover:border-[var(--border-active)] hover:shadow-sm"
      >
        <div className="text-[12.5px] font-medium text-[var(--text-secondary)]">
          {t.dashboard.kpis.netProfitTitle}
        </div>

        <div className="mt-2.5 text-[19px] font-bold tracking-tight text-[var(--text-primary)]">
          {formatUZS(kpis.netProfit, currency)}
        </div>

        <div className="mt-2 text-[11.5px] text-[var(--text-muted)]">
          {t.dashboard.kpis.netProfitSub}
        </div>
      </button>

      {/* 4. Expenses */}
      <button
        type="button"
        onClick={() =>
          onSelectKpi({
            id: "expenses",
            title: t.dashboard.kpis.expensesTitle,
            value: formatUZS(kpis.expenses, currency),
            subline: t.dashboard.kpis.expensesSub,
            targetRoute: ROUTES.FINANCE,
          })
        }
        className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-left shadow-2xs transition-all hover:border-[var(--border-active)] hover:shadow-sm"
      >
        <div className="text-[12.5px] font-medium text-[var(--text-secondary)]">
          {t.dashboard.kpis.expensesTitle}
        </div>

        <div className="mt-2.5 text-[19px] font-bold tracking-tight text-[var(--text-primary)]">
          {formatUZS(kpis.expenses, currency)}
        </div>

        <div className="mt-2 space-y-2">
          <div className="text-[11.5px] text-[var(--text-muted)]">
            {t.dashboard.kpis.expensesSub}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-gold)] transition-all duration-300"
              style={{ width: `${kpis.expensesBudgetRatio}%` }}
            />
          </div>
        </div>
      </button>

      {/* 5. Client Debts */}
      <button
        type="button"
        onClick={() =>
          onSelectKpi({
            id: "debts",
            title: t.dashboard.kpis.debtsTitle,
            value: formatUZS(kpis.clientDebts, currency),
            subline: `${kpis.debtorsCount} ${t.dashboard.kpis.debtsClientsSuffix}`,
            targetRoute: ROUTES.CLIENTS,
          })
        }
        className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-left shadow-2xs transition-all hover:border-[var(--border-active)] hover:shadow-sm"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)]">
            {t.dashboard.kpis.debtsTitle}
          </span>
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-amber-bg)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-amber)]" />
          </span>
        </div>

        <div className="mt-2.5 text-[19px] font-bold tracking-tight text-[var(--text-primary)]">
          {formatUZS(kpis.clientDebts, currency)}
        </div>

        <div className="mt-2 text-[11.5px] text-[var(--text-muted)]">
          {kpis.debtorsCount} {t.dashboard.kpis.debtsClientsSuffix}
        </div>
      </button>

      {/* 6. Stock Value */}
      <button
        type="button"
        onClick={() =>
          onSelectKpi({
            id: "stock",
            title: t.dashboard.kpis.stockTitle,
            value: formatUZS(kpis.stockValue, currency),
            subline: `${formatNumber(kpis.stockUnits)} ${t.dashboard.kpis.stockSub}`,
            targetRoute: ROUTES.WAREHOUSE,
          })
        }
        className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-left shadow-2xs transition-all hover:border-[var(--border-active)] hover:shadow-sm"
      >
        <div className="text-[12.5px] font-medium text-[var(--text-secondary)]">
          {t.dashboard.kpis.stockTitle}
        </div>

        <div className="mt-2.5 text-[19px] font-bold tracking-tight text-[var(--text-primary)]">
          {formatUZS(kpis.stockValue, currency)}
        </div>

        <div className="mt-2 text-[11.5px] text-[var(--text-muted)]">
          {formatNumber(kpis.stockUnits)} {t.dashboard.kpis.stockSub}
        </div>
      </button>
    </div>
  );
}
