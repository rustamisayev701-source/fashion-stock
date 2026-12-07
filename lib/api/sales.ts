import { apiSales, shouldUseMockFallback, unwrapApiData } from "./client";
import { API_ENDPOINTS } from "./config";
import type {
  CreateSaleOrderPayload,
  SaleFilterTab,
  SaleOrderItem,
  SalesOverviewResponse,
} from "./types";
import { buildMockSalesOverview } from "@/lib/mock/modules";
import type { WarehouseId } from "@/lib/mock/dashboard";

export const salesApi = {
  async getList(params?: {
    tab?: SaleFilterTab;
    warehouse?: WarehouseId;
  }): Promise<SalesOverviewResponse> {
    try {
      const res = await apiSales.get<Omit<SalesOverviewResponse, "source">>(
        API_ENDPOINTS.sales.list,
        { params }
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockSalesOverview();
      }
      throw error;
    }
  },

  async create(payload: CreateSaleOrderPayload): Promise<SaleOrderItem> {
    try {
      const res = await apiSales.post<SaleOrderItem>(
        API_ENDPOINTS.sales.create,
        payload
      );
      return res.data;
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return {
          id: `so-${Date.now()}`,
          orderNumber: `#${Math.floor(1043 + Math.random() * 50)}`,
          dateRu: "Только что",
          dateUz: "Hozirgina",
          clientName: payload.clientName,
          clientCityRu: payload.clientCityRu,
          clientCityUz: payload.clientCityRu,
          productLabelRu: payload.productLabelRu,
          productLabelUz: payload.productLabelRu,
          qty: payload.qty,
          amountUZS: payload.amountUZS,
          paymentMethodRu: payload.paymentMethodRu,
          paymentMethodUz: payload.paymentMethodRu,
          paymentStatus: payload.paymentStatus,
          deliveryStatus: "assembling",
          isWholesale: true,
        };
      }
      throw error;
    }
  },
};
