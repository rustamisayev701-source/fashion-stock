"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { authApi } from "@/lib/api/auth";
import { setStoredAccessToken } from "@/lib/api/client";
import type { AuthUser } from "@/lib/api/types";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const USER_STORAGE_KEY = "fashion_stock_auth_user";
const AUTH_EVENT = "fashion_stock_auth_change";

const AuthContext = createContext<AuthContextValue | null>(null);

let cachedRawUser: string | null | undefined = undefined;
let cachedParsedUser: AuthUser | null = null;

function subscribeAuth(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_EVENT, callback);
  };
}

function getAuthSnapshot(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (raw === cachedRawUser) {
      return cachedParsedUser;
    }
    cachedRawUser = raw;
    cachedParsedUser = raw ? (JSON.parse(raw) as AuthUser) : null;
    return cachedParsedUser;
  } catch {
    return null;
  }
}

function getAuthServerSnapshot(): AuthUser | null {
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const user = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getAuthServerSnapshot
  );

  useEffect(() => {
    const handleUnauthorized = () => {
      try {
        window.localStorage.removeItem(USER_STORAGE_KEY);
        window.dispatchEvent(new Event(AUTH_EVENT));
      } catch {
        // Ignore
      }
    };
    window.addEventListener("fashion_stock_unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("fashion_stock_unauthorized", handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (phone: string, password: string) => {
    const result = await authApi.login({ phone, password });
    try {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(result.user));
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // Ignore
    }
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setStoredAccessToken(null);
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // Ignore
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
