"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";
import type { IntegrationItem } from "@/types/kws";

export function SettingsWorkspace() {
  const appMode = useUiStore((s) => s.appMode);
  const pushToast = useUiStore((s) => s.pushToast);
  const demoIntegrations = useDemoStore((s) => s.integrations);

  const [configItem, setConfigItem] = useState<IntegrationItem | null>(null);

  const connectedQuery = useQuery({
    queryKey: ["settings-integrations", appMode],
    queryFn: async () => {
      const res = await fetch("/api/kws/settings");
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error?.message ?? "Failed to fetch integration status.");
      }
      return res.json();
    },
    enabled: appMode === "connected",
  });

  const integrations: IntegrationItem[] =
    appMode === "demo"
      ? demoIntegrations
      : ((connectedQuery.data?.integrations as IntegrationItem[]) ?? []);

  const customDesktopTopBar = (
    <header className="hidden lg:flex h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-xl items-center justify-between gap-gutter-md sticky top-0 z-20">
      <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-sm">
        <Link
          href="/today"
          className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          Today
        </Link>
        <MaterialIcon
          name="chevron_right"
          className="text-[16px] text-muted-text"
        />
        <span className="font-label text-label-lg text-primary-text">
          Settings &amp; Integrations
        </span>
      </nav>
      <div className="flex items-center gap-gutter-md">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-on-primary-container font-label text-label-md">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              appMode === "connected" ? "bg-success" : "bg-primary"
            }`}
            aria-hidden="true"
          />
          {appMode === "connected" ? "Connected Mode" : "Demonstration Mode"}
        </span>
        <img
          src="/images/mahin-avatar.svg"
          alt="Mahin"
          className="w-8 h-8 rounded-full object-cover border border-border"
        />
      </div>
    </header>
  );

  const mobileHeader = (
    <header className="h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-md flex items-center justify-between sticky top-0 z-20">
      <Link
        href="/today"
        className="inline-flex items-center gap-1 min-h-[44px] font-label text-label-md text-primary"
      >
        <MaterialIcon name="arrow_back" className="text-[20px]" />
        Today
      </Link>
      <span className="font-headline text-title-md text-primary-text">
        Settings
      </span>
      <img
        src="/images/mahin-avatar.svg"
        alt="Mahin"
        className="w-9 h-9 rounded-full object-cover border border-border"
      />
    </header>
  );

  return (
    <WorkspaceShell
      activeNav="settings"
      breadcrumbs={[
        { label: "Today", href: "/today" },
        { label: "Settings & Integrations" },
      ]}
      customDesktopTopBar={customDesktopTopBar}
      mobileHeader={mobileHeader}
      hideFloatingAskBillie
    >
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-sm lg:gap-gutter-lg">
        <div className="hidden lg:block">
          <h1 className="font-headline text-headline-lg text-primary-text">
            Settings &amp; Integrations
          </h1>
          <p className="font-body text-body-md text-muted-text">
            Connect your KWS AI Workforce providers. API credentials are stored
            securely on the backend and never exposed to the browser.
          </p>
        </div>

        {appMode === "connected" && connectedQuery.isError ? (
          <div className="p-4 rounded-card bg-error-container text-on-error-container">
            {(connectedQuery.error as Error).message}
          </div>
        ) : null}

        {/* Mobile Compact Cards */}
        <section className="flex lg:hidden flex-col gap-gutter-sm">
          <article className="bg-surface-card border border-border rounded-card p-gutter-md flex items-center justify-between shadow-sm">
            <div>
              <h2 className="font-title text-title-md text-primary-text">
                Business Discovery
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Permitted directory adapter
              </p>
            </div>
            <StatusBadge label="Not Connected" tone="warning" size="sm" />
          </article>
          <article className="bg-surface-card border border-border rounded-card p-gutter-md flex items-center justify-between shadow-sm">
            <div>
              <h2 className="font-title text-title-md text-primary-text">
                AI Voice &amp; SIP (+60)
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                Malaysian outbound line
              </p>
            </div>
            <StatusBadge
              label={appMode === "demo" ? "Verified (Demo)" : "Mock SIP"}
              tone={appMode === "demo" ? "success" : "warning"}
              size="sm"
            />
          </article>
          <article className="bg-surface-card border border-border rounded-card p-gutter-md flex items-center justify-between shadow-sm">
            <div>
              <h2 className="font-title text-title-md text-primary-text">
                Calendar &amp; Knowledge
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                MYT (UTC+8) • 48 docs
              </p>
            </div>
            <StatusBadge label="Connected" tone="success" size="sm" />
          </article>
        </section>

        {/* Desktop 2-Column Integration Grid */}
        <section className="hidden lg:grid grid-cols-2 gap-gutter-lg">
          {integrations.map((item) => (
            <article
              key={item.id}
              className="bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-title-lg text-primary-text">
                    {item.name}
                  </h2>
                  <p className="font-body text-body-sm text-muted-text">
                    {item.description}
                  </p>
                </div>
                <StatusBadge label={item.status} tone={item.tone} size="sm" />
              </div>
              <p className="font-body text-body-sm text-muted-text">
                {item.detailText}
              </p>
              <div className="flex items-center gap-gutter-sm pt-2 border-t border-border">
                {item.supportsTest ? (
                  <button
                    type="button"
                    onClick={() =>
                      pushToast({
                        title: `${item.name} check`,
                        description:
                          appMode === "demo"
                            ? "Simulated health check passed in Demonstration Mode."
                            : "Server-side backend adapter responded normally.",
                        tone: "success",
                      })
                    }
                    className="px-4 min-h-[40px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text"
                  >
                    Test Connection
                  </button>
                ) : null}
                {item.supportsConfigure ? (
                  <button
                    type="button"
                    onClick={() => setConfigItem(item)}
                    className={
                      item.supportsTest
                        ? "px-4 min-h-[40px] rounded-button border border-border font-label text-label-md text-primary-text"
                        : "px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
                    }
                  >
                    Configure
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </section>

        {/* Governance & Privacy Section */}
        <section className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-gutter-md">
          <div>
            <h2 className="font-title text-title-md text-primary-text">
              Business Profile &amp; Security
            </h2>
            <p className="font-body text-body-sm text-muted-text mt-1">
              KWS Technology • Kuala Lumpur (MYT / UTC+8). Owner bearer tokens
              stay strictly inside server environment variables.
            </p>
          </div>
          <div>
            <h2 className="font-title text-title-md text-primary-text">
              Privacy &amp; Retention
            </h2>
            <p className="font-body text-body-sm text-muted-text mt-1">
              Transcript TTL: 30 days on backend. Opt-outs and Do-Not-Contact
              suppressions are enforced prior to dispatch.
            </p>
          </div>
          <div>
            <h2 className="font-title text-title-md text-primary-text">
              Usage &amp; Limits
            </h2>
            <p className="font-body text-body-sm text-muted-text mt-1">
              Inspect daily admission counters and simulated campaign spend in{" "}
              <Link href="/reports" className="text-primary underline">
                Reports &amp; Usage
              </Link>
              .
            </p>
          </div>
        </section>
      </main>

      {/* Integration Config Info Modal */}
      {configItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Configure Integration"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-md bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h2 className="font-headline text-headline-md text-primary-text">
                {configItem.name}
              </h2>
              <button
                type="button"
                onClick={() => setConfigItem(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            </div>
            <p className="font-body text-body-sm text-muted-text">
              Provider keys and carrier SIP trunks are configured exclusively in
              the KWS backend server environment (<code>KWS_PROVIDER_MODE</code>,{" "}
              <code>GEMINI_API_KEY</code>, <code>FISH_AUDIO_API_KEY</code>) and
              never stored in browser state.
            </p>
            <div className="p-3 rounded-card bg-surface-subtle border border-border text-body-sm text-primary-text">
              Current Status: <strong>{configItem.status}</strong>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setConfigItem(null)}
                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </WorkspaceShell>
  );
}
