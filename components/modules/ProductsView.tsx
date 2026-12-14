"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Filter,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { useI18n } from "@/lib/i18n/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import { productsApi } from "@/lib/api/products";
import { BASE_URLS } from "@/lib/api/config";
import type {
  ProductCategoryKey,
  ProductItem,
  ProductStatus,
  ProductsOverviewResponse,
} from "@/lib/api/types";
import { buildMockProductsOverview } from "@/lib/mock/modules";
import { formatNumber, formatUZS, getLocalizedText } from "@/lib/mock/dashboard";
import { CoatIllustration } from "@/components/dashboard/CoatIllustration";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const CATEGORY_TABS: ProductCategoryKey[] = [
  "all",
  "wool",
  "trench",
  "raincoat",
  "cashmere",
];

const STATUS_VARIANT: Record<
  ProductStatus,
  "success" | "danger" | "warning" | "muted"
> = {
  in_stock: "success",
  low: "danger",
  expected: "warning",
  archived: "muted",
};

export function ProductsView() {
  const { locale, t } = useI18n();
  const { currency, warehouse } = useAppFilters();

  const [category, setCategory] = useState<ProductCategoryKey>("all");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<ProductsOverviewResponse>(() => ({
    kpis: {
      totalSku: 0,
      inStockUnits: 0,
      lowStockCount: 0,
      archivedCount: 0,
    },
    items: [],
    source: "backend",
  }));
  const [addOpen, setAddOpen] = useState(false);
  const [inspectItem, setInspectItem] = useState<ProductItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Add Product form state
  const [skuPrefix, setSkuPrefix] = useState("COAT-14");
  const [skuVariant, setSkuVariant] = useState("COAT-14-BLK");
  const [nameRu, setNameRu] = useState("");
  const [nameUz, setNameUz] = useState("");
  const [newCategory, setNewCategory] =
    useState<Exclude<ProductCategoryKey, "all">>("wool");
  const [wholesalePrice, setWholesalePrice] = useState("16500000");
  const [retailPrice, setRetailPrice] = useState("18200000");
  const [stockTashkent, setStockTashkent] = useState("40");
  const [stockSamarkand, setStockSamarkand] = useState("20");

  useEffect(() => {
    let active = true;
    productsApi
      .getList({ category, search, warehouse })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        // Handled by mock fallback
      });
    return () => {
      active = false;
    };
  }, [category, search, warehouse]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.items.filter((item) => {
      const catOk = category === "all" || item.category === category;
      const searchOk =
        !q ||
        item.skuPrefix.toLowerCase().includes(q) ||
        item.skuVariant.toLowerCase().includes(q) ||
        item.nameRu.toLowerCase().includes(q) ||
        item.nameUz.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [data.items, category, search]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameRu.trim()) return;
    setSaving(true);
    try {
      const created = await productsApi.create({
        skuPrefix: skuPrefix.trim() || "COAT-99",
        skuVariant: skuVariant.trim() || "COAT-99-BLK",
        nameRu: nameRu.trim(),
        nameUz: nameUz.trim() || nameRu.trim(),
        category: newCategory,
        wholesalePriceUZS: Number(wholesalePrice) || 12_000_000,
        retailPriceUZS: Number(retailPrice) || 14_000_000,
        stockTashkent: Number(stockTashkent) || 0,
        stockSamarkand: Number(stockSamarkand) || 0,
      });
      setData((prev) => ({
        ...prev,
        kpis: {
          ...prev.kpis,
          totalSku: prev.kpis.totalSku + 1,
          inStockUnits:
            prev.kpis.inStockUnits +
            created.stockTashkent +
            created.stockSamarkand,
        },
        items: [created, ...prev.items],
      }));
      setAddOpen(false);
      setNameRu("");
      setNameUz("");
      setToast(t.productsPage.modal.createdToast);
      window.setTimeout(() => setToast(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--border-active)] bg-[var(--bg-card)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--accent-green)]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Category Tabs + Add Product CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-1">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab;
            const label =
              tab === "all"
                ? `${t.productsPage.tabs.all} (${data.kpis.totalSku})`
                : t.productsPage.tabs[tab];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setCategory(tab)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="muted" className="hidden font-mono text-[10.5px] xl:inline-flex">
            {BASE_URLS.base_url_products}
          </Badge>
          <Button type="button" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.productsPage.addProduct}</span>
          </Button>
        </div>
      </div>

      {/* Filter + Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCategory("all")}
          >
            <Filter className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>{t.productsPage.filter}</span>
          </Button>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.productsPage.searchPlaceholder}
              className="h-8 pl-8"
            />
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.productsPage.kpis.totalSku}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.totalSku)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.productsPage.kpis.inStock}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.inStockUnits)}{" "}
              <span className="text-sm font-semibold text-[var(--text-muted)]">
                {t.productsPage.kpis.unitsSuffix}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.productsPage.kpis.lowStock}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-red)]">
              {formatNumber(data.kpis.lowStockCount)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.productsPage.kpis.archived}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatNumber(data.kpis.archivedCount)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Catalog Table */}
      <Card>
        <CardContent className="p-5">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead>{t.productsPage.table.sku}</TableHead>
                <TableHead>{t.productsPage.table.photo}</TableHead>
                <TableHead>{t.productsPage.table.name}</TableHead>
                <TableHead>{t.productsPage.table.category}</TableHead>
                <TableHead>{t.productsPage.table.wholesalePrice}</TableHead>
                <TableHead>{t.productsPage.table.retailPrice}</TableHead>
                <TableHead>{t.productsPage.table.tashkent}</TableHead>
                <TableHead>{t.productsPage.table.samarkand}</TableHead>
                <TableHead>{t.productsPage.table.status}</TableHead>
                <TableHead className="text-right">
                  {t.productsPage.table.actions}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {item.skuPrefix}
                  </TableCell>
                  <TableCell>
                    <CoatIllustration styleType={item.coatStyle} />
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`${ROUTES.PRODUCTS}/${item.id}`}
                      className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-gold)] hover:underline"
                    >
                      {getLocalizedText(locale, item.nameRu, item.nameUz)}
                    </Link>
                    <div className="font-mono text-[11px] text-[var(--text-muted)]">
                      {item.skuVariant}
                    </div>
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {t.productsPage.tabs[item.category]}
                  </TableCell>
                  <TableCell className="font-semibold text-[var(--text-primary)]">
                    {formatUZS(item.wholesalePriceUZS, currency)}
                  </TableCell>
                  <TableCell className="font-semibold text-[var(--text-primary)]">
                    {formatUZS(item.retailPriceUZS, currency)}
                  </TableCell>
                  <TableCell className="font-medium text-[var(--text-primary)]">
                    {item.stockTashkent}
                  </TableCell>
                  <TableCell className="font-medium text-[var(--text-primary)]">
                    {item.stockSamarkand}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[item.status]}>
                      {t.productsPage.statuses[item.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        asChild
                        title={item.skuVariant}
                      >
                        <Link href={`${ROUTES.PRODUCTS}/${item.id}`}>
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setInspectItem(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setInspectItem(item)}
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Product Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t.productsPage.modal.title}</DialogTitle>
            <DialogDescription>{t.productsPage.modal.subtitle}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateProduct} className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.productsPage.modal.skuPrefix}
                </label>
                <Input
                  value={skuPrefix}
                  onChange={(e) => setSkuPrefix(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.productsPage.modal.skuVariant}
                </label>
                <Input
                  value={skuVariant}
                  onChange={(e) => setSkuVariant(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.productsPage.modal.nameRu}
                </label>
                <Input
                  value={nameRu}
                  onChange={(e) => setNameRu(e.target.value)}
                  placeholder="Пальто оверсайз"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.productsPage.modal.nameUz}
                </label>
                <Input
                  value={nameUz}
                  onChange={(e) => setNameUz(e.target.value)}
                  placeholder="Oversize palto"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.productsPage.modal.category}
                </label>
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(
                      e.target.value as Exclude<ProductCategoryKey, "all">
                    )
                  }
                  className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                >
                  <option value="wool">{t.productsPage.tabs.wool}</option>
                  <option value="trench">{t.productsPage.tabs.trench}</option>
                  <option value="raincoat">{t.productsPage.tabs.raincoat}</option>
                  <option value="cashmere">{t.productsPage.tabs.cashmere}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.productsPage.modal.wholesalePrice}
                </label>
                <Input
                  type="number"
                  value={wholesalePrice}
                  onChange={(e) => setWholesalePrice(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.productsPage.modal.retailPrice}
                </label>
                <Input
                  type="number"
                  value={retailPrice}
                  onChange={(e) => setRetailPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.productsPage.modal.stockTashkent}
                </label>
                <Input
                  type="number"
                  value={stockTashkent}
                  onChange={(e) => setStockTashkent(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.productsPage.modal.stockSamarkand}
                </label>
                <Input
                  type="number"
                  value={stockSamarkand}
                  onChange={(e) => setStockSamarkand(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
              >
                {t.dashboard.detailModal.close}
              </Button>
              <Button type="submit" disabled={saving}>
                {t.productsPage.modal.save}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Inspect Product Dialog */}
      <Dialog
        open={Boolean(inspectItem)}
        onOpenChange={(open) => !open && setInspectItem(null)}
      >
        <DialogContent>
          {inspectItem && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {getLocalizedText(locale, inspectItem.nameRu, inspectItem.nameUz)}
                </DialogTitle>
                <DialogDescription className="font-mono">
                  {inspectItem.skuVariant}
                </DialogDescription>
              </DialogHeader>
              <div className="mt-3 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">
                    {t.productsPage.table.category}
                  </span>
                  <span className="font-medium">
                    {t.productsPage.tabs[inspectItem.category]}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">
                    {t.productsPage.table.wholesalePrice}
                  </span>
                  <span className="font-semibold text-[var(--accent-gold)]">
                    {formatUZS(inspectItem.wholesalePriceUZS, currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">
                    {t.productsPage.table.tashkent} / {t.productsPage.table.samarkand}
                  </span>
                  <span className="font-semibold">
                    {inspectItem.stockTashkent} / {inspectItem.stockSamarkand}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Origin</span>
                  <span>
                    {getLocalizedText(
                      locale,
                      inspectItem.originRu,
                      inspectItem.originUz
                    )}
                  </span>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInspectItem(null)}
                >
                  {t.dashboard.detailModal.close}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
