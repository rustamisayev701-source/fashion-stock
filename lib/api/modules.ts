import {
  apiFinance,
  apiPurchases,
  apiRecommendations,
  apiReports,
  apiSettings,
  apiStaff,
  apiSuppliers,
  shouldUseMockFallback,
  unwrapApiData,
} from "./client";
import { API_ENDPOINTS } from "./config";
import type {
  CompanySettingsData,
  CreateFinanceOperationPayload,
  CreatePurchasePayload,
  CreateStaffPayload,
  CreateSupplierPayload,
  FinanceOverviewResponse,
  FinanceTransactionItem,
  PurchaseOrderItem,
  PurchasesOverviewResponse,
  RecommendationsOverviewResponse,
  ReportsOverviewResponse,
  StaffMemberItem,
  StaffOverviewResponse,
  SupplierItem,
  SuppliersOverviewResponse,
} from "./types_extra";
import {
  buildMockCompanySettings,
  buildMockFinanceOverview,
  buildMockPurchasesOverview,
  buildMockRecommendationsOverview,
  buildMockReportsOverview,
  buildMockStaffOverview,
  buildMockSuppliersOverview,
} from "@/lib/mock/modules_extra";

export const purchasesApi = {
  async getList(): Promise<PurchasesOverviewResponse> {
    try {
      const res = await apiPurchases.get<Omit<PurchasesOverviewResponse, "source">>(
        API_ENDPOINTS.purchases.list
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockPurchasesOverview();
      }
      throw error;
    }
  },

  async create(payload: CreatePurchasePayload): Promise<PurchaseOrderItem> {
    try {
      const res = await apiPurchases.post<PurchaseOrderItem>(
        API_ENDPOINTS.purchases.create,
        payload
      );
      return res.data;
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return {
          id: `po-${Date.now()}`,
          poNumber: `#PO-2026-0${Math.floor(43 + Math.random() * 50)}`,
          orderDate: "02.12.2026",
          supplierName: payload.supplierName,
          supplierOriginRu: payload.supplierOriginRu,
          supplierOriginUz: payload.supplierOriginRu,
          qty: payload.qty,
          categoryLabelRu: payload.categoryLabelRu,
          categoryLabelUz: payload.categoryLabelRu,
          totalUZS: payload.totalUZS,
          prepaidPct: payload.prepaidPct,
          expectedDate: payload.expectedDate,
          status: "draft",
        };
      }
      throw error;
    }
  },
};

export const suppliersApi = {
  async getList(): Promise<SuppliersOverviewResponse> {
    try {
      const res = await apiSuppliers.get<Omit<SuppliersOverviewResponse, "source">>(
        API_ENDPOINTS.suppliers.list
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockSuppliersOverview();
      }
      throw error;
    }
  },

  async create(payload: CreateSupplierPayload): Promise<SupplierItem> {
    try {
      const res = await apiSuppliers.post<SupplierItem>(
        API_ENDPOINTS.suppliers.create,
        payload
      );
      return res.data;
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return {
          id: `sup-${Date.now()}`,
          name: payload.name,
          cityOrCountryRu: payload.regionRu,
          cityOrCountryUz: payload.regionRu,
          countryGroup: payload.countryGroup,
          regionRu: payload.regionRu,
          regionUz: payload.regionRu,
          phone: payload.phone,
          email: payload.email,
          categoryRu: payload.categoryRu,
          categoryUz: payload.categoryRu,
          deliveriesCount: 0,
          turnoverLabelRu: "0 UZS",
          turnoverLabelUz: "0 UZS",
          ourDebtUZS: 0,
          rating: 5.0,
          status: "active",
        };
      }
      throw error;
    }
  },
};

