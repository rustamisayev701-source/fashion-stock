import type { Locale, PeriodKey } from "@/lib/i18n/types";

export type WarehouseId = "all" | "mainTashkent" | "chilanzar" | "sergeli";

export interface DashboardKpis {
  sales: number;
  salesDeltaPct: number;
  unitsSold: number;
  grossProfit: number;
  grossMarginPct: number;
  grossDeltaPct: number;
  netProfit: number;
  expenses: number;
  expensesBudgetRatio: number; // 0..100
  clientDebts: number;
  debtorsCount: number;
  stockValue: number;
  stockUnits: number;
}

export interface ChartPoint {
  labelRu: string;
  labelUz: string;
  revenue: number; // in mln UZS
  cost: number;
  netProfit: number;
}

export interface PopularModelItem {
  id: string;
  sku: string;
  nameRu: string;
  nameUz: string;
  units: number;
  amount: number;
  progressPct: number;
  coatStyle: "wool-black" | "trench-beige" | "cashmere-camel" | "raincoat-khaki";
}

export interface LowStockItem {
  id: string;
  sku: string;
  modelRu: string;
  modelUz: string;
  currentStock: number;
  velocityTextRu: string;
  velocityTextUz: string;
  recommendationTitleRu: string;
  recommendationTitleUz: string;
  recommendationDetail: string;
  recommendedOrderQty: number;
  estimatedOrderTotalUZS: number;
  supplierOriginRu: string;
  supplierOriginUz: string;
}

export type SaleStatus = "paid" | "partial" | "transit";

export interface RecentSaleItem {
  id: string;
  modelRu: string;
  modelUz: string;
  clientName: string;
  sku: string;
  qty: number;
  amount: number;
  status: SaleStatus;
  dateRu: string;
  dateUz: string;
}

export interface NotificationItem {
  id: string;
  type: "warning" | "danger" | "info";
  titleRu: string;
  titleUz: string;
  timeRu: string;
  timeUz: string;
  unread: boolean;
}

const WAREHOUSE_FACTOR: Record<WarehouseId, number> = {
  all: 1,
  mainTashkent: 0.62,
  chilanzar: 0.24,
  sergeli: 0.14,
};

const PERIOD_DATA: Record<
  PeriodKey,
  {
    kpis: DashboardKpis;
    chart: ChartPoint[];
  }
