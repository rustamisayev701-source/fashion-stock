import { apiAuth, setStoredAccessToken, shouldUseMockFallback, unwrapApiData } from "./client";
import { API_ENDPOINTS } from "./config";
import type { AuthUser, LoginPayload, LoginResponse } from "./types";

function normalizeDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export const authApi = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const cleanPhone = payload.phone.trim();
    const digits = normalizeDigits(cleanPhone);

    if (digits.length < 9) {
      throw new Error("INVALID_PHONE");
    }
    if (payload.password.trim().length < 4) {
      throw new Error("INVALID_PASSWORD");
    }

    try {
      const response = await apiAuth.post<Omit<LoginResponse, "source">>(
        API_ENDPOINTS.auth.login,
        {
          phone: cleanPhone,
          password: payload.password,
        }
      );

      const data = unwrapApiData(response);
      setStoredAccessToken(data.accessToken);
      return {
        ...data,
        source: "backend",
      };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        const mockToken = `demo-jwt-${Date.now()}`;
        const mockUser: AuthUser = {
          id: "usr-owner-1",
          name: "Алишер К.",
          phone: cleanPhone,
          role: "owner",
        };
        setStoredAccessToken(mockToken);
        return {
          accessToken: mockToken,
          user: mockUser,
          source: "mock",
        };
      }
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiAuth.post(API_ENDPOINTS.auth.logout);
    } catch {
      // Ignore network errors when clearing local session
    } finally {
      setStoredAccessToken(null);
    }
  },

  async me(): Promise<AuthUser | null> {
    try {
      const res = await apiAuth.get<AuthUser>(API_ENDPOINTS.auth.me);
      return res.data;
    } catch {
      return null;
    }
  },
};
