"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  ClipboardCheck,
  PackagePlus,
  RefreshCw,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import { warehouseApi } from "@/lib/api/warehouse";
import { BASE_URLS } from "@/lib/api/config";
import type { WarehouseOverviewResponse } from "@/lib/api/types";
import { buildMockWarehouseOverview } from "@/lib/mock/modules";
import {
  formatNumber,
  formatUZS,
  getLocalizedText,
  type WarehouseId,
} from "@/lib/mock/dashboard";
import { CoatIllustration } from "@/components/dashboard/CoatIllustration";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

type ActionType = "inventory" | "transfer" | "intake";

function SizeBarCell({ value }: { value: number }) {
  const barColor =
    value >= 40
      ? "bg-[var(--accent-green)]"
      : value >= 20
        ? "bg-[var(--accent-amber)]"
        : "bg-[var(--accent-red)]";
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-medium text-[var(--text-primary)]">{value}</span>
      <span className={`h-1 w-6 rounded-full ${barColor}`} />
    </div>
  );
}

export function WarehouseView() {
  const { locale, t } = useI18n();
  const { warehouse, setWarehouse, currency } = useAppFilters();

  const [data, setData] = useState<WarehouseOverviewResponse>(() => ({
    kpis: {
      totalValueUZS: 0,
      totalUnits: 0,
      receivedUnits: 0,
      shippedUnits: 0,
      reservedUnits: 0,
    },
    items: [],
    matrix: [],
    movements: [],
    source: "backend",
  }));
  const [syncing, setSyncing] = useState(false);
  const [actionModal, setActionModal] = useState<ActionType | null>(null);
  const [sku, setSku] = useState("COAT-01-BLK");
  const [qty, setQty] = useState("25");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    warehouseApi
      .getOverview(warehouse)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        // Handled by mock fallback
      });
    return () => {
      active = false;
    };
  }, [warehouse]);

  const warehouseTabs: { id: WarehouseId; label: string }[] = [
    { id: "all", label: t.warehouses.all },
    { id: "mainTashkent", label: t.warehouses.mainTashkent },
    { id: "chilanzar", label: t.warehouses.chilanzar },
    { id: "sergeli", label: t.warehouses.sergeli },
  ];

  const handleSync = async () => {
    setSyncing(true);
    try {
      const fresh = await warehouseApi.getOverview(warehouse);
      setData(fresh);
    } finally {
      window.setTimeout(() => setSyncing(false), 350);
    }
  };

  const handleSubmitAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionModal) return;
    setSubmitting(true);
    try {
      const movement = await warehouseApi.submitAction({
        type: actionModal,
        sku: sku.trim() || "COAT-01",
        quantity: Number(qty) || 10,
        note: note.trim(),
        warehouse,
      });
      setData((prev) => ({
        ...prev,
        kpis:
          actionModal === "intake"
            ? {
                ...prev.kpis,
                totalUnits: prev.kpis.totalUnits + (Number(qty) || 0),
                receivedUnits: prev.kpis.receivedUnits + (Number(qty) || 0),
              }
            : prev.kpis,
        movements: [movement, ...prev.movements],
      }));
      setActionModal(null);
      setNote("");
      setToast(t.warehousePage.modal.doneToast);
      window.setTimeout(() => setToast(null), 3000);
    } finally {
      setSubmitting(false);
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

      {/* Warehouse Switcher + Sync */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
          {warehouseTabs.map((wt) => (
            <button
              key={wt.id}
              type="button"
              onClick={() => setWarehouse(wt.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                warehouse === wt.id
                  ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {wt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="muted" className="hidden font-mono text-[10.5px] xl:inline-flex">
            {BASE_URLS.base_url_warehouse}
          </Badge>
          <span className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <RefreshCw
              className={`h-3.5 w-3.5 ${syncing ? "animate-spin text-[var(--accent-gold)]" : ""}`}
            />
            {t.periods.updatedLabel}
          </span>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.warehousePage.kpis.totalStock}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.totalValueUZS, currency)}
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {formatNumber(data.kpis.totalUnits)} {t.warehousePage.kpis.unitsSuffix}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.warehousePage.kpis.receivedMonth}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-green)]">
              +{formatNumber(data.kpis.receivedUnits)}{" "}
              {t.warehousePage.kpis.unitsSuffix}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.warehousePage.kpis.shippedMonth}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-red)]">
              -{formatNumber(data.kpis.shippedUnits)}{" "}
              {t.warehousePage.kpis.unitsSuffix}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.warehousePage.kpis.reserved}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.reservedUnits)}{" "}
              {t.warehousePage.kpis.unitsSuffix}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Button type="button" variant="outline" size="sm" onClick={handleSync}>
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
          <span>{t.warehousePage.syncButton}</span>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setActionModal("inventory")}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>{t.warehousePage.actions.inventory}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setActionModal("transfer")}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>{t.warehousePage.actions.transfer}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setActionModal("intake")}
          >
            <PackagePlus className="h-3.5 w-3.5" />
            <span>{t.warehousePage.actions.intake}</span>
          </Button>
        </div>
      </div>

      {/* Split Layout: Size Matrix Table + Movements Feed */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardContent className="p-5">
            <Table className="min-w-[680px]">
              <TableHeader>
                <TableRow>
                  <TableHead>{t.warehousePage.table.sku}</TableHead>
                  <TableHead>{t.warehousePage.table.name}</TableHead>
                  <TableHead className="text-center">44</TableHead>
                  <TableHead className="text-center">46</TableHead>
                  <TableHead className="text-center">48</TableHead>
                  <TableHead className="text-center">50</TableHead>
                  <TableHead className="text-center">52</TableHead>
                  <TableHead className="text-center">54</TableHead>
                  <TableHead>{t.warehousePage.table.reserve}</TableHead>
                  <TableHead>{t.warehousePage.table.retail}</TableHead>
                  <TableHead className="text-right">
                    {t.warehousePage.table.velocity}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.matrix.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {row.sku}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <CoatIllustration styleType={row.coatStyle} />
                        <div>
                          <div className="font-semibold text-[var(--text-primary)]">
                            {getLocalizedText(locale, row.nameRu, row.nameUz)}
                          </div>
                          <div className="font-mono text-[10.5px] text-[var(--text-muted)]">
                            {row.variantSku}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <SizeBarCell value={row.sizes.s44} />
                    </TableCell>
                    <TableCell>
                      <SizeBarCell value={row.sizes.s46} />
                    </TableCell>
                    <TableCell>
                      <SizeBarCell value={row.sizes.s48} />
                    </TableCell>
                    <TableCell>
                      <SizeBarCell value={row.sizes.s50} />
                    </TableCell>
                    <TableCell>
                      <SizeBarCell value={row.sizes.s52} />
                    </TableCell>
                    <TableCell>
                      <SizeBarCell value={row.sizes.s54} />
                    </TableCell>
                    <TableCell className="font-semibold text-[var(--text-primary)]">
                      {row.reserve}
                    </TableCell>
                    <TableCell className="text-[var(--text-secondary)]">
                      {row.retailUnits}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-[var(--text-primary)]">
                      {row.turnoverLabel}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Right Feed: Stock Movements */}
        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>{t.warehousePage.movementsTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.movements.map((mv) => (
              <div
                key={mv.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-[var(--text-primary)]">
                    {getLocalizedText(locale, mv.titleRu, mv.titleUz)}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {getLocalizedText(locale, mv.subtitleRu, mv.subtitleUz)}
                  </div>
                  <div className="text-[10.5px] text-[var(--text-muted)]">
                    {getLocalizedText(locale, mv.timeRu, mv.timeUz)}
                  </div>
                </div>
                <Badge variant={mv.deltaUnits >= 0 ? "success" : "danger"}>
                  {mv.deltaUnits >= 0 ? `+${mv.deltaUnits}` : mv.deltaUnits}{" "}
                  {t.warehousePage.kpis.unitsSuffix}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Warehouse Action Dialog */}
      <Dialog
        open={Boolean(actionModal)}
        onOpenChange={(open) => !open && setActionModal(null)}
      >
        <DialogContent className="max-w-md">
          {actionModal && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {t.warehousePage.actions[actionModal]}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmitAction} className="mt-3 space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {t.warehousePage.modal.sku}
                  </label>
                  <Input
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {t.warehousePage.modal.qty}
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
                    {t.warehousePage.modal.note}
                  </label>
                  <Input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="№ документа / комментарий"
                  />
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActionModal(null)}
                  >
                    {t.dashboard.detailModal.close}
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {t.warehousePage.modal.submit}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
