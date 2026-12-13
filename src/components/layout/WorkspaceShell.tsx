"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useUiStore } from "@/stores/ui-store";
import { useDemoStore } from "@/stores/demo-store";
import { AskBillieDrawer } from "@/components/chat/AskBillieDrawer";
import { ActionReviewDrawer } from "@/components/layout/ActionReviewDrawer";
import { ToastHost } from "@/components/ui/ToastHost";
import { useAppMode } from "@/providers/AppProviders";

export type NavSection = "today" | "prospects" | "calls" | "ai-employee" | "settings";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface WorkspaceShellProps {
  activeNav: NavSection;
  breadcrumbs: BreadcrumbItem[];
  mobileHeader?: React.ReactNode;
  hideMobileBottomNav?: boolean;
  hideFloatingAskBillie?: boolean;
  hideDesktopTopBar?: boolean;
  customDesktopTopBar?: React.ReactNode;
  children: React.ReactNode;
}

const PRIMARY_NAV: {
  id: NavSection;
  label: string;
  href: string;
  icon: string;
}[] = [
  { id: "today", label: "Today", href: "/today", icon: "wb_sunny" },
  { id: "prospects", label: "Prospects", href: "/prospects", icon: "groups" },
  { id: "calls", label: "Calls", href: "/calls", icon: "call" },
  {
    id: "ai-employee",
    label: "AI Employee",
    href: "/ai-employee",
    icon: "smart_toy",
  },
];

