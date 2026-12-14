"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Calendar,
  CheckCircle2,
  Minus,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAppFilters } from "@/components/providers/AppProviders";
import { financeApi } from "@/lib/api/modules";
import { BASE_URLS } from "@/lib/api/config";
import type {
  FinanceOperationType,
  FinanceOverviewResponse,
  FinanceTxStatus,
} from "@/lib/api/types_extra";
import { buildMockFinanceOverview } from "@/lib/mock/modules_extra";
import { formatUZS, getLocalizedText } from "@/lib/mock/dashboard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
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

const TX_BADGE: Record<FinanceTxStatus, "success" | "warning"> = {
  conducted: "success",
  processing: "warning",
};

export function FinanceView() {
  const { locale, t } = useI18n();
  const { currency } = useAppFilters();

  const [data, setData] = useState<FinanceOverviewResponse>(() => ({
    kpis: {
      availableFundsUZS: 0,
      monthlyIncomeUZS: 0,
      monthlyExpensesUZS: 0,
      netProfitUZS: 0,
    },
    accounts: [],
    items: [],
    source: "backend",
  }));
  const [opModal, setOpModal] = useState<FinanceOperationType | null>(null);
  const [category, setCategory] = useState("");
  const [account, setAccount] = useState("Касса Ташкент");
  const [amount, setAmount] = useState("5000000");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    financeApi
      .getSummary()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmitOp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opModal) return;
    setSubmitting(true);
    try {
      const created = await financeApi.createOperation({
        type: opModal,
        categoryRu:
          category.trim() ||
          (opModal === "income"
            ? "Поступление от клиента"
            : opModal === "expense"
              ? "Операционный расход"
              : "Перевод между счетами"),
        accountRu: account.trim() || "Касса Ташкент",
        amountUZS: Number(amount) || 1_000_000,
      });
      setData((prev) => ({
        ...prev,
        kpis: {
          ...prev.kpis,
          availableFundsUZS: prev.kpis.availableFundsUZS + created.amountUZS,
          monthlyIncomeUZS:
            created.amountUZS > 0
              ? prev.kpis.monthlyIncomeUZS + created.amountUZS
              : prev.kpis.monthlyIncomeUZS,
          monthlyExpensesUZS:
            created.amountUZS < 0
              ? prev.kpis.monthlyExpensesUZS + Math.abs(created.amountUZS)
              : prev.kpis.monthlyExpensesUZS,
        },
        items: [created, ...prev.items],
      }));
      setOpModal(null);
      setCategory("");
      setToast(t.financePage.modal.createdToast);
      window.setTimeout(() => setToast(null), 3000);
    } finally {
      setSubmitting(false);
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

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant="muted" className="font-mono text-[10.5px]">
          {BASE_URLS.base_url_finance}
        </Badge>
        <span className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <RefreshCw className="h-3.5 w-3.5" />
          {t.periods.updatedLabel}
        </span>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.financePage.kpis.available}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {formatUZS(data.kpis.availableFundsUZS, currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.financePage.kpis.incomeMonth}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-green)]">
              +{formatUZS(data.kpis.monthlyIncomeUZS, currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.financePage.kpis.expensesMonth}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-red)]">
              -{formatUZS(data.kpis.monthlyExpensesUZS, currency)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              {t.financePage.kpis.netProfit}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--accent-green)]">
              +{formatUZS(data.kpis.netProfitUZS, currency)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="muted" className="px-3 py-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span>{t.periods.custom}</span>
          </Badge>
          <Badge variant="muted" className="px-3 py-1.5">
            {t.financePage.accountLabel}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOpModal("income")}
          >
            <Plus className="h-3.5 w-3.5 text-[var(--accent-green)]" />
            <span>{t.financePage.addIncome}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOpModal("expense")}
          >
            <Minus className="h-3.5 w-3.5 text-[var(--accent-red)]" />
            <span>{t.financePage.addExpense}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOpModal("transfer")}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>{t.financePage.addTransfer}</span>
          </Button>
        </div>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-5">
          <Table className="min-w-[720px]">
            <TableHeader>
              <TableRow>
                <TableHead>{t.financePage.table.dateTime}</TableHead>
                <TableHead>{t.financePage.table.category}</TableHead>
                <TableHead>{t.financePage.table.account}</TableHead>
                <TableHead>{t.financePage.table.amount}</TableHead>
                <TableHead className="text-right">
                  {t.financePage.table.status}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-mono text-xs text-[var(--text-secondary)]">
                    {tx.dateTime}
                  </TableCell>
                  <TableCell className="font-semibold text-[var(--text-primary)]">
                    {getLocalizedText(locale, tx.categoryRu, tx.categoryUz)}
                  </TableCell>
                  <TableCell className="text-[var(--text-secondary)]">
                    {getLocalizedText(locale, tx.accountRu, tx.accountUz)}
                  </TableCell>
                  <TableCell
                    className={`font-semibold ${
                      tx.amountUZS >= 0
                        ? "text-[var(--accent-green)]"
                        : "text-[var(--accent-red)]"
                    }`}
                  >
                    {tx.amountUZS >= 0 ? "+" : "-"}
                    {formatUZS(Math.abs(tx.amountUZS), currency)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={TX_BADGE[tx.status]}>
                      {t.financePage.statuses[tx.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Operation Modal */}
      <Dialog
        open={Boolean(opModal)}
        onOpenChange={(open) => !open && setOpModal(null)}
      >
        <DialogContent className="max-w-md">
          {opModal && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {opModal === "income"
                    ? t.financePage.modal.titleIncome
                    : opModal === "expense"
                      ? t.financePage.modal.titleExpense
                      : t.financePage.modal.titleTransfer}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmitOp} className="mt-3 space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                    {t.financePage.modal.category}
                  </label>
                  <Input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Логистика / Оплата заказа"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                      {t.financePage.modal.account}
                    </label>
                    <Input
                      value={account}
                      onChange={(e) => setAccount(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                      {t.financePage.modal.amount}
                    </label>
                    <Input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpModal(null)}
                  >
                    {t.dashboard.detailModal.close}
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {t.financePage.modal.submit}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
