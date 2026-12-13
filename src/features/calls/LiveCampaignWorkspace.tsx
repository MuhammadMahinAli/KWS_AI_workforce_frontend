"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";

type CampTab =
  | "overview"
  | "businesses"
  | "activity"
  | "results"
  | "followups"
  | "report";

export function LiveCampaignWorkspace({
  campaignId,
  initialTab = "overview",
}: {
  campaignId: string;
  initialTab?: CampTab;
}) {
  const appMode = useUiStore((s) => s.appMode);
  const pushToast = useUiStore((s) => s.pushToast);

  const campaigns = useDemoStore((s) => s.campaigns);
  const callAttempts = useDemoStore((s) => s.callAttempts);
  const followUps = useDemoStore((s) => s.followUps);
  const updateCampaignStatus = useDemoStore((s) => s.updateCampaignStatus);
  const decideFollowUp = useDemoStore((s) => s.decideFollowUp);

  const campaign =
    campaigns.find((c) => c.id === campaignId) ?? campaigns[0];

  const [activeTab, setActiveTab] = useState<CampTab>(initialTab);
  const [confirmStopOpen, setConfirmStopOpen] = useState(false);

  if (!campaign) {
    return (
      <WorkspaceShell
        activeNav="calls"
        breadcrumbs={[{ label: "Calls", href: "/calls" }, { label: "Campaign" }]}
      >
        <main className="p-gutter-xl">Campaign not found.</main>
      </WorkspaceShell>
    );
  }

  const campaignAttempts = callAttempts.filter(
    (a) => a.campaignId === campaign.id,
  );
  const campaignFollowUps = followUps.filter(
    (f) => f.campaignId === campaign.id,
  );
  const pct =
    campaign.prospectsTotal > 0
      ? Math.round((campaign.prospectsCalled / campaign.prospectsTotal) * 100)
      : 0;

  const customDesktopTopBar = (
    <header className="hidden lg:flex h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-xl items-center justify-between gap-gutter-md sticky top-0 z-20">
      <div className="flex items-center gap-gutter-sm">
        <Link
          href="/calls"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-button bg-surface-card border border-border text-primary-text hover:border-primary font-label text-label-md"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          <span>Campaigns</span>
        </Link>
        <span className="font-label text-label-lg text-primary-text">
          {campaign.name}
        </span>
        <StatusBadge
          label={`${campaign.status.toUpperCase()} • ${campaign.scheduledLabel}`}
          tone={
            campaign.status === "running"
              ? "success"
              : campaign.status === "paused"
                ? "warning"
                : campaign.status === "stopped"
                  ? "error"
                  : "neutral"
          }
          size="sm"
        />
      </div>

      <div className="flex items-center gap-gutter-md">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-on-primary-container font-label text-label-md">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
          {appMode === "connected" ? "Connected Mode" : "Demonstration Mode"}
        </span>
        <Link
          href="/ai-employee"
          className="inline-flex items-center gap-gutter-sm px-3.5 min-h-[40px] rounded-button bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label text-label-md shadow-sm"
        >
          <MaterialIcon name="chat" className="text-[18px]" />
          <span>Chat with Billie</span>
        </Link>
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
      <div className="flex items-center gap-gutter-sm">
        <Link
          href="/calls"
          aria-label="Back to Calls"
          className="w-10 h-10 rounded-button bg-surface-card border border-border flex items-center justify-center text-primary-text"
        >
          <MaterialIcon name="arrow_back" className="text-[20px]" />
        </Link>
        <div>
          <h1 className="font-headline text-title-md text-primary-text leading-tight">
            {campaign.name}
          </h1>
          <p className="font-body text-label-sm text-muted-text">
            {campaign.status} • {campaign.prospectsCalled} /{" "}
            {campaign.prospectsTotal}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() =>
          updateCampaignStatus(
            campaign.id,
            campaign.status === "paused" ? "running" : "paused",
          )
        }
        className="px-3 min-h-[36px] rounded-button bg-surface-card border border-border font-label text-label-sm text-primary-text"
      >
        {campaign.status === "paused" ? "Resume" : "Pause"}
      </button>
    </header>
  );

  return (
    <WorkspaceShell
      activeNav="calls"
      breadcrumbs={[
        { label: "Calls", href: "/calls" },
        { label: campaign.name },
      ]}
      customDesktopTopBar={customDesktopTopBar}
      mobileHeader={mobileHeader}
    >
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {/* Desktop Command Header & Progress */}
        <section className="hidden lg:flex bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-primary-text">
                Live Campaign Command Center
              </h1>
              <p className="font-body text-body-md text-muted-text">
                {campaign.summaryText}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {campaign.status === "running" || campaign.status === "paused" ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const next =
                        campaign.status === "paused" ? "running" : "paused";
                      updateCampaignStatus(campaign.id, next);
                      pushToast({
                        title:
                          next === "paused"
                            ? "Campaign paused"
                            : "Campaign resumed",
                        description: campaign.name,
                        tone: "info",
                      });
                    }}
                    className="px-4 min-h-[40px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text"
                  >
                    {campaign.status === "paused" ? "Resume" : "Pause"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmStopOpen(true)}
                    className="px-4 min-h-[40px] rounded-button bg-error-container text-on-error-container font-label text-label-md"
                  >
                    Stop
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() =>
                  pushToast({
                    title: "Expansion queued",
                    description: "Remaining prospects queued in Demonstration Mode.",
                    tone: "success",
                  })
                }
                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
              >
                Authorize Remaining
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between font-body text-body-sm text-muted-text tabular-nums">
              <span>
                {campaign.prospectsCalled} / {campaign.prospectsTotal} eligible
                prospects called
              </span>
              <span>{pct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-surface-subtle overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-gutter-sm pt-2">
            <div className="p-3 rounded-card bg-surface-subtle border border-border">
              <span className="font-label text-label-sm text-muted-text">
                Connected
              </span>
              <p className="font-headline text-headline-md text-primary-text tabular-nums">
                {campaign.connectedCount} / 5
              </p>
            </div>
            <div className="p-3 rounded-card bg-surface-subtle border border-border">
              <span className="font-label text-label-sm text-muted-text">
                Interested
              </span>
              <p className="font-headline text-headline-md text-primary-text tabular-nums">
                {campaign.interestedCount}
              </p>
            </div>
            <div className="p-3 rounded-card bg-surface-subtle border border-border">
              <span className="font-label text-label-sm text-muted-text">
                Demos Confirmed
              </span>
              <p className="font-headline text-headline-md text-on-success-container tabular-nums">
                {campaign.demosConfirmed} ({campaign.demosRequested} req)
              </p>
            </div>
            <div className="p-3 rounded-card bg-surface-subtle border border-border">
              <span className="font-label text-label-sm text-muted-text">
                Follow-ups
              </span>
              <p className="font-headline text-headline-md text-on-warning-container tabular-nums">
                {campaignFollowUps.length}
              </p>
            </div>
            <div className="p-3 rounded-card bg-surface-subtle border border-border">
              <span className="font-label text-label-sm text-muted-text">
                Simulated / Budget
              </span>
              <p className="font-headline text-headline-md text-primary-text tabular-nums">
                RM {campaign.spentMyr.toFixed(2)} / {campaign.budgetMyr.toFixed(0)}
              </p>
            </div>
          </div>
        </section>

        {/* Mobile 2x2 Metrics */}
        <section className="grid lg:hidden grid-cols-2 gap-gutter-sm">
          <article className="bg-surface-card border border-border rounded-card p-gutter-md">
            <span className="font-label text-label-sm text-muted-text">
              Connected
            </span>
            <p className="font-headline text-headline-md-mobile text-primary-text tabular-nums">
              {campaign.connectedCount} / 5
            </p>
          </article>
          <article className="bg-surface-card border border-border rounded-card p-gutter-md">
            <span className="font-label text-label-sm text-muted-text">
              Demos Confirmed
            </span>
            <p className="font-headline text-headline-md-mobile text-on-success-container tabular-nums">
              {campaign.demosConfirmed} ({campaign.demosRequested} req)
            </p>
          </article>
        </section>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Campaign workspace tabs"
          className="grid grid-cols-3 lg:flex lg:flex-wrap items-center gap-1 bg-surface-card p-1 lg:p-1.5 rounded-button lg:rounded-card border border-border lg:w-fit shadow-sm"
        >
          {(
            [
              { id: "overview", desktop: "Overview", mobile: null },
              {
                id: "businesses",
                desktop: `Businesses (${campaign.prospectsTotal})`,
                mobile: null,
              },
              { id: "activity", desktop: "Live Activity", mobile: null },
              {
                id: "results",
                desktop: `Call Results (${campaignAttempts.length})`,
                mobile: "Results",
              },
              {
                id: "followups",
                desktop: `Follow-ups (${campaignFollowUps.length})`,
                mobile: "Follow-ups",
              },
              {
                id: "report",
                desktop: "Completion Report",
                mobile: "Report",
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`${t.mobile ? "" : "hidden lg:inline-flex"} ${
                activeTab === t.id
                  ? "py-2 lg:px-4 rounded-sm lg:rounded-button bg-primary text-on-primary font-label text-label-sm lg:text-label-md"
                  : "py-2 lg:px-4 rounded-sm lg:rounded-button text-muted-text hover:text-primary-text font-label text-label-sm lg:text-label-md"
              }`}
            >
              {t.mobile ? (
                <>
                  <span className="lg:hidden">{t.mobile}</span>
                  <span className="hidden lg:inline">{t.desktop}</span>
                </>
              ) : (
                t.desktop
              )}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {activeTab === "overview" ? (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <article className="lg:col-span-7 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-primary-text">
                Recent Backend-Confirmed Events
              </h2>
              <ul className="flex flex-col gap-2 text-body-sm">
                {campaign.events.length === 0 ? (
                  <li className="p-3 rounded-card bg-surface-subtle border border-border text-muted-text">
                    No events recorded yet.
                  </li>
                ) : (
                  campaign.events.map((ev) => (
                    <li
                      key={ev.id}
                      className="p-3 rounded-card bg-surface-subtle border border-border flex items-center justify-between gap-2"
                    >
                      <span className="text-primary-text">
                        <strong>{ev.time}</strong> — {ev.text}
                      </span>
                      <StatusBadge label={ev.badge} tone={ev.tone} size="sm" />
                    </li>
                  ))
                )}
              </ul>
            </article>

            <article className="lg:col-span-5 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-primary-text">
                Pilot Summary
              </h2>
              <p className="font-body text-body-sm text-muted-text">
                {campaign.summaryText}
              </p>
              <Link
                href={`/calls/history/${campaignAttempts[0]?.id ?? "call-lumina-01"}`}
                className="mt-2 px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md inline-flex items-center justify-center"
              >
                Inspect Top Call Report
              </Link>
            </article>
          </section>
        ) : null}

        {/* BUSINESSES */}
        {activeTab === "businesses" ? (
          <section className="bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm">
            <h2 className="font-headline text-headline-md text-primary-text mb-3">
              Campaign Businesses ({campaign.prospectsTotal})
            </h2>
            <p className="font-body text-body-sm text-muted-text">
              {campaign.prospectsCalled} called •{" "}
              {Math.max(0, campaign.prospectsTotal - campaign.prospectsCalled)} queued
              pending authorization.
            </p>
          </section>
        ) : null}

        {/* LIVE ACTIVITY */}
        {activeTab === "activity" ? (
          <section className="bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex flex-col gap-2">
            <h2 className="font-headline text-headline-md text-primary-text">
              Live Execution Timeline
            </h2>
            <p className="font-body text-body-sm text-muted-text">
              09:15 AM Research completed → 09:20 AM Verification completed → 09:28
              AM Strategies approved → 09:30 AM Pilot launched → 10:28 AM Demo
              confirmed.
            </p>
          </section>
        ) : null}

        {/* CALL RESULTS */}
        {activeTab === "results" ? (
          <section className="bg-surface-card border border-border rounded-card-lg overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-subtle/60 text-muted-text font-label text-label-sm">
                  <th className="py-3 px-4">Business</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Buying Intent</th>
                  <th className="py-3 px-4">Observed Reaction</th>
                  <th className="py-3 px-4 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-body-sm">
                {campaignAttempts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 px-4 font-title text-primary-text">
                      {a.businessName}
                    </td>
                    <td className="py-3 px-4 tabular-nums text-muted-text">
                      {a.durationLabel}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge label={a.buyingIntent} tone="success" size="sm" />
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge label={a.observedReaction} tone="primary" size="sm" />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/calls/history/${a.id}`}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        Open Report
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}

        {/* FOLLOW-UPS */}
        {activeTab === "followups" ? (
          <section className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Follow-up Queue &amp; Policy
                </h2>
                <p className="font-body text-body-sm text-muted-text">
                  Billie uses prior call transcripts so follow-ups never repeat
                  cold-call introductions. Opt-outs are suppressed immediately.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <StatusBadge
                  label={`Needs Review (${
                    campaignFollowUps.filter(
                      (f) => f.status === "awaiting_approval",
                    ).length
                  })`}
                  tone="warning"
                  size="sm"
                />
                <StatusBadge
                  label={`Scheduled (${
                    campaignFollowUps.filter((f) => f.status === "scheduled")
                      .length
                  })`}
                  tone="primary"
                  size="sm"
                />
              </div>
            </div>

            {campaignFollowUps.map((fu) => (
              <div
                key={fu.id}
                className="p-gutter-md rounded-card bg-surface-subtle border border-border flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div className="max-w-2xl flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-title text-title-md text-primary-text">
                      {fu.businessName}
                    </span>
                    <StatusBadge
                      label={
                        fu.status === "awaiting_approval"
                          ? "Needs Review"
                          : fu.status === "scheduled"
                            ? "Scheduled"
                            : "Cancelled"
                      }
                      tone={
                        fu.status === "awaiting_approval"
                          ? "warning"
                          : fu.status === "scheduled"
                            ? "success"
                            : "error"
                      }
                      size="sm"
                    />
                  </div>
                  <p className="font-body text-body-sm text-muted-text">
                    Previous outcome: {fu.previousOutcome} • Channel: {fu.channel}{" "}
                    • Agreed: {fu.agreedTimeLabel}
                  </p>
                  <p className="font-body text-body-sm text-primary-text">
                    <strong>Plan:</strong> {fu.planText}
                  </p>
                </div>
                {fu.status === "awaiting_approval" ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        decideFollowUp(fu.id, "approve");
                        pushToast({
                          title: "Follow-up approved",
                          description: `Scheduled ${fu.businessName} (${fu.agreedTimeLabel})`,
                          tone: "success",
                        });
                      }}
                      className="px-3.5 min-h-[36px] rounded-button bg-primary text-on-primary font-label text-label-sm"
                    >
                      Approve Follow-up
                    </button>
                    <button
                      type="button"
                      onClick={() => decideFollowUp(fu.id, "cancel")}
                      className="px-3.5 min-h-[36px] rounded-button bg-surface-card border border-border font-label text-label-sm text-primary-text"
                    >
                      Cancel
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </section>
        ) : null}

        {/* COMPLETION REPORT */}
        {activeTab === "report" ? (
          <section className="bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Campaign Completion &amp; Intelligence Report
                </h2>
                <p className="font-body text-body-sm text-muted-text">
                  Metrics use actual pilot denominators (n = 5 simulated calls
                  attempted). Insufficient sample size for causal hook ranking.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/calls/campaigns/new"
                  className="px-4 min-h-[40px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text inline-flex items-center"
                >
                  Duplicate &amp; Refine
                </Link>
                <Link
                  href="/ai-employee/performance"
                  className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md inline-flex items-center"
                >
                  Review Proposed Lessons
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
              <div className="p-3 rounded-card bg-surface-subtle border border-border">
                <span className="font-label text-label-sm text-muted-text">
                  Total Simulated Cost
                </span>
                <p className="font-headline text-title-lg text-primary-text tabular-nums">
                  RM {campaign.spentMyr.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-card bg-surface-subtle border border-border">
                <span className="font-label text-label-sm text-muted-text">
                  Cost / Qualified Lead
                </span>
                <p className="font-headline text-title-lg text-primary-text tabular-nums">
                  RM 2.13 (n=3)
                </p>
              </div>
              <div className="p-3 rounded-card bg-surface-subtle border border-border">
                <span className="font-label text-label-sm text-muted-text">
                  Cost / Confirmed Demo
                </span>
                <p className="font-headline text-title-lg text-primary-text tabular-nums">
                  RM 6.40 (n=1)
                </p>
              </div>
              <div className="p-3 rounded-card bg-surface-subtle border border-border">
                <span className="font-label text-label-sm text-muted-text">
                  Top Confirmed Problem
                </span>
                <p className="font-title text-title-md text-primary-text">
                  After-hours WhatsApp
                </p>
              </div>
            </div>
          </section>
        ) : null}
      </main>

      {/* Emergency Stop Confirmation Modal */}
      {confirmStopOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Emergency Stop Campaign"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-md bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-primary-text">
              Stop campaign permanently?
            </h2>
            <p className="font-body text-body-md text-muted-text">
              Stopping a campaign cancels all queued callbacks and cannot be
              undone.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmStopOpen(false)}
                className="px-4 min-h-[40px] rounded-button border border-border font-label text-label-md text-primary-text"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateCampaignStatus(campaign.id, "stopped");
                  setConfirmStopOpen(false);
                  pushToast({
                    title: "Campaign stopped",
                    description: "Pending callbacks cancelled.",
                    tone: "warning",
                  });
                }}
                className="px-4 min-h-[40px] rounded-button bg-error text-on-error font-label text-label-md"
              >
                Stop Campaign
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </WorkspaceShell>
  );
}