export function WorkspaceShell({
  activeNav,
  breadcrumbs,
  mobileHeader,
  hideMobileBottomNav = false,
  hideFloatingAskBillie = false,
  hideDesktopTopBar = false,
  customDesktopTopBar,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const appMode = useAppMode();
  const openAskBillie = useUiStore((s) => s.openAskBillie);
  const openActionDrawer = useUiStore((s) => s.openActionDrawer);
  const actionItems = useDemoStore((s) => s.actionItems);

  const [helpOpen, setHelpOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleNotificationClick = () => {
    const first = appMode === "demo" ? actionItems[0] : undefined;
    if (first) {
      openActionDrawer(first);
    } else {
      router.push("/today/actions");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setProfileMenuOpen(false);
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Permanent Compact Left Sidebar (Desktop lg+) */}
      <aside className="hidden lg:flex w-[240px] min-h-screen h-screen shrink-0 bg-surface-card border-r border-border flex-col justify-between p-gutter-md sticky top-0">
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand Mark */}
          <Link
            href="/today"
            className="flex items-center gap-gutter-sm px-2 py-1.5 rounded-button focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="w-9 h-9 rounded-button bg-gradient-to-br from-primary to-deep-blue flex items-center justify-center text-on-primary shadow-sm">
              <MaterialIcon name="graphic_eq" className="text-[20px]" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-primary-text leading-tight">
                KWS Flow
              </span>
              <span className="font-body text-label-sm text-muted-text">
                AI Sales Workspace
              </span>
            </div>
          </Link>

          {/* Primary Navigation (4 Destinations Only) */}
          <nav aria-label="Primary navigation" className="flex flex-col gap-1">
            {PRIMARY_NAV.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "flex items-center gap-gutter-sm px-3 min-h-[44px] rounded-button bg-primary-soft text-primary font-label transition-colors duration-state-change"
                      : "flex items-center gap-gutter-sm px-3 min-h-[44px] rounded-button text-muted-text hover:bg-surface-subtle hover:text-primary-text font-label transition-colors duration-state-change"
                  }
                >
                  <MaterialIcon
                    name={item.icon}
                    filled={isActive}
                    className="text-[20px]"
                  />
                  <span className="font-label text-label-lg">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Secondary Navigation */}
        <div className="flex flex-col gap-1 pt-gutter-md border-t border-border">
          <Link
            href="/settings"
            aria-current={activeNav === "settings" ? "page" : undefined}
            className={
              activeNav === "settings"
                ? "flex items-center gap-gutter-sm px-3 min-h-[44px] rounded-button bg-primary-soft text-primary font-body transition-colors duration-state-change"
                : "flex items-center gap-gutter-sm px-3 min-h-[44px] rounded-button text-muted-text hover:bg-surface-subtle hover:text-primary-text font-body transition-colors duration-state-change"
            }
          >
            <MaterialIcon
              name="settings"
              filled={activeNav === "settings"}
              className="text-[20px]"
            />
            <span className="font-body text-body-md">
              Settings &amp; Integrations
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="flex items-center gap-gutter-sm px-3 min-h-[44px] rounded-button text-muted-text hover:bg-surface-subtle hover:text-primary-text font-body transition-colors duration-state-change text-left"
          >
            <MaterialIcon name="help_outline" className="text-[20px]" />
            <span className="font-body text-body-md">Help &amp; Support</span>
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Desktop Top Bar */}
        {!hideDesktopTopBar &&
          (customDesktopTopBar ?? (
            <header className="hidden lg:flex h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-xl items-center justify-between gap-gutter-md sticky top-0 z-20">
              <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-sm">
                {breadcrumbs.map((bc, idx) => (
                  <React.Fragment key={`${bc.label}-${idx}`}>
                    {idx > 0 ? (
                      <MaterialIcon
                        name="chevron_right"
                        className="text-[16px] text-muted-text"
                      />
                    ) : null}
                    {bc.href ? (
                      <Link
                        href={bc.href}
                        className="font-body text-body-sm text-muted-text hover:text-primary"
                      >
                        {bc.label}
                      </Link>
                    ) : (
                      <span
                        className={
                          idx === breadcrumbs.length - 1
                            ? "font-label text-label-lg text-primary-text"
                            : "font-body text-body-sm text-muted-text"
                        }
                      >
                        {bc.label}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </nav>

              <div className="flex items-center gap-gutter-md relative">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-on-primary-container font-label text-label-md">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      appMode === "connected" ? "bg-success" : "bg-primary"
                    }`}
                    aria-hidden="true"
                  />
                  {appMode === "connected"
                    ? "Connected Mode"
                    : "Demonstration Mode"}
                </span>

                <button
                  type="button"
                  onClick={() => appMode === "connected" ? router.push("/ai-employee") : openAskBillie()}
                  className="inline-flex items-center gap-gutter-sm px-3.5 min-h-[40px] rounded-button bg-surface-card border border-border text-muted-text hover:border-primary hover:text-primary-text transition-colors duration-state-change"
                >
                  <MaterialIcon
                    name="auto_awesome"
                    className="text-[18px] text-primary"
                  />
                  <span className="font-body text-body-sm">Ask Billie...</span>
                </button>

                <button
                  type="button"
                  onClick={handleNotificationClick}
                  aria-label={appMode === "demo" ? `Notifications (${actionItems.length} unread)` : "Notifications"}
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded-button bg-surface-card border border-border text-muted-text hover:text-primary-text hover:bg-surface-subtle transition-colors duration-state-change"
                >
                  <MaterialIcon name="notifications" className="text-[20px]" />
                  {appMode === "demo" && actionItems.length > 0 ? (
                    <span
                      className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary font-label text-label-sm tabular-nums"
                      aria-hidden="true"
                    >
                      {actionItems.length}
                    </span>
                  ) : null}
                </button>

                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-expanded={profileMenuOpen}
                  className="flex items-center gap-gutter-sm pl-1 pr-2 py-1 rounded-full hover:bg-surface-card transition-colors duration-state-change"
                >
                  <img
                    src="/images/mahin-avatar.svg"
                    alt="Mahin"
                    className="w-8 h-8 rounded-full object-cover border border-border"
                  />
                  <span className="font-label text-label-md text-primary-text">
                    Mahin
                  </span>
                </button>

                {profileMenuOpen ? (
                  <div className="absolute right-0 top-12 w-56 bg-surface-card border border-border rounded-card shadow-lg p-2 z-30 flex flex-col gap-1">
                    <Link
                      href="/today/actions"
                      onClick={() => setProfileMenuOpen(false)}
                      className="px-3 py-2 rounded-button text-body-sm text-primary-text hover:bg-surface-subtle flex items-center gap-2"
                    >
                      <MaterialIcon name="checklist" className="text-[18px]" />
                      Action Center
                    </Link>
                    <Link
                      href="/reports"
                      onClick={() => setProfileMenuOpen(false)}
                      className="px-3 py-2 rounded-button text-body-sm text-primary-text hover:bg-surface-subtle flex items-center gap-2"
                    >
                      <MaterialIcon name="analytics" className="text-[18px]" />
                      Reports &amp; Usage
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="px-3 py-2 rounded-button text-body-sm text-primary-text hover:bg-surface-subtle flex items-center gap-2"
                    >
                      <MaterialIcon name="settings" className="text-[18px]" />
                      Settings &amp; Integrations
                    </Link>
                    {appMode === "connected" ? (
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="px-3 py-2 rounded-button text-body-sm text-error hover:bg-error-container/50 flex items-center gap-2 text-left"
                      >
                        <MaterialIcon name="logout" className="text-[18px]" />
                        Sign out
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </header>
          ))}

        {/* Mobile Top Header (< lg) */}
        {mobileHeader ? (
          <div className="lg:hidden">{mobileHeader}</div>
        ) : (
          <header className="lg:hidden h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-md flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-8 h-8 rounded-button bg-gradient-to-br from-primary to-deep-blue flex items-center justify-center text-on-primary">
                <MaterialIcon name="graphic_eq" className="text-[18px]" />
              </div>
              <span className="font-headline text-title-md text-primary-text">
                KWS Flow
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="px-2 py-0.5 rounded-full bg-primary-soft text-on-primary-container font-label text-label-sm">
                {appMode === "connected" ? "Connected" : "Demo"}
              </span>
              <button
                type="button"
                onClick={handleNotificationClick}
                aria-label="Notifications"
                className="relative w-10 h-10 rounded-button bg-surface-card border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="notifications" className="text-[20px]" />
                {appMode === "demo" && actionItems.length > 0 ? (
                  <span
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-on-primary text-label-sm flex items-center justify-center tabular-nums"
                    aria-hidden="true"
                  >
                    {actionItems.length}
                  </span>
                ) : null}
              </button>
              <Link href="/settings" aria-label="Settings and profile">
                <img
                  src="/images/mahin-avatar.svg"
                  alt="Mahin"
                  className="w-9 h-9 rounded-full object-cover border border-border"
                />
              </Link>
            </div>
          </header>
        )}

        {/* Main Screen Body */}
        <div
          className={`flex-1 flex flex-col ${
            hideMobileBottomNav ? "" : "pb-24 lg:pb-0"
          }`}
        >
          {children}
        </div>
      </div>

      {/* Floating Ask Billie Mobile Pill */}
      {!hideFloatingAskBillie && !pathname.startsWith("/ai-employee") ? (
        <Link
          href="/ai-employee"
          aria-label="Open Ask Billie chat"
          className="lg:hidden fixed bottom-24 right-4 z-30 inline-flex items-center gap-1.5 px-4 h-12 rounded-full bg-gradient-to-r from-primary to-deep-blue text-on-primary shadow-lg"
        >
          <MaterialIcon name="auto_awesome" className="text-[20px]" />
          <span className="font-label text-label-md">Ask Billie</span>
        </Link>
      ) : null}

      {/* Fixed Mobile Bottom Navigation (< lg) */}
      {!hideMobileBottomNav ? (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 h-[72px] bg-surface-card/95 backdrop-blur-md border-t border-border px-2 flex items-center justify-around z-30"
        >
          {PRIMARY_NAV.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "flex flex-col items-center justify-center min-w-[64px] min-h-[48px] text-primary"
                    : "flex flex-col items-center justify-center min-w-[64px] min-h-[48px] text-muted-text"
                }
              >
                <MaterialIcon
                  name={item.icon}
                  filled={isActive}
                  className="text-[22px]"
                />
                <span className="font-label text-label-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      ) : null}

      {/* Help & Support Modal */}
      {helpOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Help and Support"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-md bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-border">
              <h2 className="font-headline text-headline-md text-primary-text">
                KWS Flow Help &amp; Guardrails
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close help"
                className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>
            <div className="flex flex-col gap-2 text-body-sm text-muted-text">
              <p>
                <strong className="text-primary-text">Operating Mode:</strong>{" "}
                {appMode === "connected"
                  ? "Connected to KWS AI Workforce backend via trusted server proxy."
                  : "Demonstration Mode using clearly labeled Malaysian SME synthetic data."}
              </p>
              <p>
                <strong className="text-primary-text">Approval Gate:</strong>{" "}
                Billie never places calls, imports prospects, or saves knowledge
                without your explicit approval.
              </p>
              <p>
                <strong className="text-primary-text">Support:</strong>{" "}
                Inspect <Link href="/reports" onClick={() => setHelpOpen(false)} className="text-primary underline">Reports &amp; Usage</Link> or <Link href="/settings" onClick={() => setHelpOpen(false)} className="text-primary underline">Settings &amp; Integrations</Link>.
              </p>
            </div>
            <div className="flex justify-end pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <AskBillieDrawer />
      <ActionReviewDrawer />
      <ToastHost />
    </div>
  );
}