> = {
  // Matches the exact reference screenshot values on initial load
  today: {
    kpis: {
      sales: 348_200_000,
      salesDeltaPct: 12.4,
      unitsSold: 412,
      grossProfit: 142_500_000,
      grossMarginPct: 40.9,
      grossDeltaPct: 8.2,
      netProfit: 98_400_000,
      expenses: 44_100_000,
      expensesBudgetRatio: 64,
      clientDebts: 62_800_000,
      debtorsCount: 18,
      stockValue: 892_400_000,
      stockUnits: 1_840,
    },
    chart: [
      { labelRu: "1 ноя", labelUz: "1-noy", revenue: 8.4, cost: 5.4, netProfit: 3.0 },
      { labelRu: "5 ноя", labelUz: "5-noy", revenue: 14.6, cost: 9.0, netProfit: 5.6 },
      { labelRu: "7 ноя", labelUz: "7-noy", revenue: 15.8, cost: 9.7, netProfit: 6.1 },
      { labelRu: "9 ноя", labelUz: "9-noy", revenue: 12.4, cost: 8.0, netProfit: 4.4 },
      { labelRu: "11 ноя", labelUz: "11-noy", revenue: 20.6, cost: 11.4, netProfit: 9.2 },
      { labelRu: "13 ноя", labelUz: "13-noy", revenue: 19.8, cost: 11.2, netProfit: 8.6 },
      { labelRu: "15 ноя", labelUz: "15-noy", revenue: 14.2, cost: 8.7, netProfit: 5.5 },
      { labelRu: "17 ноя", labelUz: "17-noy", revenue: 17.4, cost: 9.8, netProfit: 7.6 },
      { labelRu: "20 ноя", labelUz: "20-noy", revenue: 24.5, cost: 12.6, netProfit: 11.9 },
      { labelRu: "23 ноя", labelUz: "23-noy", revenue: 19.2, cost: 10.1, netProfit: 9.1 },
      { labelRu: "24 ноя", labelUz: "24-noy", revenue: 22.4, cost: 10.6, netProfit: 11.8 },
      { labelRu: "26 ноя", labelUz: "26-noy", revenue: 23.0, cost: 11.5, netProfit: 11.5 },
      { labelRu: "28 ноя", labelUz: "28-noy", revenue: 33.8, cost: 16.9, netProfit: 16.9 },
    ],
  },
  yesterday: {
    kpis: {
      sales: 28_600_000,
      salesDeltaPct: 5.8,
      unitsSold: 34,
      grossProfit: 11_900_000,
      grossMarginPct: 41.6,
      grossDeltaPct: 3.1,
      netProfit: 8_200_000,
      expenses: 3_700_000,
      expensesBudgetRatio: 42,
      clientDebts: 62_800_000,
      debtorsCount: 18,
      stockValue: 892_400_000,
      stockUnits: 1_840,
    },
    chart: [
      { labelRu: "09:00", labelUz: "09:00", revenue: 2.1, cost: 1.2, netProfit: 0.9 },
      { labelRu: "11:00", labelUz: "11:00", revenue: 4.5, cost: 2.6, netProfit: 1.9 },
      { labelRu: "13:00", labelUz: "13:00", revenue: 7.2, cost: 4.2, netProfit: 3.0 },
      { labelRu: "15:00", labelUz: "15:00", revenue: 5.4, cost: 3.1, netProfit: 2.3 },
      { labelRu: "17:00", labelUz: "17:00", revenue: 6.1, cost: 3.5, netProfit: 2.6 },
      { labelRu: "19:00", labelUz: "19:00", revenue: 3.3, cost: 2.0, netProfit: 1.3 },
    ],
  },
  week: {
    kpis: {
      sales: 146_800_000,
      salesDeltaPct: 9.6,
      unitsSold: 174,
      grossProfit: 60_400_000,
      grossMarginPct: 41.1,
      grossDeltaPct: 6.4,
      netProfit: 41_900_000,
      expenses: 18_500_000,
      expensesBudgetRatio: 55,
      clientDebts: 62_800_000,
      debtorsCount: 18,
      stockValue: 892_400_000,
      stockUnits: 1_840,
    },
    chart: [
      { labelRu: "Пн", labelUz: "Du", revenue: 16.2, cost: 9.5, netProfit: 6.7 },
      { labelRu: "Вт", labelUz: "Se", revenue: 19.4, cost: 11.4, netProfit: 8.0 },
      { labelRu: "Ср", labelUz: "Ch", revenue: 17.8, cost: 10.6, netProfit: 7.2 },
      { labelRu: "Чт", labelUz: "Pa", revenue: 23.6, cost: 13.7, netProfit: 9.9 },
      { labelRu: "Пт", labelUz: "Ju", revenue: 27.1, cost: 15.8, netProfit: 11.3 },
      { labelRu: "Сб", labelUz: "Sh", revenue: 25.9, cost: 15.1, netProfit: 10.8 },
      { labelRu: "Вс", labelUz: "Ya", revenue: 16.8, cost: 9.8, netProfit: 7.0 },
    ],
  },
  month: {
    kpis: {
      sales: 418_500_000,
      salesDeltaPct: 14.8,
      unitsSold: 496,
      grossProfit: 171_400_000,
      grossMarginPct: 41.0,
      grossDeltaPct: 9.5,
      netProfit: 119_200_000,
      expenses: 52_200_000,
      expensesBudgetRatio: 69,
      clientDebts: 62_800_000,
      debtorsCount: 18,
      stockValue: 892_400_000,
      stockUnits: 1_840,
    },
    chart: [
      { labelRu: "1 ноя", labelUz: "1-noy", revenue: 11.2, cost: 6.6, netProfit: 4.6 },
      { labelRu: "5 ноя", labelUz: "5-noy", revenue: 16.4, cost: 9.6, netProfit: 6.8 },
      { labelRu: "10 ноя", labelUz: "10-noy", revenue: 21.8, cost: 12.8, netProfit: 9.0 },
      { labelRu: "15 ноя", labelUz: "15-noy", revenue: 18.5, cost: 10.9, netProfit: 7.6 },
      { labelRu: "20 ноя", labelUz: "20-noy", revenue: 27.2, cost: 15.9, netProfit: 11.3 },
      { labelRu: "25 ноя", labelUz: "25-noy", revenue: 29.6, cost: 17.2, netProfit: 12.4 },
      { labelRu: "30 ноя", labelUz: "30-noy", revenue: 36.4, cost: 21.1, netProfit: 15.3 },
    ],
  },
  custom: {
    kpis: {
      sales: 348_200_000,
      salesDeltaPct: 12.4,
      unitsSold: 412,
      grossProfit: 142_500_000,
      grossMarginPct: 40.9,
      grossDeltaPct: 8.2,
      netProfit: 98_400_000,
      expenses: 44_100_000,
      expensesBudgetRatio: 64,
      clientDebts: 62_800_000,
      debtorsCount: 18,
      stockValue: 892_400_000,
      stockUnits: 1_840,
    },
    chart: [
      { labelRu: "1 ноя", labelUz: "1-noy", revenue: 8.4, cost: 5.4, netProfit: 3.0 },
      { labelRu: "5 ноя", labelUz: "5-noy", revenue: 14.6, cost: 9.0, netProfit: 5.6 },
      { labelRu: "7 ноя", labelUz: "7-noy", revenue: 15.8, cost: 9.7, netProfit: 6.1 },
      { labelRu: "9 ноя", labelUz: "9-noy", revenue: 12.4, cost: 8.0, netProfit: 4.4 },
      { labelRu: "11 ноя", labelUz: "11-noy", revenue: 20.6, cost: 11.4, netProfit: 9.2 },
      { labelRu: "13 ноя", labelUz: "13-noy", revenue: 19.8, cost: 11.2, netProfit: 8.6 },
      { labelRu: "15 ноя", labelUz: "15-noy", revenue: 14.2, cost: 8.7, netProfit: 5.5 },
      { labelRu: "17 ноя", labelUz: "17-noy", revenue: 17.4, cost: 9.8, netProfit: 7.6 },
      { labelRu: "20 ноя", labelUz: "20-noy", revenue: 24.5, cost: 12.6, netProfit: 11.9 },
      { labelRu: "23 ноя", labelUz: "23-noy", revenue: 19.2, cost: 10.1, netProfit: 9.1 },
      { labelRu: "24 ноя", labelUz: "24-noy", revenue: 22.4, cost: 10.6, netProfit: 11.8 },
      { labelRu: "26 ноя", labelUz: "26-noy", revenue: 23.0, cost: 11.5, netProfit: 11.5 },
      { labelRu: "28 ноя", labelUz: "28-noy", revenue: 33.8, cost: 16.9, netProfit: 16.9 },
    ],
  },
};

