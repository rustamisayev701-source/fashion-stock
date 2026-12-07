"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Clock,
  Globe,
  Layers,
  MapPin,
  Moon,
  Phone,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useTheme } from "@/lib/theme/context";
import { useAuth } from "@/lib/auth/context";
import { ROUTES } from "@/lib/routes";
import { POPULAR_MODELS, formatUZS, getLocalizedText } from "@/lib/mock/dashboard";
import { CoatIllustration } from "@/components/dashboard/CoatIllustration";
import { BrandHangerIcon } from "@/components/layout/Sidebar";
import { AdminLoginDialog } from "@/components/auth/AdminLoginDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function LandingPageView() {
  const router = useRouter();
  const { locale, setLocale, t } = useI18n();
  const { theme, setTheme } = useTheme();
  const { isAuthenticated } = useAuth();
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);

  const handleSmoothScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.pushState(null, "", `#${targetId}`);
    }
  };

  return (
    <div className="min-h-screen scroll-smooth bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href={ROUTES.LANDING} className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] shadow-2xs">
              <BrandHangerIcon />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                {t.brand.name}
              </div>
              <div className="text-[11px] font-medium text-[var(--text-muted)]">
                {t.brand.tagline}
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[var(--text-secondary)] md:flex">
            <a
              href="#about"
              onClick={(e) => handleSmoothScroll(e, "about")}
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              {t.landing.navAbout}
            </a>
            <a
              href="#collections"
              onClick={(e) => handleSmoothScroll(e, "collections")}
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              {t.landing.navCollections}
            </a>
            <a
              href="#wholesale"
              onClick={(e) => handleSmoothScroll(e, "wholesale")}
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              {t.landing.navWholesale}
            </a>
            <a
              href="#contacts"
              onClick={(e) => handleSmoothScroll(e, "contacts")}
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              {t.landing.navContacts}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {/* RU / UZ */}
            <div className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
              {(["ru", "uz"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11.5px] font-semibold uppercase transition-all ${
                    locale === lang
                      ? "bg-[var(--accent-gold)] text-white shadow-2xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* Light / Dark */}
            <div className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-label={t.topbar.lightTheme}
                className={`cursor-pointer rounded-lg p-1.5 transition-all ${
                  theme === "light"
                    ? "bg-[var(--bg-card)] text-[var(--accent-gold)] shadow-2xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-label={t.topbar.darkTheme}
                className={`cursor-pointer rounded-lg p-1.5 transition-all ${
                  theme === "dark"
                    ? "bg-[var(--bg-card)] text-[var(--accent-gold)] shadow-2xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Top-right Admin button */}
            {isAuthenticated ? (
              <Button size="sm" asChild>
                <Link href={ROUTES.ADMIN}>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{t.auth.adminButton}</span>
                </Link>
              </Button>
            ) : (
              <Button size="sm" onClick={() => setAdminLoginOpen(true)}>
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{t.auth.adminButton}</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-[1280px] px-4 pt-12 pb-14 sm:px-6 lg:pt-18 lg:pb-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="default" className="px-3 py-1 text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              {t.landing.heroBadge}
            </Badge>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
              {t.landing.heroTitle}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
              {t.landing.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" asChild>
                <a
                  href="#collections"
                  onClick={(e) => handleSmoothScroll(e, "collections")}
                >
                  <span>{t.landing.heroPrimaryCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a
                  href="#wholesale"
                  onClick={(e) => handleSmoothScroll(e, "wholesale")}
                >
                  {t.landing.heroSecondaryCta}
                </a>
              </Button>
            </div>
          </div>

          {/* Right visual showcase card */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>{t.landing.collectionsTitle}</CardTitle>
              <CardDescription>{t.brand.tagline}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {POPULAR_MODELS.map((model) => (
                <div
                  key={model.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-2.5"
                >
                  <div className="flex items-center gap-3">
                    <CoatIllustration styleType={model.coatStyle} />
                    <div>
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        {getLocalizedText(locale, model.nameRu, model.nameUz)}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {model.sku}
                      </div>
                    </div>
                  </div>
                  <Badge variant="muted">
                    {model.units} {t.dashboard.popularModels.unitsShort}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Company Stats */}
        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              value: t.landing.stats.modelsValue,
              label: t.landing.stats.modelsLabel,
            },
            {
              value: t.landing.stats.partnersValue,
              label: t.landing.stats.partnersLabel,
            },
            {
              value: t.landing.stats.countriesValue,
              label: t.landing.stats.countriesLabel,
            },
            {
              value: t.landing.stats.deliveryValue,
              label: t.landing.stats.deliveryLabel,
            },
          ].map((stat, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="text-2xl font-bold text-[var(--accent-gold)] sm:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs text-[var(--text-secondary)]">
                  {stat.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* About Company */}
      <section
        id="about"
        className="scroll-mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar)] py-14"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {t.landing.aboutTitle}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {t.landing.aboutSubtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {t.landing.aboutCards.map((card, idx) => {
              const Icons = [Globe, Layers, Building2];
              const Icon = Icons[idx % Icons.length];
              return (
                <Card key={idx}>
                  <CardHeader>
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-active-nav)] text-[var(--accent-gold)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <CardTitle>{card.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {card.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section
        id="collections"
        className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-14 sm:px-6"
      >
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t.landing.collectionsTitle}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {t.landing.collectionsSubtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_MODELS.map((model) => (
            <Card key={model.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="mb-3 flex items-center justify-between">
                  <CoatIllustration styleType={model.coatStyle} />
                  <Badge variant="success">
                    {model.units} {t.dashboard.popularModels.unitsShort}
                  </Badge>
                </div>
                <CardTitle>
                  {getLocalizedText(locale, model.nameRu, model.nameUz)}
                </CardTitle>
                <CardDescription className="font-mono">{model.sku}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-xs font-semibold text-[var(--accent-gold)]">
                  {formatUZS(Math.round(model.amount / model.units), "UZS")} /{" "}
                  {t.dashboard.popularModels.unitsShort}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Wholesale Tiers */}
      <section
        id="wholesale"
        className="scroll-mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar)] py-14"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {t.landing.wholesaleTitle}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {t.landing.wholesaleSubtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {t.landing.wholesaleTiers.map((tier, idx) => (
              <Card key={idx}>
                <CardHeader>
                  <Badge variant="default" className="w-fit">
                    {tier.range}
                  </Badge>
                  <CardTitle className="pt-2">{tier.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {tier.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contacts */}
      <section
        id="contacts"
        className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-14 sm:px-6"
      >
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t.landing.contactsTitle}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {t.landing.contactsSubtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="flex items-start gap-3 p-5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
              <div>
                <div className="text-xs font-medium text-[var(--text-muted)]">
                  {t.landing.addressLabel}
                </div>
                <div className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {t.landing.addressValue}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-start gap-3 p-5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
              <div>
                <div className="text-xs font-medium text-[var(--text-muted)]">
                  {t.landing.hoursLabel}
                </div>
                <div className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {t.landing.hoursValue}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-start gap-3 p-5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
              <div>
                <div className="text-xs font-medium text-[var(--text-muted)]">
                  {t.landing.phoneLabel}
                </div>
                <div className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {t.landing.phoneValue}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] py-6">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 text-xs text-[var(--text-muted)] sm:px-6">
          <span>© 2026 {t.landing.footerRights}</span>
          <button
            type="button"
            onClick={() =>
              isAuthenticated
                ? router.push(ROUTES.ADMIN)
                : setAdminLoginOpen(true)
            }
            className="cursor-pointer font-medium text-[var(--accent-gold)] hover:underline"
          >
            {t.auth.adminButton}
          </button>
        </div>
      </footer>

      <AdminLoginDialog open={adminLoginOpen} onOpenChange={setAdminLoginOpen} />
    </div>
  );
}