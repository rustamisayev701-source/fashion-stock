import type { DataSource } from "./types";
import type { PopularModelItem } from "@/lib/mock/dashboard";

// ---------- 5. Purchases ----------
export type PurchaseTab = "all" | "draft" | "in_transit" | "received" | "awaiting_payment";
export type PurchaseStatus = "in_transit" | "received" | "awaiting_payment" | "draft";

export interface PurchaseOrderItem {
  id: string;
  poNumber: string;
  orderDate: string;
  supplierName: string;
  supplierOriginRu: string;
  supplierOriginUz: string;
  qty: number;
  categoryLabelRu: string;
  categoryLabelUz: string;
  totalUZS: number;
  prepaidPct: number | "debt";
  expectedDate: string;
  status: PurchaseStatus;
}

export interface PurchasesOverviewResponse {
  kpis: {
    inTransitUnits: number;
    inTransitValueUZS: number;
    expectedBatches: number;
    monthlyTotalUZS: number;
    paidPercent: number;
  };
  items: PurchaseOrderItem[];
  source: DataSource;
}

export interface CreatePurchasePayload {
  supplierName: string;
  supplierOriginRu: string;
  qty: number;
  categoryLabelRu: string;
  totalUZS: number;
  prepaidPct: number;
  expectedDate: string;
}

// ---------- 6. Suppliers ----------
export type SupplierTab = "all" | "turkey" | "local" | "fabrics";
export type SupplierStatus = "active" | "contract_pending";

export interface SupplierItem {
  id: string;
  name: string;
  cityOrCountryRu: string;
  cityOrCountryUz: string;
  countryGroup: Exclude<SupplierTab, "all">;
  regionRu: string;
  regionUz: string;
  phone: string;
  email: string;
  categoryRu: string;
  categoryUz: string;
  deliveriesCount: number;
  turnoverLabelRu: string;
  turnoverLabelUz: string;
  ourDebtUZS: number;
  rating: number;
  status: SupplierStatus;
}

export interface SuppliersOverviewResponse {
  kpis: {
    totalSuppliers: number;
    activeContracts: number;
    totalDebtUZS: number;
    received30DaysUnits: number;
  };
  items: SupplierItem[];
  source: DataSource;
}

export interface CreateSupplierPayload {
  name: string;
  regionRu: string;
  countryGroup: Exclude<SupplierTab, "all">;
  phone: string;
  email: string;
  categoryRu: string;
}

// ---------- 7. Finance ----------
export type FinanceOperationType = "income" | "expense" | "transfer";
export type FinanceTxStatus = "conducted" | "processing";

export interface FinanceTransactionItem {
  id: string;
  dateTime: string;
  categoryRu: string;
  categoryUz: string;
  accountRu: string;
  accountUz: string;
  amountUZS: number; // positive = income, negative = expense
  type: FinanceOperationType;
  status: FinanceTxStatus;
}

export interface FinanceOverviewResponse {
  kpis: {
    availableFundsUZS: number;
    monthlyIncomeUZS: number;
    monthlyExpensesUZS: number;
    netProfitUZS: number;
  };
  items: FinanceTransactionItem[];
  source: DataSource;
}

export interface CreateFinanceOperationPayload {
  type: FinanceOperationType;
  categoryRu: string;
  accountRu: string;
  amountUZS: number;
}

// ---------- 8. Reports ----------
export type ReportTab = "summary" | "sales" | "turnover" | "pnl" | "managers";

export interface CategoryShareItem {
  id: string;
  labelRu: string;
  labelUz: string;
  pct: number;
  color: string;
}

export interface SkuTurnoverItem {
  sku: string;
  nameRu: string;
  nameUz: string;
  days: number;
  pct: number;
}

export interface ReportsOverviewResponse {
  kpis: {
    revenueMln: number;
    revenueDeltaPct: number;
    grossMarginPct: number;
    turnoverDays: number;
    topModelNameRu: string;
    topModelNameUz: string;
    topModelUnits: number;
  };
  categories: CategoryShareItem[];
  skuTurnover: SkuTurnoverItem[];
  source: DataSource;
}

// ---------- 9. Recommendations ----------
export type PriorityLevel = "critical" | "high" | "medium";

export interface ReorderRecommendationItem {
  id: string;
  sku: string;
  variantSku: string;
  nameRu: string;
  nameUz: string;
  coatStyle: PopularModelItem["coatStyle"];
  currentStock: number;
  salesSpeedPerDay: number;
  daysLeft: number;
  recommendedQty: number;
  supplierHintRu: string;
  supplierHintUz: string;
  priority: PriorityLevel;
  hidden?: boolean;
}

export interface RecommendationsOverviewResponse {
  kpis: {
    deficitSkus: number;
    recommendedUnits: number;
    estimatedCostUZS: number;
    lostProfitForecastUZS: number;
  };
  items: ReorderRecommendationItem[];
  source: DataSource;
}

// ---------- 10. Staff ----------
export type StaffTab = "all" | "admins" | "managers" | "warehouse";
export type StaffStatus = "active" | "restricted";

export interface StaffMemberItem {
  id: string;
  name: string;
  initials: string;
  roleRu: string;
  roleUz: string;
  roleGroup: Exclude<StaffTab, "all">;
  phone: string;
  email: string;
  locationRu: string;
  locationUz: string;
  lastActivityRu: string;
  lastActivityUz: string;
  online: boolean;
  status: StaffStatus;
}

export interface StaffOverviewResponse {
  kpis: {
    totalStaff: number;
    salesManagers: number;
    warehouseStaff: number;
    activeNow: number;
  };
  items: StaffMemberItem[];
  source: DataSource;
}

export interface CreateStaffPayload {
  name: string;
  roleRu: string;
  roleGroup: Exclude<StaffTab, "all">;
  phone: string;
  email: string;
  locationRu: string;
}

// ---------- 11. Settings ----------
export type SettingsTab =
  | "general"
  | "warehouses"
  | "currencies"
  | "integrations"
  | "notifications"
  | "security";

export interface CompanySettingsData {
  companyName: string;
  primaryCurrency: "UZS" | "USD";
  secondaryCurrency: "USD" | "TRY" | "CNY";
  timezone: string;
  contactEmail: string;
  contactPhone: string;
  warehouses: string[];
  integrations: {
    id: string;
    name: string;
    statusRu: string;
    statusUz: string;
    connected: boolean;
  }[];
  source: DataSource;
}

// ---------- 12. Product Detail ----------
export interface ProductSizeBarcodeRow {
  size: number;
  stockQty: number;
  barcode: string;
}

export interface ProductMovementLogItem {
  id: string;
  type: "intake" | "sale";
  titleRu: string;
  titleUz: string;
  timeRu: string;
  timeUz: string;
  delta: number;
}

export interface ProductDetailResponse {
  id: string;
  skuVariant: string;
  nameRu: string;
  nameUz: string;
  categoryRu: string;
  categoryUz: string;
  status: "in_stock" | "low" | "expected" | "archived";
  coatStyle: PopularModelItem["coatStyle"];
  brand: string;
  fabricRu: string;
  fabricUz: string;
  seasonRu: string;
  seasonUz: string;
  countryRu: string;
  countryUz: string;
  wholesalePriceUZS: number;
  retailPriceUZS: number;
  costPriceUZS: number;
  stockTashkent: number;
  stockSamarkand: number;
  stockReserve: number;
  sizes: ProductSizeBarcodeRow[];
  movements: ProductMovementLogItem[];
  source: DataSource;
}
