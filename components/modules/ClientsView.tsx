"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Filter,
  Plus,
  Search,
  UserPlus,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import { clientsApi } from "@/lib/api/clients";
import { BASE_URLS } from "@/lib/api/config";
import type {
  ClientItem,
  ClientSegment,
  ClientTier,
  ClientsOverviewResponse,
} from "@/lib/api/types";
import { buildMockClientsOverview } from "@/lib/mock/modules";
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

const CLIENT_TABS: ClientSegment[] = ["all", "vip", "new", "debtors"];

export function ClientsView() {
  const { locale, t } = useI18n();
  const { currency } = useAppFilters();

  const [segment, setSegment] = useState<ClientSegment>("all");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<ClientsOverviewResponse>(() => ({
    kpis: {
      activeClients: 0,
      clientsDeltaPct: 0,
      totalTurnoverUZS: 0,
      turnoverDeltaPct: 0,
      totalDebtUZS: 0,
      debtorsCount: 0,
      newThisMonth: 0,
    },
    items: [],
    source: "backend",
  }));
  const [addOpen, setAddOpen] = useState(false);
  const [payClient, setPayClient] = useState<ClientItem | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [city, setCity] = useState("Ташкент");
  const [phone, setPhone] = useState("+998 90 ");
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState<ClientTier>("vip");

  useEffect(() => {
    let active = true;
    clientsApi
      .getList({ segment, search })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        // Handled by mock fallback
      });
    return () => {
      active = false;
    };
  }, [segment, search]);

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.items.filter((c) => {
      const segOk =
        segment === "all"
          ? true
          : segment === "vip"
            ? c.tier === "vip"
            : segment === "new"
              ? c.isNew
              : c.currentDebtUZS > 0;
      const searchOk =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.cityRu.toLowerCase().includes(q) ||
        c.cityUz.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q);
      return segOk && searchOk;
    });
  }, [data.items, segment, search]);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const created = await clientsApi.create({
        name: name.trim(),
        cityRu: city.trim() || "Ташкент",
        phone: phone.trim(),
        email: email.trim() || "client@mail.uz",
        tier,
      });
      setData((prev) => ({
        ...prev,
        kpis: {
          ...prev.kpis,
          activeClients: prev.kpis.activeClients + 1,
          newThisMonth: prev.kpis.newThisMonth + 1,
        },
        items: [created, ...prev.items],
      }));
      setAddOpen(false);
      setName("");
      setEmail("");
      setToast(t.clientsPage.modal.createdToast);
      window.setTimeout(() => setToast(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handlePayDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payClient) return;
    const paid = Math.min(
      payClient.currentDebtUZS,
      Math.max(0, Number(payAmount) || 0)
    );
    if (paid <= 0) return;
    setSaving(true);
    try {
      await clientsApi.payDebt({ clientId: payClient.id, amountUZS: paid });
      setData((prev) => ({
        ...prev,
        kpis: {
          ...prev.kpis,
          totalDebtUZS: Math.max(0, prev.kpis.totalDebtUZS - paid),
        },
        items: prev.items.map((c) =>
          c.id === payClient.id
            ? { ...c, currentDebtUZS: Math.max(0, c.currentDebtUZS - paid) }
            : c
        ),
      }));
      setPayClient(null);
      setPayAmount("");
      setToast(
        locale === "ru"
          ? "Оплата долга зафиксирована"
          : "Qarz to‘lovi qayd etildi"
      );
      window.setTimeout(() => setToast(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ["Name", "City", "Phone", "Email", "Orders", "Total UZS", "Debt UZS", "Tier"],
      ...filteredClients.map((c) => [
        c.name,
        getLocalizedText(locale, c.cityRu, c.cityUz),
        c.phone,
        c.email,
        String(c.ordersCount),
        String(c.totalPurchasesUZS),
        String(c.currentDebtUZS),
        c.tier,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fashion-stock-clients.csv";
    link.click();
    URL.revokeObjectURL(url);
    setToast(t.clientsPage.modal.exportedToast);
    window.setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--border-active)] bg-[var(--bg-card)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--accent-green)]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Segment Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
          {CLIENT_TABS.map((tab) => {
            const active = segment === tab;
            const label =
              tab === "all"
                ? `${t.clientsPage.tabs.all} (${data.kpis.activeClients})`
                : tab === "debtors"
                  ? `${t.clientsPage.tabs.debtors} (${data.kpis.debtorsCount})`
                  : t.clientsPage.tabs[tab];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSegment(tab)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <Badge variant="muted" className="hidden font-mono text-[10.5px] xl:inline-flex">
          {BASE_URLS.base_url_clients}
        </Badge>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.clientsPage.kpis.activeClients}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.activeClients)}
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--accent-green)]">
              +{data.kpis.clientsDeltaPct}%{" "}
              <span className="text-[var(--text-muted)]">
                {t.clientsPage.kpis.vsLastMonth}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.clientsPage.kpis.totalTurnover}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.totalTurnoverUZS, currency)}
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--accent-green)]">
              +{data.kpis.turnoverDeltaPct}%{" "}
              <span className="text-[var(--text-muted)]">
                {t.clientsPage.kpis.vsLastMonth}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.clientsPage.kpis.totalDebt}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.totalDebtUZS, currency)}
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {data.kpis.debtorsCount} {t.clientsPage.kpis.wholesaleBuyers}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.clientsPage.kpis.newMonth}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-green)]">
              +{formatNumber(data.kpis.newThisMonth)}
            </div>
            <div className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {t.clientsPage.kpis.newSub}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter + Search + Export + Add Client */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSegment("all")}
          >
            <Filter className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>{t.productsPage.filter}</span>
          </Button>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.clientsPage.searchPlaceholder}
              className="h-8 pl-8"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" />
            <span>{t.clientsPage.exportExcel}</span>
          </Button>
          <Button type="button" size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.clientsPage.addClient}</span>
          </Button>
        </div>
      </div>

      {/* Clients Table */}
      <Card>
        <CardContent className="p-5">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead>{t.clientsPage.table.client}</TableHead>
                <TableHead>{t.clientsPage.table.contact}</TableHead>
                <TableHead>{t.clientsPage.table.ordersCount}</TableHead>
                <TableHead>{t.clientsPage.table.totalAmount}</TableHead>
                <TableHead>{t.clientsPage.table.currentDebt}</TableHead>
                <TableHead>{t.clientsPage.table.tier}</TableHead>
                <TableHead className="text-right">
                  {t.clientsPage.table.lastActivity}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {client.name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {getLocalizedText(locale, client.cityRu, client.cityUz)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-[var(--text-primary)]">
                      {client.phone}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {client.email}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-[var(--text-primary)]">
                    {client.ordersCount} {t.clientsPage.table.ordersSuffix}
                  </TableCell>
                  <TableCell className="font-semibold text-[var(--text-primary)]">
                    {formatUZS(client.totalPurchasesUZS, currency)}
                  </TableCell>
                  <TableCell>
                    {client.currentDebtUZS > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setPayClient(client);
                          setPayAmount(String(client.currentDebtUZS));
                        }}
                        className="cursor-pointer"
                      >
                        <Badge variant="warning" className="hover:opacity-85">
                          {formatUZS(client.currentDebtUZS, currency)}
                        </Badge>
                      </button>
                    ) : (
                      <span className="text-[var(--text-muted)]">
                        {formatUZS(0, currency)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={client.tier === "vip" ? "default" : "muted"}>
                      {t.clientsPage.tiers[client.tier]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-[var(--text-secondary)]">
                    {getLocalizedText(
                      locale,
                      client.lastActivityRu,
                      client.lastActivityUz
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pay Client Debt Dialog */}
      <Dialog
        open={Boolean(payClient)}
        onOpenChange={(open) => !open && setPayClient(null)}
      >
        <DialogContent className="max-w-sm">
          {payClient && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {locale === "ru" ? "Погашение долга" : "Qarzni to‘lash"}:{" "}
                  {payClient.name}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handlePayDebt} className="mt-3 space-y-3">
                <div className="text-xs text-[var(--text-secondary)]">
                  {t.clientsPage.table.currentDebt}:{" "}
                  <span className="font-semibold text-[var(--text-primary)]">
                    {formatUZS(payClient.currentDebtUZS, currency)}
                  </span>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {locale === "ru" ? "Сумма оплаты (UZS)" : "To‘lov summasi (UZS)"}
                  </label>
                  <Input
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    required
                  />
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setPayClient(null)}
                  >
                    {t.dashboard.detailModal.close}
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {locale === "ru" ? "Провести оплату" : "To‘lovni o‘tkazish"}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Client Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>{t.clientsPage.modal.title}</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddClient} className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                {t.clientsPage.modal.name}
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Silk Road Boutique"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.clientsPage.modal.city}
                </label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.clientsPage.modal.tier}
                </label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as ClientTier)}
                  className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                >
                  <option value="vip">{t.clientsPage.tiers.vip}</option>
                  <option value="regular">{t.clientsPage.tiers.regular}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.clientsPage.modal.phone}
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.clientsPage.modal.email}
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="partner@mail.uz"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
              >
                {t.dashboard.detailModal.close}
              </Button>
              <Button type="submit" disabled={saving}>
                {t.clientsPage.modal.submit}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
