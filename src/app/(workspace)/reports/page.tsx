"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";

const WeeklyPerformanceChart = dynamic(
  () => import("@/components/analytics/WeeklyPerformanceChart"),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 rounded-card bg-surface-subtle border border-border animate-pulse" />
    ),
  },
);

export default function ReportsPage() {
  const appMode = useUiStore((s) => s.appMode);
  const campaigns = useDemoStore((s) => s.campaigns);
  const callAttempts = useDemoStore((s) => s.callAttempts);

  const totalSpent = campaigns.reduce((acc, c) => acc + c.spentMyr, 0);
  const totalInterested = campaigns.reduce((acc, c) => acc + c.interestedCount, 0);
  const totalDemos = campaigns.reduce((acc, c) => acc + c.demosConfirmed, 0);

  return (
    <WorkspaceShell
      activeNav="today"
      breadcrumbs={[
        { label: "KWS Flow", href: "/today" },
        { label: "Reports & Usage" },
      ]}
    >
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-lg">
        <section className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary-text">
                Reports &amp; Usage
              </h1>
              <StatusBadge
                label={appMode === "demo" ? "Simulated Demo Data" : "Live Backend"}
                tone="primary"
                size="sm"
              />
            </div>
            <p className="font-body text-body-md text-muted-text">
              Workspace activity summary and simulated spend counters. Never used as
              external billing or conversion guarantees.
            </p>
          </div>
          <Link
            href="/calls"
            className="px-4 min-h-[40px] rounded-button bg-surface-card border border-border font-label text-label-md text-primary-text inline-flex items-center"
          >
            View Campaigns
          </Link>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <article className="bg-surface-card border border-border rounded-card p-gutter-md shadow-sm">
            <span className="font-body text-body-sm text-muted-text">
              Total Simulated Calls
            </span>
            <p className="font-headline text-headline-lg text-primary-text tabular-nums mt-1">
              {appMode === "demo" ? 142 : callAttempts.length}
            </p>
          </article>
          <article className="bg-surface-card border border-border rounded-card p-gutter-md shadow-sm">
            <span className="font-body text-body-sm text-muted-text">
              Interested Prospects
            </span>
            <p className="font-headline text-headline-lg text-primary-text tabular-nums mt-1">
              {totalInterested}
            </p>
          </article>
          <article className="bg-surface-card border border-border rounded-card p-gutter-md shadow-sm">
            <span className="font-body text-body-sm text-muted-text">
              Confirmed Demos
            </span>
            <p className="font-headline text-headline-lg text-on-success-container tabular-nums mt-1">
              {totalDemos}
            </p>
          </article>
          <article className="bg-surface-card border border-border rounded-card p-gutter-md shadow-sm">
            <span className="font-body text-body-sm text-muted-text">
              Simulated Spend (MYR)
            </span>
            <p className="font-headline text-headline-lg text-primary-text tabular-nums mt-1">
              RM {totalSpent.toFixed(2)}
            </p>
          </article>
        </section>

        <section className="bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-primary-text">
              Weekly Outreach Breakdown (Mon–Sat)
            </h2>
            <span className="font-body text-body-sm text-muted-text">
              Demonstration dataset
            </span>
          </div>
          <WeeklyPerformanceChart />
        </section>
      </main>
    </WorkspaceShell>
  );
}
