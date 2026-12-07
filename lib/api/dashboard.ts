import { apiDashboard, apiPurchases, shouldUseMockFallback, unwrapApiData } from "./client";
import { API_ENDPOINTS } from "./config";
import type {
  CreateOrderDraftPayload,
  CreateOrderDraftResponse,
  DashboardQueryParams,
  DashboardSummaryResponse,
} from "./types";
import { getDashboardSnapshot } from "@/lib/mock/dashboard";

export const dashboardApi = {
  async getSummary(
    params: DashboardQueryParams
  ): Promise<DashboardSummaryResponse> {
    try {
      const response = await apiDashboard.get<
        Omit<DashboardSummaryResponse, "source">
      >(API_ENDPOINTS.dashboard.summary, {
        params,
      });

      return {
        ...unwrapApiData(response),
        source: "backend",
      };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        const mock = getDashboardSnapshot(params.period, params.warehouse);
        return {
          ...mock,
          source: "mock",
        };
      }
      throw error;
    }
  },

  async createOrderDraft(
    payload: CreateOrderDraftPayload
  ): Promise<CreateOrderDraftResponse> {
    try {
      const response = await apiPurchases.post<
        Omit<CreateOrderDraftResponse, "source">
      >(API_ENDPOINTS.purchases.createDraft, payload);

      return {
        ...unwrapApiData(response),
        source: "backend",
      };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return {
          draftId: `DRF-${Math.floor(1000 + Math.random() * 9000)}`,
          status: "draft",
          createdAt: new Date().toISOString(),
          source: "mock",
        };
      }
      throw error;
    }
  },
};
