import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import {
  API_CONFIG,
  BASE_URLS,
  getEffectiveBaseUrl,
  type BaseUrlKey,
} from "./config";

const TOKEN_STORAGE_KEY = "fashion_stock_access_token";
const LOCALE_STORAGE_KEY = "fashion_stock_locale";

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Unwraps common REST envelopes (`{ data: T }` or direct `T`) returned by backends.
 */
export function unwrapApiData<T>(response: AxiosResponse<T | { data: T }>): T {
  const body = response.data;
  if (
    body &&
    typeof body === "object" &&
    "data" in body &&
    Object.keys(body).length <= 3 &&
    !("items" in body) &&
    !("kpis" in body) &&
    !("accessToken" in body)
  ) {
    return (body as { data: T }).data;
  }
  return body as T;
}

export function createApiClient(key: BaseUrlKey): AxiosInstance {
  const instance = axios.create({
    baseURL: BASE_URLS[key],
    timeout: API_CONFIG.timeoutMs,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Dynamically resolve runtime baseURL so changing URL in .env, config.ts, or Settings applies immediately
      config.baseURL = getEffectiveBaseUrl(key);

      const token = getStoredAccessToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      if (typeof window !== "undefined" && config.headers) {
        try {
          const lang = window.localStorage.getItem(LOCALE_STORAGE_KEY) || "ru";
          config.headers["Accept-Language"] = lang;
        } catch {
          // Ignore
        }
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401 && typeof window !== "undefined") {
        setStoredAccessToken(null);
        window.dispatchEvent(new Event("fashion_stock_unauthorized"));
      }
      return Promise.reject(error);
    }
  );

  return instance;
}

export function shouldUseMockFallback(error: unknown): boolean {
  return (
    API_CONFIG.useMockFallback &&
    axios.isAxiosError(error) &&
    !error.response
  );
}

// Per-module Axios clients using explicit base_url_* configuration
export const apiGeneral = createApiClient("base_url_general");
export const apiAuth = createApiClient("base_url_auth");
export const apiDashboard = createApiClient("base_url_dashboard");
export const apiProducts = createApiClient("base_url_products");
export const apiSales = createApiClient("base_url_sales");
export const apiWarehouse = createApiClient("base_url_warehouse");
export const apiClients = createApiClient("base_url_clients");
export const apiPurchases = createApiClient("base_url_purchases");
export const apiSuppliers = createApiClient("base_url_suppliers");
export const apiFinance = createApiClient("base_url_finance");
export const apiReports = createApiClient("base_url_reports");
export const apiRecommendations = createApiClient("base_url_recommendations");
export const apiStaff = createApiClient("base_url_staff");
export const apiSettings = createApiClient("base_url_settings");

// Backwards-compatible default alias
export const apiClient = apiGeneral;
