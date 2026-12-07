"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import { I18nProvider } from "@/lib/i18n/context";
import { ThemeProvider } from "@/lib/theme/context";
import { AuthProvider } from "@/lib/auth/context";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { WarehouseId } from "@/lib/mock/dashboard";

export type CurrencyCode = "UZS" | "USD";

interface AppFilterContextValue {
  warehouse: WarehouseId;
  setWarehouse: (next: WarehouseId) => void;
  currency: CurrencyCode;
  setCurrency: (next: CurrencyCode) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const AppFilterContext = createContext<AppFilterContextValue | null>(null);

function AppFilterProvider({ children }: { children: React.ReactNode }) {
  const [warehouse, setWarehouse] = useState<WarehouseId>("all");
  const [currency, setCurrency] = useState<CurrencyCode>("UZS");
  const [searchQuery, setSearchQuery] = useState("");

  const value = useMemo<AppFilterContextValue>(
    () => ({
      warehouse,
      setWarehouse,
      currency,
      setCurrency,
      searchQuery,
      setSearchQuery,
    }),
    [warehouse, currency, searchQuery]
  );

  return (
    <AppFilterContext.Provider value={value}>{children}</AppFilterContext.Provider>
  );
}

export function useAppFilters() {
  const ctx = useContext(AppFilterContext);
  if (!ctx) {
    throw new Error("useAppFilters must be used inside AppProviders");
  }
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <TooltipProvider delayDuration={180}>
            <AppFilterProvider>{children}</AppFilterProvider>
          </TooltipProvider>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
