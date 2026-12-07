function cleanBaseUrl(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  if (!trimmed) return fallback;
  return trimmed.replace(/\/+$/, "");
}

const GENERAL_DEFAULT = cleanBaseUrl(
  process.env.NEXT_PUBLIC_BASE_URL_GENERAL ||
    process.env.NEXT_PUBLIC_API_BASE_URL,
  "http://localhost:8000/api/v1"
);

/**
 * Central Base URL registry.
 * To connect your real backend, update `NEXT_PUBLIC_BASE_URL_GENERAL` in `.env.local`
 * (or override any individual `base_url_*` key below / in Settings -> Integrations & API).
 */
export const BASE_URLS = {
  base_url_general: GENERAL_DEFAULT,
  base_url_auth: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_AUTH, GENERAL_DEFAULT),
  base_url_dashboard: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_DASHBOARD, GENERAL_DEFAULT),
  base_url_products: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_PRODUCTS, GENERAL_DEFAULT),
  base_url_sales: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_SALES, GENERAL_DEFAULT),
  base_url_warehouse: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_WAREHOUSE, GENERAL_DEFAULT),
  base_url_clients: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_CLIENTS, GENERAL_DEFAULT),
  base_url_purchases: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_PURCHASES, GENERAL_DEFAULT),
  base_url_suppliers: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_SUPPLIERS, GENERAL_DEFAULT),
  base_url_finance: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_FINANCE, GENERAL_DEFAULT),
  base_url_reports: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_REPORTS, GENERAL_DEFAULT),
  base_url_recommendations: cleanBaseUrl(
    process.env.NEXT_PUBLIC_BASE_URL_RECOMMENDATIONS,
    GENERAL_DEFAULT
  ),
  base_url_staff: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_STAFF, GENERAL_DEFAULT),
  base_url_settings: cleanBaseUrl(process.env.NEXT_PUBLIC_BASE_URL_SETTINGS, GENERAL_DEFAULT),
} as const;

export type BaseUrlKey = keyof typeof BASE_URLS;

const RUNTIME_URLS_STORAGE_KEY = "fashion_stock_runtime_base_urls";

export function getRuntimeBaseUrls(): Record<BaseUrlKey, string> {
  const result = { ...BASE_URLS } as Record<BaseUrlKey, string>;
  if (typeof window === "undefined") return result;

  try {
    const raw = window.localStorage.getItem(RUNTIME_URLS_STORAGE_KEY);
    if (!raw) return result;
    const parsed = JSON.parse(raw) as Partial<Record<BaseUrlKey, string>>;

    const generalOverride = parsed.base_url_general?.trim().replace(/\/+$/, "");
    for (const key of Object.keys(BASE_URLS) as BaseUrlKey[]) {
      const specific = parsed[key]?.trim().replace(/\/+$/, "");
      if (specific) {
        result[key] = specific;
      } else if (generalOverride) {
        result[key] = generalOverride;
      }
    }
  } catch {
    // Ignore storage errors
  }

  return result;
}

export function getEffectiveBaseUrl(key: BaseUrlKey): string {
  return getRuntimeBaseUrls()[key];
}

export function saveRuntimeBaseUrls(overrides: Partial<Record<BaseUrlKey, string>>) {
  if (typeof window === "undefined") return;
  try {
    const sanitized: Partial<Record<BaseUrlKey, string>> = {};
    for (const key of Object.keys(BASE_URLS) as BaseUrlKey[]) {
      const val = overrides[key]?.trim().replace(/\/+$/, "");
      if (val && val !== BASE_URLS[key]) {
        sanitized[key] = val;
      }
    }
    if (Object.keys(sanitized).length === 0) {
      window.localStorage.removeItem(RUNTIME_URLS_STORAGE_KEY);
    } else {
      window.localStorage.setItem(RUNTIME_URLS_STORAGE_KEY, JSON.stringify(sanitized));
    }
    window.dispatchEvent(new Event("fashion_stock_base_urls_change"));
  } catch {
    // Ignore storage errors
  }
}

export function resetRuntimeBaseUrls() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RUNTIME_URLS_STORAGE_KEY);
    window.dispatchEvent(new Event("fashion_stock_base_urls_change"));
  } catch {
    // Ignore
  }
}

export const API_CONFIG = {
  baseURL: BASE_URLS.base_url_general,
  timeoutMs: 15_000,
  useMockFallback: process.env.NEXT_PUBLIC_USE_MOCK_FALLBACK !== "false",
} as const;

export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    me: "/auth/me",
  },
  dashboard: {
    summary: "/dashboard/summary",
  },
  products: {
    list: "/products",
    detail: (id: string) => `/products/${id}`,
    create: "/products",
    update: (id: string) => `/products/${id}`,
    remove: (id: string) => `/products/${id}`,
  },
  sales: {
    list: "/sales",
    create: "/sales",
    detail: (id: string) => `/sales/${id}`,
  },
  warehouse: {
    overview: "/warehouse/overview",
    transfer: "/warehouse/transfers",
    intake: "/warehouse/intakes",
    inventory: "/warehouse/inventories",
  },
  clients: {
    list: "/clients",
    create: "/clients",
    payDebt: (id: string) => `/clients/${id}/payments`,
  },
  purchases: {
    list: "/purchases",
    create: "/purchases",
    createDraft: "/purchases/drafts",
  },
  suppliers: {
    list: "/suppliers",
    create: "/suppliers",
  },
  finance: {
    summary: "/finance/summary",
    createOperation: "/finance/operations",
  },
  reports: {
    summary: "/reports/summary",
  },
  recommendations: {
    list: "/recommendations",
    createBulkOrder: "/recommendations/bulk-order",
  },
  staff: {
    list: "/staff",
    create: "/staff",
  },
  settings: {
    get: "/settings",
    update: "/settings",
  },
} as const;
