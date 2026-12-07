import { apiClients, shouldUseMockFallback, unwrapApiData } from "./client";
import { API_ENDPOINTS } from "./config";
import type {
  ClientDebtPaymentPayload,
  ClientItem,
  ClientSegment,
  ClientsOverviewResponse,
  CreateClientPayload,
} from "./types";
import { buildMockClientsOverview } from "@/lib/mock/modules";

export const clientsApi = {
  async getList(params?: {
    segment?: ClientSegment;
    search?: string;
  }): Promise<ClientsOverviewResponse> {
    try {
      const res = await apiClients.get<Omit<ClientsOverviewResponse, "source">>(
        API_ENDPOINTS.clients.list,
        { params }
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockClientsOverview();
      }
      throw error;
    }
  },

  async create(payload: CreateClientPayload): Promise<ClientItem> {
    try {
      const res = await apiClients.post<ClientItem>(
        API_ENDPOINTS.clients.create,
        payload
      );
      return res.data;
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return {
          id: `c-${Date.now()}`,
          name: payload.name,
          cityRu: payload.cityRu,
          cityUz: payload.cityRu,
          phone: payload.phone,
          email: payload.email,
          ordersCount: 0,
          totalPurchasesUZS: 0,
          currentDebtUZS: 0,
          tier: payload.tier,
          isNew: true,
          lastActivityRu: "Только что",
          lastActivityUz: "Hozirgina",
        };
      }
      throw error;
    }
  },

  async payDebt(payload: ClientDebtPaymentPayload): Promise<{ ok: boolean }> {
    try {
      await apiClients.post(API_ENDPOINTS.clients.payDebt(payload.clientId), {
        amountUZS: payload.amountUZS,
      });
      return { ok: true };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return { ok: true };
      }
      throw error;
    }
  },
};
