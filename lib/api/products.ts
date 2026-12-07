import { apiProducts, shouldUseMockFallback, unwrapApiData } from "./client";
import { API_ENDPOINTS } from "./config";
import type {
  CreateProductPayload,
  ProductCategoryKey,
  ProductItem,
  ProductsOverviewResponse,
} from "./types";
import type { ProductDetailResponse } from "./types_extra";
import { buildMockProductsOverview } from "@/lib/mock/modules";
import { buildMockProductDetail } from "@/lib/mock/modules_extra";
import type { WarehouseId } from "@/lib/mock/dashboard";

export const productsApi = {
  async getList(params?: {
    category?: ProductCategoryKey;
    search?: string;
    warehouse?: WarehouseId;
  }): Promise<ProductsOverviewResponse> {
    try {
      const res = await apiProducts.get<Omit<ProductsOverviewResponse, "source">>(
        API_ENDPOINTS.products.list,
        { params }
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockProductsOverview();
      }
      throw error;
    }
  },

  async getById(id: string): Promise<ProductDetailResponse> {
    try {
      const res = await apiProducts.get<Omit<ProductDetailResponse, "source">>(
        API_ENDPOINTS.products.detail(id)
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockProductDetail(id);
      }
      throw error;
    }
  },

  async create(payload: CreateProductPayload): Promise<ProductItem> {
    try {
      const res = await apiProducts.post<ProductItem>(
        API_ENDPOINTS.products.create,
        payload
      );
      return res.data;
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return {
          id: `p-${Date.now()}`,
          skuPrefix: payload.skuPrefix,
          skuVariant: payload.skuVariant,
          nameRu: payload.nameRu,
          nameUz: payload.nameUz || payload.nameRu,
          category: payload.category,
          wholesalePriceUZS: payload.wholesalePriceUZS,
          retailPriceUZS: payload.retailPriceUZS,
          stockTashkent: payload.stockTashkent,
          stockSamarkand: payload.stockSamarkand,
          status: payload.stockTashkent > 15 ? "in_stock" : "low",
          coatStyle:
            payload.category === "trench"
              ? "trench-beige"
              : payload.category === "cashmere"
                ? "cashmere-camel"
                : payload.category === "raincoat"
                  ? "raincoat-khaki"
                  : "wool-black",
          originRu: "Турция (Стамбул)",
          originUz: "Turkiya (Istanbul)",
        };
      }
      throw error;
    }
  },
};
