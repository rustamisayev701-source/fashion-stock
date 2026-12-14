"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import { salesApi } from "@/lib/api/sales";
import { BASE_URLS } from "@/lib/api/config";
import type {
  DeliveryStatus,
  PaymentStatus,
  SaleFilterTab,
  SalesOverviewResponse,
} from "@/lib/api/types";
import { buildMockSalesOverview } from "@/lib/mock/modules";
import { formatNumber, formatUZS, getLocalizedText } from "@/lib/mock/dashboard";
import { CoatIllustration } from "@/components/dashboard/CoatIllustration";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

const SALE_TABS: SaleFilterTab[] = [
  "all",
  "wholesale",
  "processing",
  "shipped",
  "debt",
];

const PAYMENT_BADGE: Record<PaymentStatus, "success" | "warning" | "info"> = {
  paid: "success",
  partial: "warning",
  pending: "info",
};

const DELIVERY_BADGE: Record<DeliveryStatus, "muted" | "warning"> = {
  shipped: "muted",
  assembling: "warning",
};

export function SalesView() {
  const { locale, t } = useI18n();
  const { currency, warehouse } = useAppFilters();

  const [tab, setTab] = useState<SaleFilterTab>("all");
  const [data, setData] = useState<SalesOverviewResponse>(() => ({
    kpis: {
      ordersCount: 0,
      ordersDeltaPct: 0,
      revenueUZS: 0,
      marginPct: 0,
      averageCheckUZS: 0,
      debtUZS: 0,
      debtorsCount: 0,
    },
    items: [],
    source: "backend",
  }));
  const [newOpen, setNewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [clientName, setClientName] = useState("Malika Optom");
  const [city, setCity] = useState("Ташкент");
  const [productLabel, setProductLabel] = useState("Пальто шерстяное");
  const [qty, setQty] = useState("24");
  const [amount, setAmount] = useState("36000000");
  const [paymentMethod, setPaymentMethod] = useState("Р/с");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("paid");

  useEffect(() => {
    let active = true;
    salesApi
      .getList({ tab, warehouse })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        // Handled by mock fallback
      });
    return () => {
      active = false;
    };
  }, [tab, warehouse]);

  const filteredOrders = useMemo(() => {
    return data.items.filter((o) => {
      if (tab === "wholesale") return o.isWholesale;
      if (tab === "processing") return o.deliveryStatus === "assembling";
      if (tab === "shipped") return o.deliveryStatus === "shipped";
      if (tab === "debt") return o.paymentStatus !== "paid";
      return true;
    });
  }, [data.items, tab]);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await salesApi.create({
        clientName: clientName.trim() || "Optom Partner",
        clientCityRu: city.trim() || "Ташкент",
        productLabelRu: productLabel.trim() || "Пальто",
        qty: Number(qty) || 1,
        amountUZS: Number(amount) || 10_000_000,
        paymentMethodRu: paymentMethod,
        paymentStatus,
      });
      setData((prev) => ({
        ...prev,
        kpis: {
          ...prev.kpis,
          ordersCount: prev.kpis.ordersCount + 1,
          revenueUZS: prev.kpis.revenueUZS + created.amountUZS,
        },
        items: [created, ...prev.items],
      }));
      setNewOpen(false);
      setToast(t.salesPage.modal.createdToast);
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

      {/* Top Tabs + New Order */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
          {SALE_TABS.map((key) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {t.salesPage.tabs[key]}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="muted" className="hidden font-mono text-[10.5px] xl:inline-flex">
            {BASE_URLS.base_url_sales}
          </Badge>
          <Button type="button" onClick={() => setNewOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.salesPage.newOrder}</span>
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.salesPage.kpis.ordersMonth}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-2xl font-bold text-[var(--text-primary)]">
                {formatNumber(data.kpis.ordersCount)}
              </span>
              <Badge variant="success">+{data.kpis.ordersDeltaPct}%</Badge>
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              +12.4% {t.salesPage.kpis.vsLastMonth}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.salesPage.kpis.revenue}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.revenueUZS, currency)}
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {t.salesPage.kpis.margin} {data.kpis.marginPct}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.salesPage.kpis.avgCheck}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.averageCheckUZS, currency)}
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {t.salesPage.kpis.operatingProfit}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.salesPage.kpis.debt}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.debtUZS, currency)}
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {data.kpis.debtorsCount} {t.salesPage.kpis.wholesaleBuyers}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardContent className="p-5">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead>{t.salesPage.table.orderId}</TableHead>
                <TableHead>{t.salesPage.table.date}</TableHead>
                <TableHead>{t.salesPage.table.client}</TableHead>
                <TableHead>{t.salesPage.table.products}</TableHead>
                <TableHead>{t.salesPage.table.amount}</TableHead>
                <TableHead>{t.salesPage.table.paymentMethod}</TableHead>
                <TableHead>{t.salesPage.table.paymentStatus}</TableHead>
                <TableHead className="text-right">
                  {t.salesPage.table.deliveryStatus}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {order.orderNumber}
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {getLocalizedText(locale, order.dateRu, order.dateUz)}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {order.clientName}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {getLocalizedText(
                        locale,
                        order.clientCityRu,
                        order.clientCityUz
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <CoatIllustration styleType="trench-beige" />
                      <span className="font-medium text-[var(--text-primary)]">
                        {getLocalizedText(
                          locale,
                          order.productLabelRu,
                          order.productLabelUz
                        )}{" "}
                        • {order.qty} {t.dashboard.popularModels.unitsShort}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-[var(--text-primary)]">
                    {formatUZS(order.amountUZS, currency)}
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {getLocalizedText(
                      locale,
                      order.paymentMethodRu,
                      order.paymentMethodUz
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={PAYMENT_BADGE[order.paymentStatus]}>
                      {t.salesPage.paymentStatuses[order.paymentStatus]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={DELIVERY_BADGE[order.deliveryStatus]}>
                      {t.salesPage.deliveryStatuses[order.deliveryStatus]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* New Wholesale Order Dialog */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t.salesPage.modal.title}</DialogTitle>
            <DialogDescription>{t.salesPage.modal.subtitle}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateOrder} className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.salesPage.modal.clientName}
                </label>
                <Input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.salesPage.modal.city}
                </label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                {t.salesPage.modal.product}
              </label>
              <Input
                value={productLabel}
                onChange={(e) => setProductLabel(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.salesPage.modal.qty}
                </label>
                <Input
                  type="number"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.salesPage.modal.amount}
                </label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.salesPage.modal.paymentMethod}
                </label>
                <Input
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.salesPage.modal.paymentStatus}
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) =>
                    setPaymentStatus(e.target.value as PaymentStatus)
                  }
                  className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                >
                  <option value="paid">{t.salesPage.paymentStatuses.paid}</option>
                  <option value="partial">
                    {t.salesPage.paymentStatuses.partial}
                  </option>
                  <option value="pending">
                    {t.salesPage.paymentStatuses.pending}
                  </option>
                </select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setNewOpen(false)}
              >
                {t.dashboard.detailModal.close}
              </Button>
              <Button type="submit" disabled={saving}>
                {t.salesPage.modal.submit}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
