import type { PeriodKey } from "@/lib/i18n/types";
import type {
  ChartPoint,
  DashboardKpis,
  LowStockItem,
  PopularModelItem,
  RecentSaleItem,
  WarehouseId,
} from "@/lib/mock/dashboard";

export type DataSource = "backend" | "mock";

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  role: "owner" | "warehouse_manager" | "cashier" | "accountant" | "viewer";
}

export interface LoginPayload {
  phone: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
  source: DataSource;
}

export interface DashboardSummaryResponse {
  kpis: DashboardKpis;
  chart: ChartPoint[];
  popularModels: PopularModelItem[];
  lowStock: LowStockItem[];
  recentSales: RecentSaleItem[];
  source: DataSource;
}

export interface CreateOrderDraftPayload {
  sku: string;
  quantity: number;
  estimatedTotalUZS: number;
  warehouse: WarehouseId;
}

export interface CreateOrderDraftResponse {
  draftId: string;
  status: "draft";
  createdAt: string;
  source: DataSource;
}

export interface DashboardQueryParams {
  period: PeriodKey;
  warehouse: WarehouseId;
}

// ---------- Products ----------
export type ProductCategoryKey = "all" | "wool" | "trench" | "raincoat" | "cashmere";
export type ProductStatus = "in_stock" | "low" | "expected" | "archived";

export interface ProductItem {
  id: string;
  skuPrefix: string;
  skuVariant: string;
  nameRu: string;
  nameUz: string;
  category: Exclude<ProductCategoryKey, "all">;
  wholesalePriceUZS: number;
  retailPriceUZS: number;
  stockTashkent: number;
  stockSamarkand: number;
  status: ProductStatus;
  coatStyle: PopularModelItem["coatStyle"];
  originRu: string;
  originUz: string;
}

export interface ProductsOverviewResponse {
  kpis: {
    totalSku: number;
    inStockUnits: number;
    lowStockCount: number;
    archivedCount: number;
  };
  items: ProductItem[];
  source: DataSource;
}

export interface CreateProductPayload {
  skuPrefix: string;
  skuVariant: string;
  nameRu: string;
  nameUz: string;
  category: Exclude<ProductCategoryKey, "all">;
  wholesalePriceUZS: number;
  retailPriceUZS: number;
  stockTashkent: number;
  stockSamarkand: number;
}

// ---------- Sales ----------
export type SaleFilterTab = "all" | "wholesale" | "processing" | "shipped" | "debt";
export type PaymentStatus = "paid" | "partial" | "pending";
export type DeliveryStatus = "shipped" | "assembling";

export interface SaleOrderItem {
  id: string;
  orderNumber: string;
  dateRu: string;
  dateUz: string;
  clientName: string;
  clientCityRu: string;
  clientCityUz: string;
  productLabelRu: string;
  productLabelUz: string;
  qty: number;
  amountUZS: number;
  paymentMethodRu: string;
  paymentMethodUz: string;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  isWholesale: boolean;
}

export interface SalesOverviewResponse {
  kpis: {
    ordersCount: number;
    ordersDeltaPct: number;
    revenueUZS: number;
    marginPct: number;
    averageCheckUZS: number;
    debtUZS: number;
    debtorsCount: number;
  };
  items: SaleOrderItem[];
  source: DataSource;
}

export interface CreateSaleOrderPayload {
  clientName: string;
  clientCityRu: string;
  productLabelRu: string;
  qty: number;
  amountUZS: number;
  paymentMethodRu: string;
  paymentStatus: PaymentStatus;
}

// ---------- Warehouse ----------
export type SizeMatrixRow = {
  id: string;
  sku: string;
  nameRu: string;
  nameUz: string;
  variantSku: string;
  sizes: {
    s44: number;
    s46: number;
    s48: number;
    s50: number;
    s52: number;
    s54: number;
  };
  reserve: number;
  retailUnits: number;
  turnoverLabel: string;
  coatStyle: PopularModelItem["coatStyle"];
};

export interface StockMovementItem {
  id: string;
  type: "intake" | "writeoff" | "transfer";
  titleRu: string;
  titleUz: string;
  subtitleRu: string;
  subtitleUz: string;
  deltaUnits: number;
  timeRu: string;
  timeUz: string;
}

export interface WarehouseOverviewResponse {
  kpis: {
    totalValueUZS: number;
    totalUnits: number;
    receivedUnits: number;
    shippedUnits: number;
    reservedUnits: number;
  };
  matrix: SizeMatrixRow[];
  movements: StockMovementItem[];
  source: DataSource;
}

export interface WarehouseActionPayload {
  type: "inventory" | "transfer" | "intake";
  sku: string;
  quantity: number;
  note: string;
  warehouse: WarehouseId;
}

// ---------- Clients ----------
export type ClientSegment = "all" | "vip" | "new" | "debtors";
export type ClientTier = "vip" | "regular";

export interface ClientItem {
  id: string;
  name: string;
  cityRu: string;
  cityUz: string;
  phone: string;
  email: string;
  ordersCount: number;
  totalPurchasesUZS: number;
  currentDebtUZS: number;
  tier: ClientTier;
  isNew: boolean;
  lastActivityRu: string;
  lastActivityUz: string;
}

export interface ClientsOverviewResponse {
  kpis: {
    activeClients: number;
    clientsDeltaPct: number;
    totalTurnoverUZS: number;
    turnoverDeltaPct: number;
    totalDebtUZS: number;
    debtorsCount: number;
    newThisMonth: number;
  };
  items: ClientItem[];
  source: DataSource;
}

export interface CreateClientPayload {
  name: string;
  cityRu: string;
  phone: string;
  email: string;
  tier: ClientTier;
}

export interface ClientDebtPaymentPayload {
  clientId: string;
  amountUZS: number;
}