export const POPULAR_MODELS: PopularModelItem[] = [
  {
    id: "m1",
    sku: "COAT-01-BLK",
    nameRu: "Пальто шерстяное",
    nameUz: "Jun palto",
    units: 184,
    amount: 112_400_000,
    progressPct: 92,
    coatStyle: "wool-black",
  },
  {
    id: "m2",
    sku: "TRENCH-03-BEG",
    nameRu: "Тренч демисезонный",
    nameUz: "Demisezon trench",
    units: 142,
    amount: 88_200_000,
    progressPct: 74,
    coatStyle: "trench-beige",
  },
  {
    id: "m3",
    sku: "COAT-07-CAM",
    nameRu: "Пальто кашемир",
    nameUz: "Kashmir palto",
    units: 98,
    amount: 72_100_000,
    progressPct: 58,
    coatStyle: "cashmere-camel",
  },
  {
    id: "m4",
    sku: "RAIN-02-KHA",
    nameRu: "Плащ утепленный",
    nameUz: "Isitilgan plash",
    units: 76,
    amount: 45_500_000,
    progressPct: 43,
    coatStyle: "raincoat-khaki",
  },
];

export const LOW_STOCK_ITEMS: LowStockItem[] = [
  {
    id: "ls1",
    sku: "COAT-01",
    modelRu: "Пальто шерстяное (42–48)",
    modelUz: "Jun palto (42–48)",
    currentStock: 50,
    velocityTextRu: "50 шт.",
    velocityTextUz: "50 dona",
    recommendationTitleRu: "Заказ Турция",
    recommendationTitleUz: "Turkiya buyurtmasi",
    recommendationDetail: "COAT-01: 50 шт., TRENCH-03: 35 шт.",
    recommendedOrderQty: 85,
    estimatedOrderTotalUZS: 44_200_000,
    supplierOriginRu: "Istanbul Tekstil (Турция)",
    supplierOriginUz: "Istanbul Tekstil (Turkiya)",
  },
  {
    id: "ls2",
    sku: "TRENCH-03",
    modelRu: "Тренч демисезонный (S–XL)",
    modelUz: "Demisezon trench (S–XL)",
    currentStock: 35,
    velocityTextRu: "40.9%",
    velocityTextUz: "40.9%",
    recommendationTitleRu: "Заказ Турция",
    recommendationTitleUz: "Turkiya buyurtmasi",
    recommendationDetail: "TRENCH-03-BEG: 60 шт.",
    recommendedOrderQty: 60,
    estimatedOrderTotalUZS: 31_800_000,
    supplierOriginRu: "Bursa Moda (Турция)",
    supplierOriginUz: "Bursa Moda (Turkiya)",
  },
  {
    id: "ls3",
    sku: "COAT-07",
    modelRu: "Пальто кашемир (Camel)",
    modelUz: "Kashmir palto (Camel)",
    currentStock: 14,
    velocityTextRu: "28 шт. / нед.",
    velocityTextUz: "28 dona / hafta",
    recommendationTitleRu: "Заказ Китай",
    recommendationTitleUz: "Xitoy buyurtmasi",
    recommendationDetail: "COAT-07-CAM: 70 шт.",
    recommendedOrderQty: 70,
    estimatedOrderTotalUZS: 39_500_000,
    supplierOriginRu: "Guangzhou Outerwear (Китай)",
    supplierOriginUz: "Guangzhou Outerwear (Xitoy)",
  },
];