export const financeApi = {
  async getSummary(): Promise<FinanceOverviewResponse> {
    try {
      const res = await apiFinance.get<Omit<FinanceOverviewResponse, "source">>(
        API_ENDPOINTS.finance.summary
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockFinanceOverview();
      }
      throw error;
    }
  },

  async createOperation(
    payload: CreateFinanceOperationPayload
  ): Promise<FinanceTransactionItem> {
    try {
      const res = await apiFinance.post<FinanceTransactionItem>(
        API_ENDPOINTS.finance.createOperation,
        payload
      );
      return res.data;
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        const signedAmount =
          payload.type === "expense"
            ? -Math.abs(payload.amountUZS)
            : Math.abs(payload.amountUZS);
        return {
          id: `ft-${Date.now()}`,
          dateTime: "02.12.2026, 12:35:00",
          categoryRu: payload.categoryRu,
          categoryUz: payload.categoryRu,
          accountRu: payload.accountRu,
          accountUz: payload.accountRu,
          amountUZS: signedAmount,
          type: payload.type,
          status: "conducted",
        };
      }
      throw error;
    }
  },
};

export const reportsApi = {
  async getSummary(): Promise<ReportsOverviewResponse> {
    try {
      const res = await apiReports.get<Omit<ReportsOverviewResponse, "source">>(
        API_ENDPOINTS.reports.summary
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockReportsOverview();
      }
      throw error;
    }
  },
};

export const recommendationsApi = {
  async getList(): Promise<RecommendationsOverviewResponse> {
    try {
      const res = await apiRecommendations.get<
        Omit<RecommendationsOverviewResponse, "source">
      >(API_ENDPOINTS.recommendations.list);
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockRecommendationsOverview();
      }
      throw error;
    }
  },

  async createBulkOrder(skus: string[]): Promise<{ orderId: string }> {
    try {
      const res = await apiRecommendations.post<{ orderId: string }>(
        API_ENDPOINTS.recommendations.createBulkOrder,
        { skus }
      );
      return res.data;
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return { orderId: `PO-2026-${Math.floor(100 + Math.random() * 900)}` };
      }
      throw error;
    }
  },
};

export const staffApi = {
  async getList(): Promise<StaffOverviewResponse> {
    try {
      const res = await apiStaff.get<Omit<StaffOverviewResponse, "source">>(
        API_ENDPOINTS.staff.list
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockStaffOverview();
      }
      throw error;
    }
  },

  async create(payload: CreateStaffPayload): Promise<StaffMemberItem> {
    try {
      const res = await apiStaff.post<StaffMemberItem>(
        API_ENDPOINTS.staff.create,
        payload
      );
      return res.data;
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        const parts = payload.name.trim().split(/\s+/);
        const initials =
          parts.length >= 2
            ? `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase()
            : payload.name.slice(0, 2).toUpperCase();
        return {
          id: `st-${Date.now()}`,
          name: payload.name,
          initials,
          roleRu: payload.roleRu,
          roleUz: payload.roleRu,
          roleGroup: payload.roleGroup,
          phone: payload.phone,
          email: payload.email,
          locationRu: payload.locationRu,
          locationUz: payload.locationRu,
          lastActivityRu: "Только что",
          lastActivityUz: "Hozirgina",
          online: true,
          status: "active",
        };
      }
      throw error;
    }
  },
};

export const settingsApi = {
  async get(): Promise<CompanySettingsData> {
    try {
      const res = await apiSettings.get<Omit<CompanySettingsData, "source">>(
        API_ENDPOINTS.settings.get
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return buildMockCompanySettings();
      }
      throw error;
    }
  },

  async update(payload: Partial<CompanySettingsData>): Promise<CompanySettingsData> {
    try {
      const res = await apiSettings.put<Omit<CompanySettingsData, "source">>(
        API_ENDPOINTS.settings.update,
        payload
      );
      return { ...unwrapApiData(res), source: "backend" };
    } catch (error) {
      if (shouldUseMockFallback(error)) {
        return { ...buildMockCompanySettings(), ...payload, source: "mock" };
      }
      throw error;
    }
  },
};

export const modulesApi = {
  ...reportsApi,
  async pingSection(sectionKey: string) {
    return {
      sectionKey,
      available: true,
      source: "mock" as const,
    };
  },
};