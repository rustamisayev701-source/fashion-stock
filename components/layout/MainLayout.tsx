"use client";

import React, { Suspense, useState } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Suspense fallback={<div className="hidden w-[252px] shrink-0 lg:block" />}>
        <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      </Suspense>

      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<div className="h-[62px] border-b border-[var(--border-subtle)] bg-[var(--bg-card)]" />}>
          <TopBar onOpenMobileMenu={() => setMobileOpen(true)} />
        </Suspense>
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-7">
          <div className="mx-auto max-w-[1440px]">
            <Suspense fallback={null}>{children}</Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
