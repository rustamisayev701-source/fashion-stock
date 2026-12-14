"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Bookmark, CheckCircle2, MoreHorizontal, Plus, Search } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import { purchasesApi } from "@/lib/api/modules";
import { BASE_URLS } from "@/lib/api/config";
import type {
  PurchaseStatus,
  PurchaseTab,
  PurchasesOverviewResponse,
} from "@/lib/api/types_extra";
import { buildMockPurchasesOverview } from "@/lib/mock/modules_extra";
import { formatNumber, formatUZS, getLocalizedText } from "@/lib/mock/dashboard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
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

const TABS: PurchaseTab[] = [
  "all",
  "draft",
  "in_transit",
  "received",
  "awaiting_payment",
];

const STATUS_VARIANT: Record<PurchaseStatus, "info" | "success" | "warning" | "muted"> = {
  in_transit: "info",
  received: "success",
  awaiting_payment: "warning",
  draft: "muted",
};

export function PurchasesView() {
  const { locale, t } = useI18n();
  const { currency } = useAppFilters();

  const [tab, setTab] = useState<PurchaseTab>("all");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<PurchasesOverviewResponse>(() => ({
    kpis: {
      inTransitUnits: 0,
      inTransitValueUZS: 0,
      expectedBatches: 0,
      monthlyTotalUZS: 0,
      paidPercent: 0,
    },
    items: [],
    source: "backend",
  }));
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [supplierName, setSupplierName] = useState("Tekstil Export");
  const [origin, setOrigin] = useState("Турция");
  const [qty, setQty] = useState("150");
  const [categoryLabel, setCategoryLabel] = useState("Пальто");
  const [totalUZS, setTotalUZS] = useState("115000000");
  const [prepaidPct, setPrepaidPct] = useState("50");
  const [expectedDate, setExpectedDate] = useState("15.12.2026");

  useEffect(() => {
    let active = true;
    purchasesApi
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
      const tabOk = tab === "all" || item.status === tab;
      const searchOk =
        !q ||
        item.poNumber.toLowerCase().includes(q) ||
        item.supplierName.toLowerCase().includes(q);
      return tabOk && searchOk;
    });
  }, [data.items, tab, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await purchasesApi.create({
        supplierName: supplierName.trim() || "Tekstil Export",
        supplierOriginRu: origin.trim() || "Турция",
        qty: Number(qty) || 100,
        categoryLabelRu: categoryLabel.trim() || "Пальто",
        totalUZS: Number(totalUZS) || 90_000_000,
        prepaidPct: Number(prepaidPct) || 50,
        expectedDate: expectedDate.trim() || "20.12.2026",
      });
      setData((prev) => ({
        ...prev,
        items: [created, ...prev.items],
      }));
      setCreateOpen(false);
      setToast(t.purchasesPage.modal.createdToast);
      window.setTimeout(() => setToast(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--border-active)] bg-[var(--bg-card)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--accent-green)]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Tabs + Create */}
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
              {t.purchasesPage.tabs[key]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="muted" className="hidden font-mono text-[10.5px] xl:inline-flex">
            {BASE_URLS.base_url_purchases}
          </Badge>
          <Button type="button" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.purchasesPage.createPurchase}</span>
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.purchasesPage.kpis.inTransit}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.inTransitUnits)}{" "}
              <span className="text-sm font-semibold text-[var(--text-muted)]">
                {t.purchasesPage.kpis.unitsSuffix}
              </span>
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {formatUZS(data.kpis.inTransitValueUZS, currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.purchasesPage.kpis.expectedBatches}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {data.kpis.expectedBatches} {t.purchasesPage.kpis.batchesSuffix}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.purchasesPage.kpis.monthlySum}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.monthlyTotalUZS, currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.purchasesPage.kpis.paidSuppliers}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-green)]">
              {data.kpis.paidPercent}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search + Quick Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.purchasesPage.searchPlaceholder}
            className="h-8 pl-8"
          />
        </div>
      </div>

      {/* Purchases Table */}
      <Card>
        <CardContent className="p-5">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead>{t.purchasesPage.table.poNumber}</TableHead>
                <TableHead>{t.purchasesPage.table.date}</TableHead>
                <TableHead>{t.purchasesPage.table.supplier}</TableHead>
                <TableHead>{t.purchasesPage.table.qty}</TableHead>
                <TableHead>{t.purchasesPage.table.total}</TableHead>
                <TableHead>{t.purchasesPage.table.prepaid}</TableHead>
                <TableHead>{t.purchasesPage.table.expectedDate}</TableHead>
                <TableHead>{t.purchasesPage.table.status}</TableHead>
                <TableHead className="text-right">
                  {t.purchasesPage.table.actions}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((po) => (
                <TableRow key={po.id}>
                  <TableCell className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {po.poNumber}
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {po.orderDate}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {po.supplierName}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {getLocalizedText(
                        locale,
                        po.supplierOriginRu,
                        po.supplierOriginUz
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {po.qty} {t.purchasesPage.kpis.unitsSuffix}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      ({getLocalizedText(locale, po.categoryLabelRu, po.categoryLabelUz)})
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-[var(--text-primary)]">
                    {formatUZS(po.totalUZS, currency)}
                  </TableCell>
                  <TableCell>
                    {po.prepaidPct === "debt" ? (
                      <span className="font-semibold text-[var(--accent-red)]">
                        {t.purchasesPage.table.debtLabel}
                      </span>
                    ) : (
                      <span
                        className={`font-semibold ${
                          po.prepaidPct === 100
                            ? "text-[var(--accent-green)]"
                            : "text-[var(--accent-amber)]"
                        }`}
                      >
                        {po.prepaidPct}%
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {po.expectedDate}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[po.status]}>
                      {t.purchasesPage.statuses[po.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button type="button" variant="ghost" size="icon">
                        <Bookmark className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon">
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Purchase Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t.purchasesPage.modal.title}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.purchasesPage.modal.supplier}
                </label>
                <Input
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.purchasesPage.modal.origin}
                </label>
                <Input
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.purchasesPage.modal.qty}
                </label>
                <Input
                  type="number"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.purchasesPage.modal.category}
                </label>
                <Input
                  value={categoryLabel}
                  onChange={(e) => setCategoryLabel(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.purchasesPage.modal.total}
                </label>
                <Input
                  type="number"
                  value={totalUZS}
                  onChange={(e) => setTotalUZS(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.purchasesPage.modal.prepaid}
                </label>
                <Input
                  type="number"
                  value={prepaidPct}
                  onChange={(e) => setPrepaidPct(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.purchasesPage.modal.expectedDate}
                </label>
                <Input
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                {t.dashboard.detailModal.close}
              </Button>
              <Button type="submit" disabled={saving}>
                {t.purchasesPage.modal.submit}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
