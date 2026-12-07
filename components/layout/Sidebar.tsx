"use client";

import React, { useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  TrendingUp,
  Package,
  Warehouse,
  ShoppingCart,
  Truck,
  Users,
  CircleDollarSign,
  BarChart3,
  Award,
  UserCheck,
  Settings,
  ChevronsUpDown,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { NAV_ITEMS, ROUTES, type NavKey } from "@/lib/routes";
import { useI18n } from "@/lib/i18n/context";
import { useAuth } from "@/lib/auth/context";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const NAV_ICONS: Record<NavKey, React.ComponentType<{ className?: string }>> = {
  home: Home,
  sales: TrendingUp,
  products: Package,
  warehouse: Warehouse,
  purchases: ShoppingCart,
  suppliers: Truck,
  clients: Users,
  finance: CircleDollarSign,
  reports: BarChart3,
  recommendations: Award,
  staff: UserCheck,
  settings: Settings,
};

const SIDEBAR_STORAGE_KEY = "fashion_stock_sidebar_collapsed";
const SIDEBAR_EVENT = "fashion_stock_sidebar_change";

function subscribeCollapsed(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(SIDEBAR_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SIDEBAR_EVENT, cb);
  };
}

function getCollapsedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getCollapsedServerSnapshot(): boolean {
  return false;
}

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function BrandHangerIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={cn("h-6 w-6 text-[var(--accent-gold)]", className)}
      aria-hidden="true"
    >
      <path
        d="M16 9.5C16 7.843 17.343 6.5 19 6.5C20.657 6.5 22 7.843 22 9.5C22 10.94 20.986 12.144 19.63 12.433L16 14.5M16 14.5L5.5 21.2C4.68 21.72 5.05 23 6.02 23H25.98C26.95 23 27.32 21.72 26.5 21.2L16 14.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const collapsed = useSyncExternalStore(
    subscribeCollapsed,
    getCollapsedSnapshot,
    getCollapsedServerSnapshot
  );

  const toggleCollapsed = useCallback(() => {
    try {
      const next = !getCollapsedSnapshot();
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // Ignore
    }
  }, []);

  const handleLogout = async () => {
    await logout();
    onCloseMobile();
    router.push(ROUTES.LANDING);
  };

  const renderAside = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <aside
        className={cn(
          "flex h-full flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] transition-all duration-200",
          isCompact ? "w-[74px]" : "w-[252px]"
        )}
      >
        {/* Brand header + Collapse toggle */}
        <div
          className={cn(
            "flex items-center pt-5 pb-4",
            isCompact ? "flex-col gap-2 px-2" : "justify-between px-4"
          )}
        >
          <Link
            href={ROUTES.HOME}
            onClick={onCloseMobile}
            className="flex items-center gap-3 rounded-xl px-1 py-0.5 focus:outline-none"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xs">
              <BrandHangerIcon />
            </div>
            {!isCompact && (
              <div className="leading-tight">
                <div className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                  {t.brand.name}
                </div>
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {t.brand.tagline}
                </div>
              </div>
            )}
          </Link>

          {isMobileDrawer ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onCloseMobile}
              aria-label={t.topbar.closeMenu}
            >
              <X className="h-4 w-4" />
            </Button>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={toggleCollapsed}
                  aria-label={isCompact ? t.sidebar.expand : t.sidebar.collapse}
                  className="h-8 w-8 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  {isCompact ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {isCompact ? t.sidebar.expand : t.sidebar.collapse}
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        {/* Navigation */}
        <nav
          className={cn(
            "flex-1 space-y-0.5 overflow-y-auto py-1",
            isCompact ? "px-2" : "px-3"
          )}
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.key];
            const isActive =
              item.path === ROUTES.HOME
                ? pathname === ROUTES.HOME
                : pathname.startsWith(item.path);

            const linkEl = (
              <Link
                key={item.key}
                href={item.path}
                onClick={onCloseMobile}
                className={cn(
                  "group flex items-center rounded-xl text-[13.5px] font-medium transition-all duration-150",
                  isCompact ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2",
                  isActive
                    ? "border border-[var(--border-active)] bg-[var(--bg-active-nav)] text-[var(--text-primary)] shadow-2xs"
                    : "border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon
                  className={cn(
                    "h-[17px] w-[17px] shrink-0 transition-colors",
                    isActive
                      ? "text-[var(--accent-gold)]"
                      : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"
                  )}
                />
                {!isCompact && <span className="truncate">{t.nav[item.key]}</span>}
              </Link>
            );

            if (isCompact) {
              return (
                <Tooltip key={item.key}>
                  <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                  <TooltipContent side="right">{t.nav[item.key]}</TooltipContent>
                </Tooltip>
              );
            }

            return linkEl;
          })}
        </nav>

        {/* Bottom User Card with shadcn DropdownMenu */}
        <div className="border-t border-[var(--border-subtle)] p-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "flex w-full cursor-pointer items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-left transition-colors hover:border-[var(--border-active)] focus:outline-none",
                  isCompact ? "justify-center p-2" : "justify-between px-3 py-2.5"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d9c398] to-[#9d7b41] text-xs font-semibold text-white">
                    АК
                    <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-card)] bg-[var(--accent-green)]" />
                  </div>
                  {!isCompact && (
                    <div className="leading-tight">
                      <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {user?.name || t.user.name}
                      </div>
                      <div className="text-[11.5px] text-[var(--text-muted)]">
                        {user?.phone || t.user.role}
                      </div>
                    </div>
                  )}
                </div>
                {!isCompact && (
                  <ChevronsUpDown className="h-4 w-4 text-[var(--text-muted)]" />
                )}
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent side="top" align="start" className="w-60">
              <div className="px-2 py-2">
                <Badge variant="warning" className="mb-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-amber)]" />
                  {t.user.demoBadge}
                </Badge>
                <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {t.user.switchRoleHint}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={ROUTES.LANDING} onClick={onCloseMobile}>
                  <span>{t.sidebar.backToSite}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-[var(--accent-red)] focus:text-[var(--accent-red)]"
              >
                <span>{t.sidebar.logout}</span>
                <LogOut className="h-3.5 w-3.5" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
    );
  };

  return (
    <>
      <div className="hidden lg:block lg:shrink-0">{renderAside(false)}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{renderAside(true)}</div>
        </div>
      )}
    </>
  );
}