export const RECENT_WHOLESALE_SALES: RecentSaleItem[] = [
  {
    id: "s1",
    modelRu: "Пальто шерстяное",
    modelUz: "Jun palto",
    clientName: "Malika Optom (Самарканд)",
    sku: "COAT-01-BLK",
    qty: 184,
    amount: 112_400_000,
    status: "paid",
    dateRu: "Сегодня, 17:20",
    dateUz: "Bugun, 17:20",
  },
  {
    id: "s2",
    modelRu: "Тренч демисезонный",
    modelUz: "Demisezon trench",
    clientName: "Elegance Boutique (Бухара)",
    sku: "TRENCH-03",
    qty: 142,
    amount: 88_200_000,
    status: "partial",
    dateRu: "Сегодня, 15:05",
    dateUz: "Bugun, 15:05",
  },
  {
    id: "s3",
    modelRu: "Пальто кашемир",
    modelUz: "Kashmir palto",
    clientName: "Fergana Fashion House",
    sku: "COAT-07",
    qty: 9,
    amount: 72_100_000,
    status: "transit",
    dateRu: "Вчера, 18:40",
    dateUz: "Kecha, 18:40",
  },
  {
    id: "s4",
    modelRu: "Плащ утепленный",
    modelUz: "Isitilgan plash",
    clientName: "Andijan Classic Trade",
    sku: "RAIN-02-KHA",
    qty: 76,
    amount: 45_500_000,
    status: "paid",
    dateRu: "Вчера, 12:15",
    dateUz: "Kecha, 12:15",
  },
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    type: "warning",
    titleRu: "Низкий остаток по SKU COAT-01-BLK (50 ед.)",
    titleUz: "SKU COAT-01-BLK bo‘yicha kam qoldiq (50 dona)",
    timeRu: "15 мин назад",
    timeUz: "15 daqiqa oldin",
    unread: true,
  },
  {
    id: "n2",
    type: "danger",
    titleRu: "Elegance Boutique: долг 24 000 000 UZS (срок через 2 дня)",
    titleUz: "Elegance Boutique: 24 000 000 UZS qarz (muddat 2 kundan so‘ng)",
    timeRu: "2 часа назад",
    timeUz: "2 soat oldin",
    unread: true,
  },
  {
    id: "n3",
    type: "info",
    titleRu: "Партия #TR-2026-114 из Стамбула прибыла на таможню",
    titleUz: "Istanbuldan #TR-2026-114 partiyasi bojxonaga yetib keldi",
    timeRu: "Сегодня, 11:30",
    timeUz: "Bugun, 11:30",
    unread: false,
  },
];

