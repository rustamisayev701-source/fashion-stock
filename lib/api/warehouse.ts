import { apiWarehouse, shouldUseMockFallback, unwrapApiData } from "./client";
import { API_ENDPOINTS } from "./config";
import type {
  StockMovementItem,
  WarehouseActionPayload,
  WarehouseOverviewResponse,
} from "./types";
import { buildMockWarehouseOverview } from "@/lib/mock/modules";
import type { WarehouseId } from "@/lib/mock/dashboard";

export const warehouseApi = {
  async getOverview(warehouse: WarehouseId): Promise<WarehouseOverviewResponse> {
    try {
      const res = await apiWarehouse.get<Omit<WarehouseOverviewResponse, "source">>(
        API_ENDPOINTS.warehouse.overview,
        { params: { warehouse } }
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockWarehouseOverview(warehouse);
      }
      throw error;
    }
  },

  async submitAction(payload: WarehouseActionPayload): Promise<StockMovementItem> {
    const endpoint =
      payload.type === "transfer"
        ? API_ENDPOINTS.warehouse.transfer
        : payload.type === "intake"
          ? API_ENDPOINTS.warehouse.intake
          : API_ENDPOINTS.warehouse.inventory;

    try {
      const res = await apiWarehouse.post<StockMovementItem>(endpoint, payload);
      return res.data;
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return {
          id: `mv-${Date.now()}`,
          type: payload.type === "intake" ? "intake" : "transfer",
          titleRu:
            payload.type === "intake"
              ? "Поступление"
              : payload.type === "transfer"
                ? "Перемещение"
                : "Инвентаризация",
          titleUz:
            payload.type === "intake"
              ? "Kirim"
              : payload.type === "transfer"
                ? "Ko‘chirish"
                : "Inventarizatsiya",
          subtitleRu: `${payload.sku} • ${payload.note || "Операция (демо)"}`,
          subtitleUz: `${payload.sku} • ${payload.note || "Amal (demo)"}`,
          deltaUnits: payload.quantity,
          timeRu: "Только что",
          timeUz: "Hozirgina",
        };
      }
      throw error;
    }
  },
};
