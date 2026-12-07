"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/auth/context";
import { useI18n } from "@/lib/i18n/context";
import { ROUTES } from "@/lib/routes";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AdminLoginDialog } from "./AdminLoginDialog";

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { t } = useI18n();
  const [loginOpen, setLoginOpen] = useState(true);

  return (
    <>
      {/* Always keep route segment mounted so Next.js 16 instant-navigation validation sees the rendered segment */}
      <div
        className={isAuthenticated ? "contents" : "hidden"}
        aria-hidden={!isAuthenticated}
      >
        {children}
      </div>

      {!isAuthenticated && (
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-app)] p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-active-nav)] text-[var(--accent-gold)]">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <CardTitle>{t.auth.guardTitle}</CardTitle>
              <CardDescription className="pt-1 leading-relaxed">
                {t.auth.guardSubtitle}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2.5">
              <Button type="button" onClick={() => setLoginOpen(true)}>
                <Lock className="h-3.5 w-3.5" />
                <span>{t.auth.submit}</span>
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href={ROUTES.LANDING}>
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{t.auth.backToLanding}</span>
                </Link>
              </Button>
            </CardContent>
          </Card>

          <AdminLoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
        </div>
      )}
    </>
  );
}
