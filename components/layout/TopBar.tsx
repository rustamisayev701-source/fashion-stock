"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  Menu,
  CircleDollarSign,
  Check,
  X,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useTheme } from "@/lib/theme/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import {
  MOCK_NOTIFICATIONS,
  POPULAR_MODELS,
  RECENT_WHOLESALE_SALES,
  type WarehouseId,
  getLocalizedText,
} from "@/lib/mock/dashboard";
import { MOCK_CLIENTS, MOCK_PRODUCTS } from "@/lib/mock/modules";
import { ROUTES } from "@/lib/routes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale, t } = useI18n();
  const { theme, setTheme } = useTheme();
  const { warehouse, setWarehouse, currency, setCurrency, searchQuery, setSearchQuery } =
    useAppFilters();

  const [searchOpen, setSearchOpen] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentPageTitle = useMemo(() => {
    if (pathname === ROUTES.HOME) return t.dashboard.title;
    const match = Object.entries(ROUTES).find(
      ([key, path]) =>
        key !== "LANDING" &&
        key !== "ADMIN" &&
        key !== "HOME" &&
        pathname.startsWith(path)
    );
    if (!match) return t.dashboard.title;
    const navKey = match[0].toLowerCase() as keyof typeof t.nav;
    return t.nav[navKey] ?? t.dashboard.title;
  }, [pathname, t]);

  const warehouseOptions: { id: WarehouseId; label: string }[] = [
    { id: "all", label: t.warehouses.all },
    { id: "mainTashkent", label: t.warehouses.mainTashkent },
    { id: "chilanzar", label: t.warehouses.chilanzar },
    { id: "sergeli", label: t.warehouses.sergeli },
  ];

  const activeWarehouseLabel =
    warehouseOptions.find((w) => w.id === warehouse)?.label ?? t.warehouses.all;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const products = MOCK_PRODUCTS.filter(
      (p) =>
        p.skuVariant.toLowerCase().includes(q) ||
        p.skuPrefix.toLowerCase().includes(q) ||
        p.nameRu.toLowerCase().includes(q) ||
        p.nameUz.toLowerCase().includes(q)
    ).map((p) => ({
      id: `prod-${p.id}`,
      title: getLocalizedText(locale, p.nameRu, p.nameUz),
      meta: p.skuVariant,
      href: `${ROUTES.PRODUCTS}/${p.id}`,
    }));

    const models = POPULAR_MODELS.filter(
      (m) =>
        (m.sku.toLowerCase().includes(q) ||
          m.nameRu.toLowerCase().includes(q) ||
          m.nameUz.toLowerCase().includes(q)) &&
        !products.some((p) => p.meta === m.sku)
    ).map((m) => ({
      id: m.id,
      title: getLocalizedText(locale, m.nameRu, m.nameUz),
      meta: m.sku,
      href: ROUTES.PRODUCTS,
    }));

    const clients = MOCK_CLIENTS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.cityRu.toLowerCase().includes(q) ||
        c.cityUz.toLowerCase().includes(q)
    ).map((c) => ({
      id: `cli-${c.id}`,
      title: c.name,
      meta: c.phone,
      href: ROUTES.CLIENTS,
    }));

    const sales = RECENT_WHOLESALE_SALES.filter(
      (s) =>
        s.clientName.toLowerCase().includes(q) ||
        s.sku.toLowerCase().includes(q) ||
        s.modelRu.toLowerCase().includes(q) ||
        s.modelUz.toLowerCase().includes(q)
    ).map((s) => ({
      id: s.id,
      title: s.clientName,
      meta: `${s.sku} • ${s.qty} ${t.dashboard.popularModels.unitsShort}`,
      href: ROUTES.SALES,
    }));

    return [...products, ...models, ...clients, ...sales].slice(0, 7);
  }, [searchQuery, locale, t.dashboard.popularModels.unitsShort]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur-md transition-colors duration-200">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Mobile hamburger + Page Title & Warehouse subtitle */}
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={onOpenMobileMenu}
            aria-label={t.topbar.openMenu}
            className="lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </Button>

          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)] sm:text-[21px]">
              {currentPageTitle}
            </h1>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex cursor-pointer items-center gap-1 text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus:outline-none"
                >
                  <span>
                    {t.dashboard.subtitlePrefix} • {activeWarehouseLabel}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                </button>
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
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Global Search */}
          <div className="relative hidden md:block" ref={searchRef}>
            <div className="flex w-64 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-3 py-1.5 transition-colors focus-within:border-[var(--accent-gold)] focus-within:bg-[var(--bg-card)] xl:w-76">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={t.topbar.searchPlaceholder}
                className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 shadow-xl">
                {searchResults.length === 0 ? (
                  <div className="px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                    {t.topbar.searchEmpty}
                  </div>
                ) : (
                  <div className="space-y-1">
                    {searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          router.push(res.href);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-[var(--bg-subtle)]"
                      >
                        <span className="font-medium text-[var(--text-primary)]">
                          {res.title}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {res.meta}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Currency Pill */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCurrency(currency === "UZS" ? "USD" : "UZS")}
            title="UZS / USD"
            className="h-8 rounded-xl px-2.5"
          >
            <CircleDollarSign className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <span>{currency}</span>
          </Button>

          {/* Language Switcher RU / UZ */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
          >
            {(["ru", "uz"] as const).map((lang) => {
              const active = locale === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11.5px] font-semibold uppercase transition-all ${
                    active
                      ? "bg-[var(--accent-gold)] text-white shadow-2xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          {/* Dark / Light Mode Switcher */}
          <div
            role="group"
            aria-label="Theme switcher"
            className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setTheme("light")}
              aria-label={t.topbar.lightTheme}
              title={t.topbar.lightTheme}
              className={`cursor-pointer rounded-lg p-1.5 transition-all ${
                theme === "light"
                  ? "bg-[var(--bg-card)] text-[var(--accent-gold)] shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              aria-label={t.topbar.darkTheme}
              title={t.topbar.darkTheme}
              className={`cursor-pointer rounded-lg p-1.5 transition-all ${
                theme === "dark"
                  ? "bg-[var(--bg-card)] text-[var(--accent-gold)] shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Notifications Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t.topbar.notificationsTitle}
                className="relative"
              >
                <Bell className="h-4 w-4 text-[var(--text-secondary)]" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--accent-amber)] ring-2 ring-[var(--bg-card)]" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {t.topbar.notificationsTitle}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11px] font-medium text-[var(--accent-gold)] hover:underline"
                  >
                    {t.topbar.markAllRead}
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-2.5 text-xs ${
                      n.unread
                        ? "border-[var(--border-active)] bg-[var(--bg-active-nav)]/50"
                        : "border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40"
                    }`}
                  >
                    <div className="font-medium text-[var(--text-primary)]">
                      {getLocalizedText(locale, n.titleRu, n.titleUz)}
                    </div>
                    <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {getLocalizedText(locale, n.timeRu, n.timeUz)}
                    </div>
                  </div>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Topbar Avatar */}
          <div className="relative hidden h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#d9c398] to-[#9d7b41] text-[11px] font-semibold text-white sm:flex">
            АК
            <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-card)] bg-[var(--accent-green)]" />
          </div>
        </div>
      </div>
    </header>
  );
}
