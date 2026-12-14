"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Search, ShoppingBag } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import { recommendationsApi } from "@/lib/api/modules";
import { BASE_URLS } from "@/lib/api/config";
import type {
  PriorityLevel,
  RecommendationsOverviewResponse,
} from "@/lib/api/types_extra";
import { buildMockRecommendationsOverview } from "@/lib/mock/modules_extra";
import { formatNumber, formatUZS, getLocalizedText } from "@/lib/mock/dashboard";
import { CoatIllustration } from "@/components/dashboard/CoatIllustration";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PRIORITY_BADGE: Record<PriorityLevel, "danger" | "warning" | "muted"> = {
  critical: "danger",
  high: "warning",
  medium: "muted",
};

export function RecommendationsView() {
  const { locale, t } = useI18n();
  const { currency, warehouse, setWarehouse } = useAppFilters();

  const [tab, setTab] = useState<"recommendations" | "forecast">("recommendations");
  const [urgency, setUrgency] = useState<"all" | PriorityLevel>("all");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<RecommendationsOverviewResponse>(() => ({
    kpis: {
      deficitSkus: 0,
      recommendedUnits: 0,
      estimatedCostUZS: 0,
      lostProfitForecastUZS: 0,
    },
    items: [],
    source: "backend",
  }));
  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    recommendationsApi
      .getList()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.items.filter((item) => {
      if (item.hidden) return false;
      const urgOk = urgency === "all" || item.priority === urgency;
      const searchOk =
        !q ||
        item.sku.toLowerCase().includes(q) ||
        item.variantSku.toLowerCase().includes(q) ||
        item.nameRu.toLowerCase().includes(q) ||
        item.nameUz.toLowerCase().includes(q);
      return urgOk && searchOk;
    });
  }, [data.items, urgency, search]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const handleBulkOrder = async () => {
    const skus = filtered.map((i) => i.variantSku);
    await recommendationsApi.createBulkOrder(skus);
    setOrderedIds(filtered.map((i) => i.id));
    showToast(t.recommendationsPage.bulkOrderToast);
  };

  const handleSingleOrder = async (id: string, sku: string) => {
    await recommendationsApi.createBulkOrder([sku]);
    setOrderedIds((prev) => [...prev, id]);
    showToast(t.recommendationsPage.singleOrderToast);
  };

  const handleHide = (id: string) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, hidden: true } : it)),
    }));
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--border-active)] bg-[var(--bg-card)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--accent-green)]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
          {(["recommendations", "forecast"] as const).map((key) => (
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
              {t.recommendationsPage.tabs[key]}
            </button>
          ))}
        </div>

        <Badge variant="muted" className="hidden font-mono text-[10.5px] xl:inline-flex">
          {BASE_URLS.base_url_recommendations}
        </Badge>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.recommendationsPage.kpis.deficit}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {data.kpis.deficitSkus} SKU
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.recommendationsPage.kpis.recommended}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.recommendedUnits)}{" "}
              <span className="text-sm font-semibold text-[var(--text-muted)]">
                {t.recommendationsPage.kpis.unitsSuffix}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.recommendationsPage.kpis.estimatedSum}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.estimatedCostUZS, currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.recommendationsPage.kpis.lostProfit}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-red)]">
              {formatUZS(data.kpis.lostProfitForecastUZS, currency)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters + Bulk Order */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <div className="mb-1 text-[11px] font-medium text-[var(--text-muted)]">
              {t.recommendationsPage.warehouseLabel}
            </div>
            <select
              value={warehouse}
              onChange={(e) => setWarehouse(e.target.value as typeof warehouse)}
              className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
            >
              <option value="all">{t.warehouses.all}</option>
              <option value="mainTashkent">{t.warehouses.mainTashkent}</option>
              <option value="chilanzar">{t.warehouses.chilanzar}</option>
              <option value="sergeli">{t.warehouses.sergeli}</option>
            </select>
          </div>

          <div>
            <div className="mb-1 text-[11px] font-medium text-[var(--text-muted)]">
              {t.recommendationsPage.urgencyLabel}
            </div>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as "all" | PriorityLevel)}
              className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
            >
              <option value="all">{t.recommendationsPage.urgencyOptions.all}</option>
              <option value="critical">
                {t.recommendationsPage.urgencyOptions.critical}
              </option>
              <option value="high">{t.recommendationsPage.urgencyOptions.high}</option>
              <option value="medium">
                {t.recommendationsPage.urgencyOptions.medium}
              </option>
            </select>
          </div>

          <div className="relative w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.recommendationsPage.searchPlaceholder}
              className="pl-8"
            />
          </div>
        </div>

        <Button type="button" onClick={handleBulkOrder}>
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>{t.recommendationsPage.bulkOrderBtn}</span>
        </Button>
      </div>

      {/* Recommendations Table */}
      <Card>
        <CardContent className="p-5">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead>{t.recommendationsPage.table.sku}</TableHead>
                <TableHead>{t.recommendationsPage.table.product}</TableHead>
                <TableHead>{t.recommendationsPage.table.stock}</TableHead>
                <TableHead>{t.recommendationsPage.table.speed}</TableHead>
                <TableHead>{t.recommendationsPage.table.daysLeft}</TableHead>
                <TableHead>{t.recommendationsPage.table.recommended}</TableHead>
                <TableHead>{t.recommendationsPage.table.priority}</TableHead>
                <TableHead className="text-right">
                  {t.recommendationsPage.table.action}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => {
                const isOrdered = orderedIds.includes(item.id);
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {item.sku}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <CoatIllustration styleType={item.coatStyle} />
                        <div>
                          <div className="font-semibold text-[var(--text-primary)]">
                            {getLocalizedText(locale, item.nameRu, item.nameUz)}
                          </div>
                          <div className="font-mono text-[10.5px] text-[var(--text-muted)]">
                            {item.variantSku}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-[var(--text-primary)]">
                      {item.currentStock} {t.recommendationsPage.kpis.unitsSuffix}
                    </TableCell>
                    <TableCell className="text-[var(--text-secondary)]">
                      {item.salesSpeedPerDay} {t.recommendationsPage.table.perDay}
                    </TableCell>
                    <TableCell
                      className={`font-semibold ${
                        item.daysLeft <= 4
                          ? "text-[var(--accent-red)]"
                          : "text-[var(--accent-amber)]"
                      }`}
                    >
                      {item.daysLeft} {t.recommendationsPage.table.daysSuffix}
                    </TableCell>
                    <TableCell className="font-medium text-[var(--text-primary)]">
                      {getLocalizedText(
                        locale,
                        item.supplierHintRu,
                        item.supplierHintUz
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={PRIORITY_BADGE[item.priority]}>
                        {t.recommendationsPage.priorities[item.priority]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {item.priority === "medium" ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleHide(item.id)}
                        >
                          {t.recommendationsPage.table.hide}
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant={isOrdered ? "secondary" : "outline"}
                          size="sm"
                          disabled={isOrdered}
                          onClick={() => handleSingleOrder(item.id, item.variantSku)}
                        >
                          {t.recommendationsPage.table.createOrder}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
