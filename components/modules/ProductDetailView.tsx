"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  Pencil,
  Printer,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import { productsApi } from "@/lib/api/products";
import type { ProductDetailResponse } from "@/lib/api/types_extra";
import { buildMockProductDetail } from "@/lib/mock/modules_extra";
import { formatUZS, getLocalizedText } from "@/lib/mock/dashboard";
import { ROUTES } from "@/lib/routes";
import { CoatIllustration } from "@/components/dashboard/CoatIllustration";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function ProductDetailView({ productId }: { productId: string }) {
  const { locale, t } = useI18n();
  const { currency } = useAppFilters();

  const [detail, setDetail] = useState<ProductDetailResponse>(() =>
    buildMockProductDetail(productId)
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    productsApi
      .getById(productId)
      .then((res) => {
        if (active) setDetail(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [productId]);

  const notifyAction = () => {
    setToast(t.productDetailPage.actionToast);
    window.setTimeout(() => setToast(null), 2600);
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--border-active)] bg-[var(--bg-card)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--accent-green)]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Back link */}
      <div>
        <Link
          href={ROUTES.PRODUCTS}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.productDetailPage.backToCatalog}</span>
        </Link>
      </div>

      {/* Product Header Card */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-4">
            <Badge variant="success">
              {t.productsPage.statuses[detail.status]}
            </Badge>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">SKU</div>
              <div className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                {detail.skuVariant}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {t.productDetailPage.categoryLabel}
              </div>
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                {getLocalizedText(locale, detail.categoryRu, detail.categoryUz)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={notifyAction}>
              <Pencil className="h-3.5 w-3.5" />
              <span>{t.productDetailPage.edit}</span>
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={notifyAction}>
              <Printer className="h-3.5 w-3.5" />
              <span>{t.productDetailPage.printLabel}</span>
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={notifyAction}>
              <Archive className="h-3.5 w-3.5" />
              <span>{t.productDetailPage.archive}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 3-column Main Content */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Coat Image + Main Info */}
        <Card className="lg:col-span-4">
          <CardContent className="space-y-4 p-5">
            <div className="flex h-52 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-6">
              <div className="scale-[3.2]">
                <CoatIllustration styleType={detail.coatStyle} />
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
                {t.productDetailPage.mainInfo}
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">
                    {t.productDetailPage.modelName}
                  </span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {getLocalizedText(locale, detail.nameRu, detail.nameUz)} (
                    {detail.skuVariant})
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">
                    {t.productDetailPage.brand}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {detail.brand}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">
                    {t.productDetailPage.fabric}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {getLocalizedText(locale, detail.fabricRu, detail.fabricUz)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">
                    {t.productDetailPage.season}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {getLocalizedText(locale, detail.seasonRu, detail.seasonUz)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">
                    {t.productDetailPage.country}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {getLocalizedText(locale, detail.countryRu, detail.countryUz)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Middle: Prices & Warehouses */}
        <div className="space-y-4 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.productDetailPage.pricesTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">
                  {t.productDetailPage.wholesalePrice}
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {formatUZS(detail.wholesalePriceUZS, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">
                  {t.productDetailPage.retailPrice}
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {formatUZS(detail.retailPriceUZS, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">
                  {t.productDetailPage.costPrice}
                </span>
                <span className="font-semibold text-[var(--accent-gold)]">
                  {formatUZS(detail.costPriceUZS, currency)} /{" "}
                  {t.productDetailPage.perUnit}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.productDetailPage.stocksTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">
                  {t.productDetailPage.tashkent}
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {detail.stockTashkent} {t.productsPage.kpis.unitsSuffix}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">
                  {t.productDetailPage.samarkand}
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {detail.stockSamarkand} {t.productsPage.kpis.unitsSuffix}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">
                  {t.productDetailPage.reserve}
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {detail.stockReserve} {t.productsPage.kpis.unitsSuffix}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Sizes & Barcodes + Movements Log */}
        <div className="space-y-4 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.productDetailPage.sizesTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.productDetailPage.colSize}</TableHead>
                    <TableHead>{t.productDetailPage.colQty}</TableHead>
                    <TableHead className="text-right">
                      {t.productDetailPage.colBarcode}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.sizes.map((s) => (
                    <TableRow key={s.size}>
                      <TableCell className="font-semibold text-[var(--text-primary)]">
                        {s.size}
                      </TableCell>
                      <TableCell className="text-[var(--text-primary)]">
                        {s.stockQty} {t.productsPage.kpis.unitsSuffix}
                      </TableCell>
                      <TableCell className="text-right font-mono text-[11px] text-[var(--text-secondary)]">
                        {s.barcode}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.productDetailPage.movementsTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {detail.movements.map((mv) => (
                <div
                  key={mv.id}
                  className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 last:border-0 last:pb-0"
                >
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {getLocalizedText(locale, mv.titleRu, mv.titleUz)}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {getLocalizedText(locale, mv.timeRu, mv.timeUz)}
                    </div>
                  </div>
                  <span
                    className={`font-semibold ${
                      mv.delta >= 0
                        ? "text-[var(--accent-green)]"
                        : "text-[var(--accent-red)]"
                    }`}
                  >
                    {mv.delta >= 0 ? `+${mv.delta}` : mv.delta}{" "}
                    {t.productsPage.kpis.unitsSuffix}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
