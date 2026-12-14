"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, MoreHorizontal, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { staffApi } from "@/lib/api/modules";
import { BASE_URLS } from "@/lib/api/config";
import type {
  StaffOverviewResponse,
  StaffStatus,
  StaffTab,
} from "@/lib/api/types_extra";
import { buildMockStaffOverview } from "@/lib/mock/modules_extra";
import { getLocalizedText } from "@/lib/mock/dashboard";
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

const TABS: StaffTab[] = ["all", "admins", "managers", "warehouse"];

const STATUS_BADGE: Record<StaffStatus, "success" | "warning"> = {
  active: "success",
  restricted: "warning",
};

export function StaffView() {
  const { locale, t } = useI18n();
  const [tab, setTab] = useState<StaffTab>("all");
  const [data, setData] = useState<StaffOverviewResponse>(() => ({
    kpis: {
      totalStaff: 0,
      salesManagers: 0,
      warehouseStaff: 0,
      activeNow: 0,
    },
    items: [],
    source: "backend",
  }));
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [role, setRole] = useState("Менеджер продаж");
  const [group, setGroup] = useState<Exclude<StaffTab, "all">>("managers");
  const [phone, setPhone] = useState("+998 90 ");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("Главный склад");

  useEffect(() => {
    let active = true;
    staffApi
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
    return data.items.filter((m) => tab === "all" || m.roleGroup === tab);
  }, [data.items, tab]);

  const handleToggleStatus = (id: string) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === id
          ? { ...it, status: it.status === "active" ? "restricted" : "active" }
          : it
      ),
    }));
  };

  const handleRemove = (id: string) => {
    setData((prev) => ({
      ...prev,
      kpis: { ...prev.kpis, totalStaff: Math.max(0, prev.kpis.totalStaff - 1) },
      items: prev.items.filter((it) => it.id !== id),
    }));
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const created = await staffApi.create({
        name: name.trim(),
        roleRu: role.trim() || "Менеджер продаж",
        roleGroup: group,
        phone: phone.trim(),
        email: email.trim() || "staff@fashionstock.uz",
        locationRu: location.trim() || "Главный склад",
      });
      setData((prev) => ({
        ...prev,
        kpis: { ...prev.kpis, totalStaff: prev.kpis.totalStaff + 1 },
        items: [created, ...prev.items],
      }));
      setAddOpen(false);
      setName("");
      setEmail("");
      setToast(t.staffPage.modal.createdToast);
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

      {/* Header metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant="muted" className="font-mono text-[10.5px]">
          {BASE_URLS.base_url_staff}
        </Badge>
        <span className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <RefreshCw className="h-3.5 w-3.5" />
          {t.periods.updatedLabel}
        </span>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.staffPage.kpis.total}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {data.kpis.totalStaff}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.staffPage.kpis.managers}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {data.kpis.salesManagers}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.staffPage.kpis.warehouse}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {data.kpis.warehouseStaff}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.staffPage.kpis.activeNow}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-green)]">
              {data.kpis.activeNow}{" "}
              <span className="text-sm font-medium text-[var(--text-muted)]">
                {t.staffPage.kpis.nowSuffix}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs + Add Staff */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
          {TABS.map((key) => {
            const label =
              key === "all"
                ? `${t.staffPage.tabs.all} (${data.kpis.totalStaff})`
                : t.staffPage.tabs[key];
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

        <Button type="button" onClick={() => setAddOpen(true)}>
          <Plus className="h-3.5 w-3.5" />
          <span>{t.staffPage.addStaff}</span>
        </Button>
      </div>

      {/* Staff Table */}
      <Card>
        <CardContent className="p-5">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead>{t.staffPage.table.employee}</TableHead>
                <TableHead>{t.staffPage.table.role}</TableHead>
                <TableHead>{t.staffPage.table.contacts}</TableHead>
                <TableHead>{t.staffPage.table.location}</TableHead>
                <TableHead>{t.staffPage.table.lastActivity}</TableHead>
                <TableHead>{t.staffPage.table.status}</TableHead>
                <TableHead className="text-right">
                  {t.staffPage.table.actions}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d9c398] to-[#9d7b41] text-[11px] font-semibold text-white">
                        {m.initials}
                      </div>
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">
                          {m.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {getLocalizedText(locale, m.roleRu, m.roleUz)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {getLocalizedText(locale, m.roleRu, m.roleUz)}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-[var(--text-primary)]">
                      {m.phone}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {m.email}
                    </div>
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {getLocalizedText(locale, m.locationRu, m.locationUz)}
                  </TableCell>
                  <TableCell>
                    <span
                      className={
                        m.online
                          ? "font-medium text-[var(--accent-green)]"
                          : "text-[var(--text-secondary)]"
                      }
                    >
                      {getLocalizedText(
                        locale,
                        m.lastActivityRu,
                        m.lastActivityUz
                      )}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_BADGE[m.status]}>
                      {t.staffPage.statuses[m.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleStatus(m.id)}
                        title="Toggle access"
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemove(m.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--accent-red)]" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Staff Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t.staffPage.modal.title}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddStaff} className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                {t.staffPage.modal.name}
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Дилшод Азимов"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.staffPage.modal.role}
                </label>
                <Input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.staffPage.modal.group}
                </label>
                <select
                  value={group}
                  onChange={(e) =>
                    setGroup(e.target.value as Exclude<StaffTab, "all">)
                  }
                  className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                >
                  <option value="admins">{t.staffPage.tabs.admins}</option>
                  <option value="managers">{t.staffPage.tabs.managers}</option>
                  <option value="warehouse">{t.staffPage.tabs.warehouse}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.staffPage.modal.phone}
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.staffPage.modal.email}
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@fashionstock.uz"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                {t.staffPage.modal.location}
              </label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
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
                {t.staffPage.modal.submit}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
