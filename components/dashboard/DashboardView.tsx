"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Filter,
  RefreshCw,
  ChevronDown,
  Check,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { PeriodKey } from "@/lib/i18n/types";
import { useAppFilters } from "@/components/providers/AppProviders";
import { dashboardApi } from "@/lib/api/dashboard";
import type { DashboardSummaryResponse } from "@/lib/api/types";
import {
  formatNumber,
  formatUZS,
  getDashboardSnapshot,
  getLocalizedText,
  type LowStockItem,
  type SaleStatus,
  type WarehouseId,
} from "@/lib/mock/dashboard";
import { KpiCardRow, type SelectedKpiInfo } from "./KpiCardRow";
import { SalesProfitChart } from "./SalesProfitChart";
import { CoatIllustration } from "./CoatIllustration";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PERIOD_KEYS: PeriodKey[] = ["today", "yesterday", "week", "month", "custom"];

const STATUS_BADGE_VARIANT: Record<SaleStatus, "success" | "warning" | "info"> = {
  paid: "success",
  partial: "warning",
  transit: "info",
};

export function DashboardView() {
  const { locale, t } = useI18n();
  const { warehouse, setWarehouse, currency } = useAppFilters();

  const [period, setPeriod] = useState<PeriodKey>("today");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedKpi, setSelectedKpi] = useState<SelectedKpiInfo | null>(null);
  const [draftItem, setDraftItem] = useState<LowStockItem | null>(null);
  const [submittingDraft, setSubmittingDraft] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<DashboardSummaryResponse>(() => ({
    kpis: {
      sales: 0,
      salesDeltaPct: 0,
      unitsSold: 0,
      grossProfit: 0,
      grossMarginPct: 0,
      grossDeltaPct: 0,
      netProfit: 0,
      expenses: 0,
      expensesBudgetRatio: 0,
      clientDebts: 0,
      debtorsCount: 0,
      stockValue: 0,
      stockUnits: 0,
    },
    chart: [],
    popularModels: [],
    lowStock: [],
    recentSales: [],
    lastUpdated: "",
    source: "backend",
  }));

  useEffect(() => {
    let active = true;
    dashboardApi
      .getSummary({ period, warehouse })
      .then((res) => {
        if (active) setSnapshot(res);
      })
      .catch(() => {
        // Fallback already handled inside dashboardApi
      });
    return () => {
      active = false;
    };
  }, [period, warehouse]);

  const warehouseOptions: { id: WarehouseId; label: string }[] = [
    { id: "all", label: t.warehouses.all },
    { id: "mainTashkent", label: t.warehouses.mainTashkent },
    { id: "chilanzar", label: t.warehouses.chilanzar },
    { id: "sergeli", label: t.warehouses.sergeli },
  ];

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const fresh = await dashboardApi.getSummary({ period, warehouse });
      setSnapshot(fresh);
    } finally {
      window.setTimeout(() => setIsRefreshing(false), 350);
    }
  };

  const handleConfirmOrderDraft = async () => {
    if (!draftItem) return;
    setSubmittingDraft(true);
    try {
      await dashboardApi.createOrderDraft({
        sku: draftItem.sku,
        quantity: draftItem.recommendedOrderQty,
        estimatedTotalUZS: draftItem.estimatedOrderTotalUZS,
        warehouse,
      });
      setDraftItem(null);
      setToastMsg(t.dashboard.lowStock.orderCreatedToast);
      window.setTimeout(() => setToastMsg(null), 3200);
    } finally {
      setSubmittingDraft(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--border-active)] bg-[var(--bg-card)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--accent-green)]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Controls Bar: Period Tabs + Warehouse Filter + Updated Timestamp */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Period Segmented Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
            {PERIOD_KEYS.map((key) => {
              const active = period === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPeriod(key)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {t.periods[key]}
                </button>
              );
            })}
          </div>

          {/* Warehouse Filter shadcn DropdownMenu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="default">
                <Filter className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <span>
                  {warehouse === "all"
                    ? t.warehouses.filterButton
                    : warehouseOptions.find((w) => w.id === warehouse)?.label}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              {warehouseOptions.map((opt) => (
                <DropdownMenuItem
                  key={opt.id}
                  onClick={() => setWarehouse(opt.id)}
                >
                  <span>{opt.label}</span>
                  {warehouse === opt.id && (
                    <Check className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Refresh Indicator + Mock Badge */}
        <div className="flex items-center gap-3">
          <Badge variant="muted" className="hidden sm:inline-flex">
            {t.dashboard.demoBanner}
          </Badge>
          <button
            type="button"
            onClick={handleRefresh}
            className="flex cursor-pointer items-center gap-1.5 text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-[var(--accent-gold)]" : ""}`}
            />
            <span>{t.periods.updatedLabel}</span>
          </button>
        </div>
      </div>

      {/* Row 1: 6 KPI Cards */}
      <KpiCardRow
        kpis={snapshot.kpis}
        currency={currency}
        onSelectKpi={setSelectedKpi}
      />

      {/* Row 2: Sales & Profit Chart + Popular Models */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <SalesProfitChart data={snapshot.chart} locale={locale} />
        </div>

        <Card className="flex flex-col xl:col-span-5">
          <CardHeader>
            <CardTitle>{t.dashboard.popularModels.title}</CardTitle>
            <CardDescription>{t.dashboard.popularModels.subtitle}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-3.5">
            {snapshot.popularModels?.map((model) => (
              <div
                key={model.id}
                className="flex items-center justify-between gap-3 rounded-xl p-1.5 transition-colors hover:bg-[var(--bg-subtle)]/50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <CoatIllustration styleType={model.coatStyle} />
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {getLocalizedText(locale, model.nameRu, model.nameUz)}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--text-muted)]">
                      {model.sku}
                    </div>
                  </div>
                </div>

                <div className="w-44 shrink-0 text-right sm:w-48">
                  <div className="text-[12px] font-semibold text-[var(--text-primary)]">
                    {formatNumber(model.units)} {t.dashboard.popularModels.unitsShort} •{" "}
                    {formatUZS(model.amount, currency)}
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-gold)]"
                      style={{ width: `${model.progressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Low Stock & Reorder Recommendations + Recent Wholesale Sales */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Low Stock Table */}
        <Card className="xl:col-span-6">
          <CardHeader>
            <CardTitle>{t.dashboard.lowStock.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table className="min-w-[520px]">
              <TableHeader>
                <TableRow>
                  <TableHead>{t.dashboard.lowStock.colSku}</TableHead>
                  <TableHead>{t.dashboard.lowStock.colStock}</TableHead>
                  <TableHead>{t.dashboard.lowStock.colVelocity}</TableHead>
                  <TableHead>{t.dashboard.lowStock.colRecommendation}</TableHead>
                  <TableHead className="text-right">
                    {t.dashboard.lowStock.colAction}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {snapshot.lowStock?.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-[12px] font-semibold text-[var(--text-primary)]">
                      {item.sku}
                    </TableCell>
                    <TableCell className="text-[13px] font-medium text-[var(--text-primary)]">
                      {item.currentStock}
                    </TableCell>
                    <TableCell className="text-[12.5px] text-[var(--text-secondary)]">
                      {getLocalizedText(
                        locale,
                        item.velocityTextRu,
                        item.velocityTextUz
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-[var(--text-primary)]">
                        {getLocalizedText(
                          locale,
                          item.recommendationTitleRu,
                          item.recommendationTitleUz
                        )}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {item.recommendationDetail}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setDraftItem(item)}
                      >
                        {t.dashboard.lowStock.createOrder}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Recent Wholesale Sales Table */}
        <Card className="xl:col-span-6">
          <CardHeader>
            <CardTitle>{t.dashboard.recentSales.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table className="min-w-[520px]">
              <TableHeader>
                <TableRow>
                  <TableHead>{t.dashboard.recentSales.colClient}</TableHead>
                  <TableHead>{t.dashboard.recentSales.colSku}</TableHead>
                  <TableHead>{t.dashboard.recentSales.colQty}</TableHead>
                  <TableHead>{t.dashboard.recentSales.colAmount}</TableHead>
                  <TableHead className="text-right">
                    {t.dashboard.recentSales.colStatus}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {snapshot.recentSales?.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>
                      <div className="font-semibold text-[var(--text-primary)]">
                        {getLocalizedText(locale, sale.modelRu, sale.modelUz)}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {sale.clientName}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-[11.5px] text-[var(--text-secondary)]">
                      {sale.sku}
                    </TableCell>
                    <TableCell className="text-[13px] font-medium text-[var(--text-primary)]">
                      {sale.qty}
                    </TableCell>
                    <TableCell className="font-semibold text-[var(--text-primary)]">
                      {formatUZS(sale.amount, currency)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={STATUS_BADGE_VARIANT[sale.status]}>
                        {t.dashboard.recentSales.statuses[sale.status]}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* KPI Drill-down shadcn Dialog */}
      <Dialog open={Boolean(selectedKpi)} onOpenChange={(open) => !open && setSelectedKpi(null)}>
        <DialogContent>
          {selectedKpi && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedKpi.title}</DialogTitle>
                <div className="pt-1 text-2xl font-bold text-[var(--accent-gold)]">
                  {selectedKpi.value}
                </div>
              </DialogHeader>

              <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3 text-xs text-[var(--text-secondary)]">
                <div className="font-medium text-[var(--text-primary)]">
                  {selectedKpi.subline}
                </div>
                <p className="mt-1.5 leading-relaxed text-[var(--text-muted)]">
                  {t.dashboard.detailModal.mockNote}
                </p>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedKpi(null)}
                >
                  {t.dashboard.detailModal.close}
                </Button>
                <Button asChild>
                  <Link
                    href={selectedKpi.targetRoute}
                    onClick={() => setSelectedKpi(null)}
                  >
                    <span>{t.dashboard.detailModal.goToSection}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Supplier Order Draft shadcn Dialog */}
      <Dialog open={Boolean(draftItem)} onOpenChange={(open) => !open && setDraftItem(null)}>
        <DialogContent>
          {draftItem && (
            <>
              <DialogHeader>
                <DialogTitle>{t.dashboard.detailModal.orderDraftTitle}</DialogTitle>
                <DialogDescription>
                  {t.dashboard.detailModal.orderDraftSubtitle}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-3 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">SKU</span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {draftItem.sku}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">
                    {t.dashboard.detailModal.supplierLabel}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {getLocalizedText(
                      locale,
                      draftItem.supplierOriginRu,
                      draftItem.supplierOriginUz
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">
                    {t.dashboard.detailModal.recommendedQtyLabel}
                  </span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {draftItem.recommendedOrderQty} {t.dashboard.lowStock.unitsShort}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2">
                  <span className="text-[var(--text-muted)]">
                    {t.dashboard.detailModal.estimatedTotalLabel}
                  </span>
                  <span className="font-bold text-[var(--accent-gold)]">
                    {formatUZS(draftItem.estimatedOrderTotalUZS, currency)}
                  </span>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDraftItem(null)}
                >
                  {t.dashboard.detailModal.close}
                </Button>
                <Button
                  type="button"
                  disabled={submittingDraft}
                  onClick={handleConfirmOrderDraft}
                >
                  {t.dashboard.detailModal.confirmDraft}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
