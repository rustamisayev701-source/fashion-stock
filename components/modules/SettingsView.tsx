"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Coins,
  CreditCard,
  Database,
  MessageSquare,
  Plus,
  RotateCcw,
  Server,
  Shield,
  Warehouse,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { settingsApi } from "@/lib/api/modules";
import {
  BASE_URLS,
  getRuntimeBaseUrls,
  resetRuntimeBaseUrls,
  saveRuntimeBaseUrls,
  type BaseUrlKey,
} from "@/lib/api/config";
import type { CompanySettingsData, SettingsTab } from "@/lib/api/types_extra";
import { buildMockCompanySettings } from "@/lib/mock/modules_extra";
import { getLocalizedText } from "@/lib/mock/dashboard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const TABS: SettingsTab[] = [
  "general",
  "warehouses",
  "currencies",
  "integrations",
  "notifications",
  "security",
];

export function SettingsView() {
  const { locale, t } = useI18n();
  const [tab, setTab] = useState<SettingsTab>("general");
  const [settings, setSettings] = useState<CompanySettingsData>(() =>
    buildMockCompanySettings()
  );
  const [baseUrlForm, setBaseUrlForm] = useState<Record<BaseUrlKey, string>>(() =>
    getRuntimeBaseUrls()
  );
  const [newWarehouse, setNewWarehouse] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Interactive demo toggles for currencies / notifications / security
  const [autoLockMinutes, setAutoLockMinutes] = useState("15");
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [notifLowStock, setNotifLowStock] = useState(true);
  const [notifDebtLimit, setNotifDebtLimit] = useState(true);
  const [notifDailyDigest, setNotifDailyDigest] = useState(true);

  useEffect(() => {
    let active = true;
    settingsApi
      .get()
      .then((res) => {
        if (active) setSettings(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await settingsApi.update(settings);
      setSettings(updated);
      showToast(t.settingsPage.savedToast);
    } finally {
      setSaving(false);
    }
  };

  const handleAddWarehouse = () => {
    const clean = newWarehouse.trim();
    if (!clean) return;
    setSettings((prev) => ({
      ...prev,
      warehouses: [...prev.warehouses, clean],
    }));
    setNewWarehouse("");
    showToast(t.settingsPage.savedToast);
  };

  const handleSaveBaseUrls = (e: React.FormEvent) => {
    e.preventDefault();
    saveRuntimeBaseUrls(baseUrlForm);
    setBaseUrlForm(getRuntimeBaseUrls());
    showToast(t.settingsPage.baseUrlsSavedToast);
  };

  const handleResetBaseUrls = () => {
    resetRuntimeBaseUrls();
    setBaseUrlForm({ ...BASE_URLS });
    showToast(t.settingsPage.baseUrlsSavedToast);
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--border-active)] bg-[var(--bg-card)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--accent-green)]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Tabs */}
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
              {t.settingsPage.tabs[key]}
            </button>
          ))}
        </div>

        <Badge variant="muted" className="hidden font-mono text-[10.5px] xl:inline-flex">
          {baseUrlForm.base_url_settings}
        </Badge>
      </div>

      {tab === "integrations" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>{t.settingsPage.apiEndpointsTitle}</span>
            </CardTitle>
            <CardDescription>{t.settingsPage.apiEndpointsSubtitle}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveBaseUrls} className="space-y-4">
              {/* Highlighted base_url_general */}
              <div className="rounded-xl border border-[var(--border-active)] bg-[var(--bg-active-nav)]/40 p-3.5">
                <label className="mb-1.5 block font-mono text-xs font-semibold text-[var(--text-primary)]">
                  base_url_general
                </label>
                <Input
                  value={baseUrlForm.base_url_general}
                  onChange={(e) => {
                    const nextGeneral = e.target.value;
                    setBaseUrlForm((prev) => {
                      const updated = { ...prev, base_url_general: nextGeneral };
                      (Object.keys(BASE_URLS) as BaseUrlKey[]).forEach((k) => {
                        if (k !== "base_url_general" && prev[k] === prev.base_url_general) {
                          updated[k] = nextGeneral;
                        }
                      });
                      return updated;
                    });
                  }}
                  placeholder="https://api.yourdomain.uz/api/v1"
                  className="font-mono"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {(Object.keys(BASE_URLS) as BaseUrlKey[])
                  .filter((key) => key !== "base_url_general")
                  .map((key) => (
                    <div
                      key={key}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/35 p-3"
                    >
                      <label className="mb-1 block font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
                        {key}
                      </label>
                      <Input
                        value={baseUrlForm[key]}
                        onChange={(e) =>
                          setBaseUrlForm((prev) => ({
                            ...prev,
                            [key]: e.target.value,
                          }))
                        }
                        className="h-8 font-mono text-[11.5px]"
                      />
                    </div>
                  ))}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <Button type="button" variant="outline" onClick={handleResetBaseUrls}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.settingsPage.resetBaseUrls}</span>
                </Button>
                <Button type="submit">{t.settingsPage.applyBaseUrls}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "warehouses" && (
        <Card>
          <CardHeader>
            <CardTitle>{t.settingsPage.warehousesTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {settings.warehouses.map((wh, idx) => (
                <div
                  key={`${wh}-${idx}`}
                  className="flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 px-3.5 py-3 text-xs font-medium text-[var(--text-primary)]"
                >
                  <Warehouse className="h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                  <span className="truncate">{wh}</span>
                </div>
              ))}
            </div>
            <div className="flex max-w-md items-center gap-2 pt-2">
              <Input
                value={newWarehouse}
                onChange={(e) => setNewWarehouse(e.target.value)}
                placeholder={t.settingsPage.newWarehousePlaceholder}
              />
              <Button type="button" onClick={handleAddWarehouse}>
                <Plus className="h-3.5 w-3.5" />
                <span>{t.settingsPage.addWarehouse}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "currencies" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>{t.settingsPage.currenciesTitle}</span>
            </CardTitle>
            <CardDescription>{t.settingsPage.currenciesRateNote}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { code: "USD", rate: "12 800 UZS", origin: "Базовая расчётная" },
              { code: "TRY", rate: "375 UZS", origin: "Импорт Турция" },
              { code: "CNY", rate: "1 765 UZS", origin: "Импорт Китай" },
            ].map((c) => (
              <div
                key={c.code}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-4"
              >
                <div className="text-xs font-medium text-[var(--text-muted)]">
                  {c.origin}
                </div>
                <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                  1 {c.code} = {c.rate}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === "notifications" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>{t.settingsPage.notificationsSettingsTitle}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {[
              {
                label: "Уведомления о низком / нулевом остатке SKU",
                checked: notifLowStock,
                onChange: setNotifLowStock,
              },
              {
                label: "Предупреждения при превышении лимита долга клиента",
                checked: notifDebtLimit,
                onChange: setNotifDebtLimit,
              },
              {
                label: "Ежедневная сводка продаж и чистой прибыли владельцу",
                checked: notifDailyDigest,
                onChange: setNotifDailyDigest,
              },
            ].map((item, i) => (
              <label
                key={i}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 px-4 py-3"
              >
                <span className="font-medium text-[var(--text-primary)]">
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.onChange(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent-gold)]"
                />
              </label>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === "security" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[var(--accent-gold)]" />
              <span>{t.settingsPage.securityTitle}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex max-w-md items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 px-4 py-3">
              <span className="font-medium text-[var(--text-primary)]">
                {t.settingsPage.securityAutoLock}
              </span>
              <Input
                type="number"
                value={autoLockMinutes}
                onChange={(e) => setAutoLockMinutes(e.target.value)}
                className="w-20 text-center"
              />
            </div>

            <label className="flex max-w-md cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 px-4 py-3">
              <span className="font-medium text-[var(--text-primary)]">
                {t.settingsPage.securityBiometrics}
              </span>
              <input
                type="checkbox"
                checked={biometricEnabled}
                onChange={(e) => setBiometricEnabled(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-gold)]"
              />
            </label>
          </CardContent>
        </Card>
      )}

      {tab === "general" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Column 1: Main Info */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>{t.settingsPage.mainInfoTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveGeneral} className="space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {t.settingsPage.companyName}
                  </label>
                  <Input
                    value={settings.companyName}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, companyName: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {t.settingsPage.primaryCurrency}
                  </label>
                  <select
                    value={settings.primaryCurrency}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        primaryCurrency: e.target.value as "UZS" | "USD",
                      }))
                    }
                    className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                  >
                    <option value="UZS">UZS</option>
                    <option value="USD">USD</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {t.settingsPage.secondaryCurrency}
                  </label>
                  <select
                    value={settings.secondaryCurrency}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        secondaryCurrency: e.target.value as "USD" | "TRY" | "CNY",
                      }))
                    }
                    className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                  >
                    <option value="USD">USD</option>
                    <option value="TRY">TRY</option>
                    <option value="CNY">CNY</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {t.settingsPage.timezone}
                  </label>
                  <Input
                    value={settings.timezone}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, timezone: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {t.settingsPage.email}
                  </label>
                  <Input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, contactEmail: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {t.settingsPage.phone}
                  </label>
                  <Input
                    value={settings.contactPhone}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, contactPhone: e.target.value }))
                    }
                  />
                </div>

                <Button type="submit" disabled={saving} className="mt-2">
                  {t.settingsPage.saveChanges}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Column 2: Warehouses */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>{t.settingsPage.warehousesTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {settings.warehouses.map((wh, idx) => (
                <div
                  key={`${wh}-${idx}`}
                  className="flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 px-3 py-2.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  <Warehouse className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
                  <span className="truncate">{wh}</span>
                </div>
              ))}

              <div className="space-y-2 pt-2">
                <Input
                  value={newWarehouse}
                  onChange={(e) => setNewWarehouse(e.target.value)}
                  placeholder={t.settingsPage.newWarehousePlaceholder}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleAddWarehouse}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.settingsPage.addWarehouse}</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Column 3: Integrations */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>{t.settingsPage.integrationsTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {settings.integrations.map((item, idx) => {
                const Icons = [Database, MessageSquare, Server, CreditCard];
                const Icon = Icons[idx % Icons.length];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab("integrations")}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 px-3.5 py-3 text-left transition-colors hover:border-[var(--border-active)]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-active-nav)] text-[var(--accent-gold)]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          {item.name}
                        </div>
                        <div
                          className={`text-[11px] font-medium ${
                            item.connected
                              ? "text-[var(--accent-green)]"
                              : "text-[var(--text-muted)]"
                          }`}
                        >
                          {getLocalizedText(locale, item.statusRu, item.statusUz)}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
