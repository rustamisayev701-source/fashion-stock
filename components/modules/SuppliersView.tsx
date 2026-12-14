"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Filter, Plus, Search, Star } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import { suppliersApi } from "@/lib/api/modules";
import { BASE_URLS } from "@/lib/api/config";
import type {
  SupplierStatus,
  SupplierTab,
  SuppliersOverviewResponse,
} from "@/lib/api/types_extra";
import { buildMockSuppliersOverview } from "@/lib/mock/modules_extra";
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

const TABS: SupplierTab[] = ["all", "turkey", "local", "fabrics"];

const STATUS_BADGE: Record<SupplierStatus, "success" | "danger"> = {
  active: "success",
  contract_pending: "danger",
};

export function SuppliersView() {
  const { locale, t } = useI18n();
  const { currency } = useAppFilters();

  const [tab, setTab] = useState<SupplierTab>("all");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<SuppliersOverviewResponse>(() => ({
    kpis: {
      totalSuppliers: 0,
      activeContracts: 0,
      totalDebtUZS: 0,
      received30DaysUnits: 0,
    },
    items: [],
    source: "backend",
  }));
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [region, setRegion] = useState("Турция");
  const [group, setGroup] = useState<Exclude<SupplierTab, "all">>("turkey");
  const [phone, setPhone] = useState("+90 ");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState("Пальто, кашемир");

  useEffect(() => {
    let active = true;
    suppliersApi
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
    return data.items.filter((s) => {
      const tabOk = tab === "all" || s.countryGroup === tab;
      const searchOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.regionRu.toLowerCase().includes(q) ||
        s.regionUz.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q);
      return tabOk && searchOk;
    });
  }, [data.items, tab, search]);

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const created = await suppliersApi.create({
        name: name.trim(),
        regionRu: region.trim() || "Турция",
        countryGroup: group,
        phone: phone.trim(),
        email: email.trim() || "factory@mail.com",
        categoryRu: category.trim(),
      });
      setData((prev) => ({
        ...prev,
        kpis: {
          ...prev.kpis,
          totalSuppliers: prev.kpis.totalSuppliers + 1,
          activeContracts: prev.kpis.activeContracts + 1,
        },
        items: [created, ...prev.items],
      }));
      setAddOpen(false);
      setName("");
      setEmail("");
      setToast(t.suppliersPage.modal.createdToast);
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

      {/* Top Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
          {TABS.map((key) => {
            const label =
              key === "all"
                ? `${t.suppliersPage.tabs.all} (${data.kpis.totalSuppliers})`
                : t.suppliersPage.tabs[key];
            return (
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
                {label}
              </button>
            );
          })}
        </div>

        <Badge variant="muted" className="hidden font-mono text-[10.5px] xl:inline-flex">
          {BASE_URLS.base_url_suppliers}
        </Badge>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.suppliersPage.kpis.total}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.totalSuppliers)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.suppliersPage.kpis.activeContracts}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.activeContracts)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.suppliersPage.kpis.debt}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.totalDebtUZS, currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.suppliersPage.kpis.received30d}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.received30DaysUnits)}{" "}
              <span className="text-sm font-semibold text-[var(--text-muted)]">
                {t.suppliersPage.kpis.unitsSuffix}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter + Search + Add */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setTab("all")}
          >
            <Filter className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>{t.productsPage.filter}</span>
          </Button>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.suppliersPage.searchPlaceholder}
              className="h-8 pl-8"
            />
          </div>
        </div>

        <Button type="button" size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-3.5 w-3.5" />
          <span>{t.suppliersPage.addSupplier}</span>
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-5">
          <Table className="min-w-[840px]">
            <TableHeader>
              <TableRow>
                <TableHead>{t.suppliersPage.table.name}</TableHead>
                <TableHead>{t.suppliersPage.table.country}</TableHead>
                <TableHead>{t.suppliersPage.table.contact}</TableHead>
                <TableHead>{t.suppliersPage.table.category}</TableHead>
                <TableHead>{t.suppliersPage.table.deliveries}</TableHead>
                <TableHead>{t.suppliersPage.table.debt}</TableHead>
                <TableHead>{t.suppliersPage.table.rating}</TableHead>
                <TableHead className="text-right">
                  {t.suppliersPage.table.status}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {s.name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {getLocalizedText(
                        locale,
                        s.cityOrCountryRu,
                        s.cityOrCountryUz
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {getLocalizedText(locale, s.regionRu, s.regionUz)}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-[var(--text-primary)]">
                      {s.phone}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {s.email}
                    </div>
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {getLocalizedText(locale, s.categoryRu, s.categoryUz)}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {s.deliveriesCount} {t.suppliersPage.table.deliveriesSuffix}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {getLocalizedText(
                        locale,
                        s.turnoverLabelRu,
                        s.turnoverLabelUz
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {s.ourDebtUZS > 0 ? (
                      <span className="font-semibold text-[var(--accent-red)]">
                        {formatUZS(s.ourDebtUZS, currency)}
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)]">
                        {formatUZS(0, currency)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                      <Star className="h-3.5 w-3.5 fill-[var(--accent-amber)] text-[var(--accent-amber)]" />
                      {s.rating.toFixed(1)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={STATUS_BADGE[s.status]}>
                      {t.suppliersPage.statuses[s.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Supplier Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t.suppliersPage.modal.title}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSupplier} className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                {t.suppliersPage.modal.name}
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Istanbul Coats Co."
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.suppliersPage.modal.region}
                </label>
                <Input
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.suppliersPage.modal.group}
                </label>
                <select
                  value={group}
                  onChange={(e) =>
                    setGroup(e.target.value as Exclude<SupplierTab, "all">)
                  }
                  className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                >
                  <option value="turkey">{t.suppliersPage.tabs.turkey}</option>
                  <option value="local">{t.suppliersPage.tabs.local}</option>
                  <option value="fabrics">{t.suppliersPage.tabs.fabrics}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.suppliersPage.modal.phone}
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.suppliersPage.modal.email}
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="info@factory.tr"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                {t.suppliersPage.modal.category}
              </label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />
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
                {t.suppliersPage.modal.submit}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
