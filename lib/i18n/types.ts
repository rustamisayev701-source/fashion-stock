import type { NavKey } from "@/lib/routes";

export type Locale = "ru" | "uz";

export type PeriodKey = "today" | "yesterday" | "week" | "month" | "custom";

export interface Translations {
  brand: {
    name: string;
    tagline: string;
  };
  nav: Record<NavKey, string>;
  sidebar: {
    collapse: string;
    expand: string;
    logout: string;
    backToSite: string;
  };
  user: {
    name: string;
    role: string;
    demoBadge: string;
    switchRoleHint: string;
  };
  auth: {
    adminButton: string;
    modalTitle: string;
    modalSubtitle: string;
    phoneLabel: string;
    phonePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submit: string;
    submitting: string;
    demoFill: string;
    demoHint: string;
    errorInvalidPhone: string;
    errorInvalidPassword: string;
    errorGeneric: string;
    guardTitle: string;
    guardSubtitle: string;
    backToLanding: string;
  };
  landing: {
    navAbout: string;
    navCollections: string;
    navWholesale: string;
    navContacts: string;
    heroBadge: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    stats: {
      modelsValue: string;
      modelsLabel: string;
      partnersValue: string;
      partnersLabel: string;
      countriesValue: string;
      countriesLabel: string;
      deliveryValue: string;
      deliveryLabel: string;
    };
    aboutTitle: string;
    aboutSubtitle: string;
    aboutCards: {
      title: string;
      description: string;
    }[];
    collectionsTitle: string;
    collectionsSubtitle: string;
    wholesaleTitle: string;
    wholesaleSubtitle: string;
    wholesaleTiers: {
      range: string;
      title: string;
      description: string;
    }[];
    contactsTitle: string;
    contactsSubtitle: string;
    addressLabel: string;
    addressValue: string;
    hoursLabel: string;
    hoursValue: string;
    phoneLabel: string;
    phoneValue: string;
    footerRights: string;
  };
  topbar: {
    searchPlaceholder: string;
    searchEmpty: string;
    notificationsTitle: string;
    markAllRead: string;
    currencyLabel: string;
    lightTheme: string;
    darkTheme: string;
    openMenu: string;
    closeMenu: string;
  };
  warehouses: {
    all: string;
    mainTashkent: string;
    chilanzar: string;
    sergeli: string;
    filterButton: string;
  };
  periods: {
    today: string;
    yesterday: string;
    week: string;
    month: string;
    custom: string;
    updatedLabel: string;
  };
  dashboard: {
    title: string;
    subtitlePrefix: string;
    demoBanner: string;
    kpis: {
      salesTitle: string;
      salesDeltaSuffix: string;
      unitsSuffix: string;
      grossProfitTitle: string;
      marginLabel: string;
      netProfitTitle: string;
      netProfitSub: string;
      expensesTitle: string;
      expensesSub: string;
      debtsTitle: string;
      debtsClientsSuffix: string;
      stockTitle: string;
      stockSub: string;
      clickForDetails: string;
    };
    chart: {
      title: string;
      revenue: string;
      cost: string;
      netProfit: string;
      millionSuffix: string;
      hoverHint: string;
    };
    popularModels: {
      title: string;
      subtitle: string;
      unitsShort: string;
    };
    lowStock: {
      title: string;
      colSku: string;
      colStock: string;
      colVelocity: string;
      colRecommendation: string;
      colAction: string;
      createOrder: string;
      orderCreatedToast: string;
      unitsShort: string;
      perWeek: "/ нед." | "/ hafta";
    };
    recentSales: {
      title: string;
      colClient: string;
      colSku: string;
      colQty: string;
      colAmount: string;
      colStatus: string;
      statuses: {
        paid: string;
        partial: string;
        transit: string;
      };
    };
    detailModal: {
      close: string;
      mockNote: string;
      goToSection: string;
      orderDraftTitle: string;
      orderDraftSubtitle: string;
      supplierLabel: string;
      recommendedQtyLabel: string;
      estimatedTotalLabel: string;
      confirmDraft: string;
    };
  };
  pages: Record<
    Exclude<NavKey, "home">,
    {
      title: string;
      subtitle: string;
      mvpBadge: string;
      description: string;
      plannedFeatures: string[];
      backToDashboard: string;
    }
  >;
  productsPage: {
    tabs: {
      all: string;
      wool: string;
      trench: string;
      raincoat: string;
      cashmere: string;
    };
    addProduct: string;
    filter: string;
    searchPlaceholder: string;
    kpis: {
      totalSku: string;
      inStock: string;
      lowStock: string;
      archived: string;
      unitsSuffix: string;
    };
    table: {
      sku: string;
      photo: string;
      name: string;
      category: string;
      wholesalePrice: string;
      retailPrice: string;
      tashkent: string;
      samarkand: string;
      status: string;
      actions: string;
    };
    statuses: {
      in_stock: string;
      low: string;
      expected: string;
      archived: string;
    };
    modal: {
      title: string;
      subtitle: string;
      skuPrefix: string;
      skuVariant: string;
      nameRu: string;
      nameUz: string;
      category: string;
      wholesalePrice: string;
      retailPrice: string;
      stockTashkent: string;
      stockSamarkand: string;
      save: string;
      createdToast: string;
    };
  };
  salesPage: {
    tabs: {
      all: string;
      wholesale: string;
      processing: string;
      shipped: string;
      debt: string;
    };
    newOrder: string;
    kpis: {
      ordersMonth: string;
      vsLastMonth: string;
      revenue: string;
      margin: string;
      avgCheck: string;
      operatingProfit: string;
      debt: string;
      wholesaleBuyers: string;
    };
    table: {
      orderId: string;
      date: string;
      client: string;
      products: string;
      amount: string;
      paymentMethod: string;
      paymentStatus: string;
      deliveryStatus: string;
    };
    paymentStatuses: {
      paid: string;
      partial: string;
      pending: string;
    };
    deliveryStatuses: {
      shipped: string;
      assembling: string;
    };
    modal: {
      title: string;
      subtitle: string;
      clientName: string;
      city: string;
      product: string;
      qty: string;
      amount: string;
      paymentMethod: string;
      paymentStatus: string;
      submit: string;
      createdToast: string;
    };
  };
  warehousePage: {
    syncButton: string;
    actions: {
      inventory: string;
      transfer: string;
      intake: string;
    };
    kpis: {
      totalStock: string;
      receivedMonth: string;
      shippedMonth: string;
      reserved: string;
      unitsSuffix: string;
    };
    table: {
      sku: string;
      name: string;
      sizeGroup: string;
      reserve: string;
      retail: string;
      velocity: string;
    };
    movementsTitle: string;
    modal: {
      title: string;
      sku: string;
      qty: string;
      note: string;
      submit: string;
      doneToast: string;
    };
  };
  clientsPage: {
    tabs: {
      all: string;
      vip: string;
      new: string;
      debtors: string;
    };
    exportExcel: string;
    addClient: string;
    searchPlaceholder: string;
    kpis: {
      activeClients: string;
      totalTurnover: string;
      totalDebt: string;
      newMonth: string;
      newSub: string;
      vsLastMonth: string;
      wholesaleBuyers: string;
    };
    table: {
      client: string;
      contact: string;
      ordersCount: string;
      ordersSuffix: string;
      totalAmount: string;
      currentDebt: string;
      tier: string;
      lastActivity: string;
    };
    tiers: {
      vip: string;
      regular: string;
    };
    modal: {
      title: string;
      name: string;
      city: string;
      phone: string;
      email: string;
      tier: string;
      submit: string;
      createdToast: string;
      exportedToast: string;
    };
  };
  apiBadge: {
    endpointLabel: string;
    sourceMock: string;
    sourceBackend: string;
  };
  purchasesPage: {
    tabs: {
      all: string;
      draft: string;
      in_transit: string;
      received: string;
      awaiting_payment: string;
    };
    createPurchase: string;
    searchPlaceholder: string;
    kpis: {
      inTransit: string;
      expectedBatches: string;
      monthlySum: string;
      paidSuppliers: string;
      unitsSuffix: string;
      batchesSuffix: string;
    };
    table: {
      poNumber: string;
      date: string;
      supplier: string;
      qty: string;
      total: string;
      prepaid: string;
      expectedDate: string;
      status: string;
      actions: string;
      debtLabel: string;
    };
    statuses: {
      in_transit: string;
      received: string;
      awaiting_payment: string;
      draft: string;
    };
    modal: {
      title: string;
      supplier: string;
      origin: string;
      qty: string;
      category: string;
      total: string;
      prepaid: string;
      expectedDate: string;
      submit: string;
      createdToast: string;
    };
  };
  suppliersPage: {
    tabs: {
      all: string;
      turkey: string;
      local: string;
      fabrics: string;
    };
    addSupplier: string;
    searchPlaceholder: string;
    kpis: {
      total: string;
      activeContracts: string;
      debt: string;
      received30d: string;
      unitsSuffix: string;
    };
    table: {
      name: string;
      country: string;
      contact: string;
      category: string;
      deliveries: string;
      deliveriesSuffix: string;
      debt: string;
      rating: string;
      status: string;
    };
    statuses: {
      active: string;
      contract_pending: string;
    };
    modal: {
      title: string;
      name: string;
      region: string;
      group: string;
      phone: string;
      email: string;
      category: string;
      submit: string;
      createdToast: string;
    };
  };
  financePage: {
    accountLabel: string;
    addIncome: string;
    addExpense: string;
    addTransfer: string;
    kpis: {
      available: string;
      incomeMonth: string;
      expensesMonth: string;
      netProfit: string;
    };
    table: {
      dateTime: string;
      category: string;
      account: string;
      amount: string;
      status: string;
    };
    statuses: {
      conducted: string;
      processing: string;
    };
    modal: {
      titleIncome: string;
      titleExpense: string;
      titleTransfer: string;
      category: string;
      account: string;
      amount: string;
      submit: string;
      createdToast: string;
    };
  };
  reportsPage: {
    tabs: {
      summary: string;
      sales: string;
      turnover: string;
      pnl: string;
      managers: string;
    };
    exportBtn: string;
    exportedToast: string;
    kpis: {
      turnover: string;
      grossMargin: string;
      warehouseTurnover: string;
      daysSuffix: string;
      topSelling: string;
      unitsSuffix: string;
      mlnSuffix: string;
    };
    charts: {
      weeklyDynamics: string;
      salesByCategory: string;
      top3Models: string;
      turnoverBySku: string;
    };
  };
  recommendationsPage: {
    tabs: {
      recommendations: string;
      forecast: string;
    };
    kpis: {
      deficit: string;
      recommended: string;
      estimatedSum: string;
      lostProfit: string;
      unitsSuffix: string;
    };
    warehouseLabel: string;
    urgencyLabel: string;
    urgencyOptions: {
      all: string;
      critical: string;
      high: string;
      medium: string;
    };
    searchPlaceholder: string;
    bulkOrderBtn: string;
    bulkOrderToast: string;
    singleOrderToast: string;
    table: {
      sku: string;
      product: string;
      stock: string;
      speed: string;
      daysLeft: string;
      recommended: string;
      priority: string;
      action: string;
      perDay: string;
      daysSuffix: string;
      createOrder: string;
      hide: string;
    };
    priorities: {
      critical: string;
      high: string;
      medium: string;
    };
  };
  staffPage: {
    kpis: {
      total: string;
      managers: string;
      warehouse: string;
      activeNow: string;
      nowSuffix: string;
    };
    tabs: {
      all: string;
      admins: string;
      managers: string;
      warehouse: string;
    };
    addStaff: string;
    table: {
      employee: string;
      role: string;
      contacts: string;
      location: string;
      lastActivity: string;
      status: string;
      actions: string;
    };
    statuses: {
      active: string;
      restricted: string;
    };
    modal: {
      title: string;
      name: string;
      role: string;
      group: string;
      phone: string;
      email: string;
      location: string;
      submit: string;
      createdToast: string;
    };
  };
  settingsPage: {
    tabs: {
      general: string;
      warehouses: string;
      currencies: string;
      integrations: string;
      notifications: string;
      security: string;
    };
    mainInfoTitle: string;
    companyName: string;
    primaryCurrency: string;
    secondaryCurrency: string;
    timezone: string;
    email: string;
    phone: string;
    saveChanges: string;
    savedToast: string;
    warehousesTitle: string;
    addWarehouse: string;
    newWarehousePlaceholder: string;
    integrationsTitle: string;
    apiEndpointsTitle: string;
    apiEndpointsSubtitle: string;
    applyBaseUrls: string;
    resetBaseUrls: string;
    baseUrlsSavedToast: string;
    currenciesTitle: string;
    currenciesRateNote: string;
    notificationsSettingsTitle: string;
    securityTitle: string;
    securityAutoLock: string;
    securityBiometrics: string;
  };
  productDetailPage: {
    backToCatalog: string;
    categoryLabel: string;
    edit: string;
    printLabel: string;
    archive: string;
    actionToast: string;
    mainInfo: string;
    modelName: string;
    brand: string;
    fabric: string;
    season: string;
    country: string;
    pricesTitle: string;
    wholesalePrice: string;
    retailPrice: string;
    costPrice: string;
    perUnit: string;
    stocksTitle: string;
    tashkent: string;
    samarkand: string;
    reserve: string;
    sizesTitle: string;
    colSize: string;
    colQty: string;
    colBarcode: string;
    movementsTitle: string;
  };
}
