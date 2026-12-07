export const ROUTES = {
  LANDING: "/",
  ADMIN: "/admin",
  HOME: "/admin",
  SALES: "/admin/sales",
  PRODUCTS: "/admin/products",
  WAREHOUSE: "/admin/warehouse",
  PURCHASES: "/admin/purchases",
  SUPPLIERS: "/admin/suppliers",
  CLIENTS: "/admin/clients",
  FINANCE: "/admin/finance",
  REPORTS: "/admin/reports",
  RECOMMENDATIONS: "/admin/recommendations",
  STAFF: "/admin/staff",
  SETTINGS: "/admin/settings",
} as const;

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES];

export type NavKey =
  | "home"
  | "sales"
  | "products"
  | "warehouse"
  | "purchases"
  | "suppliers"
  | "clients"
  | "finance"
  | "reports"
  | "recommendations"
  | "staff"
  | "settings";

export interface NavItemConfig {
  key: NavKey;
  path: AppRoutePath;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { key: "home", path: ROUTES.HOME },
  { key: "sales", path: ROUTES.SALES },
  { key: "products", path: ROUTES.PRODUCTS },
  { key: "warehouse", path: ROUTES.WAREHOUSE },
  { key: "purchases", path: ROUTES.PURCHASES },
  { key: "suppliers", path: ROUTES.SUPPLIERS },
  { key: "clients", path: ROUTES.CLIENTS },
  { key: "finance", path: ROUTES.FINANCE },
  { key: "reports", path: ROUTES.REPORTS },
  { key: "recommendations", path: ROUTES.RECOMMENDATIONS },
  { key: "staff", path: ROUTES.STAFF },
  { key: "settings", path: ROUTES.SETTINGS },
];