export function getDashboardSnapshot(period: PeriodKey, warehouse: WarehouseId) {
  const base = PERIOD_DATA[period];
  const factor = WAREHOUSE_FACTOR[warehouse];

  const scale = (n: number) => Math.round((n * factor) / 100_000) * 100_000;
  const scaleInt = (n: number) => Math.max(1, Math.round(n * factor));

  const kpis: DashboardKpis =
    factor === 1
      ? base.kpis
      : {
          sales: scale(base.kpis.sales),
          salesDeltaPct: base.kpis.salesDeltaPct,
          unitsSold: scaleInt(base.kpis.unitsSold),
          grossProfit: scale(base.kpis.grossProfit),
          grossMarginPct: base.kpis.grossMarginPct,
          grossDeltaPct: base.kpis.grossDeltaPct,
          netProfit: scale(base.kpis.netProfit),
          expenses: scale(base.kpis.expenses),
          expensesBudgetRatio: base.kpis.expensesBudgetRatio,
          clientDebts: scale(base.kpis.clientDebts),
          debtorsCount: scaleInt(base.kpis.debtorsCount),
          stockValue: scale(base.kpis.stockValue),
          stockUnits: scaleInt(base.kpis.stockUnits),
        };

  const chart: ChartPoint[] = base.chart.map((pt) => ({
    ...pt,
    revenue: Number((pt.revenue * factor).toFixed(1)),
    cost: Number((pt.cost * factor).toFixed(1)),
    netProfit: Number((pt.netProfit * factor).toFixed(1)),
  }));

  const popularModels = POPULAR_MODELS.map((m) => ({
    ...m,
    units: factor === 1 ? m.units : scaleInt(m.units),
    amount: factor === 1 ? m.amount : scale(m.amount),
  }));

  return {
    kpis,
    chart,
    popularModels,
    lowStock: LOW_STOCK_ITEMS,
    recentSales: RECENT_WHOLESALE_SALES,
  };
}

export function formatUZS(amount: number, currency: "UZS" | "USD" = "UZS"): string {
  if (currency === "USD") {
    const usd = Math.round(amount / 12800);
    return `${usd.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} USD`;
  }
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ")} UZS`;
}

export function formatNumber(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function getLocalizedText(locale: Locale, ruText: string, uzText: string) {
  return locale === "ru" ? ruText : uzText;
}
