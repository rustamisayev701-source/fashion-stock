"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAuth } from "@/lib/auth/context";
import { ROUTES } from "@/lib/routes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface AdminLoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminLoginDialog({ open, onOpenChange }: AdminLoginDialogProps) {
  const router = useRouter();
  const { t } = useI18n();
  const { login } = useAuth();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDemoFill = () => {
    setPhone("+998 90 123 45 67");
    setPassword("admin2026");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(phone, password);
      onOpenChange(false);
      router.push(ROUTES.ADMIN);
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      if (code === "INVALID_PHONE") {
        setError(t.auth.errorInvalidPhone);
      } else if (code === "INVALID_PASSWORD") {
        setError(t.auth.errorInvalidPassword);
      } else {
        setError(t.auth.errorGeneric);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="default">
              <ShieldCheck className="h-3 w-3" />
              Fashion Stock
            </Badge>
          </div>
          <DialogTitle>{t.auth.modalTitle}</DialogTitle>
          <DialogDescription>{t.auth.modalSubtitle}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-phone"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              {t.auth.phoneLabel}
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                id="admin-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.auth.phonePlaceholder}
                className="pl-9"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              {t.auth.passwordLabel}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="pl-9 pr-9"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-[var(--accent-red)]/30 bg-[var(--accent-red-bg)] px-3 py-2 text-xs font-medium text-[var(--accent-red)]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-3 py-2 text-[11px] text-[var(--text-muted)]">
            <span className="leading-snug">{t.auth.demoHint}</span>
            <button
              type="button"
              onClick={handleDemoFill}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold text-[var(--accent-gold)] hover:underline"
            >
              <Sparkles className="h-3 w-3" />
              <span>{t.auth.demoFill}</span>
            </button>
          </div>

          <DialogFooter className="pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t.dashboard.detailModal.close}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? t.auth.submitting : t.auth.submit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
