"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge, type BadgeTone } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";
import type { CampaignStatus } from "@/types/kws";

type CallsTab = "campaigns" | "live" | "history";

function campaignTone(status: CampaignStatus): BadgeTone {
  switch (status) {
    case "running":
      return "success";
    case "scheduled":
      return "primary";
    case "paused":
      return "warning";
    case "failed":
    case "stopped":
      return "error";
    default:
      return "neutral";
  }
}

function campaignLabel(status: CampaignStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function CallsWorkspace({
  initialTab = "campaigns",
}: {
  initialTab?: CallsTab;
}) {
  const appMode = useUiStore((s) => s.appMode);
  const pushToast = useUiStore((s) => s.pushToast);

  const campaigns = useDemoStore((s) => s.campaigns);
  const callAttempts = useDemoStore((s) => s.callAttempts);
  const updateCampaignStatus = useDemoStore((s) => s.updateCampaignStatus);

  const [activeTab, setActiveTab] = useState<CallsTab>(initialTab);
  const [historySearch, setHistorySearch] = useState("");
  const [campaignFilter, setCampaignFilter] = useState("All");
  const [outcomeFilter, setOutcomeFilter] = useState("All");
  const [intentFilter, setIntentFilter] = useState("All");
  const [liveEnded, setLiveEnded] = useState(false);

  const filteredAttempts = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return callAttempts.filter((a) => {
      const matchSearch =
        !q ||
        a.businessName.toLowerCase().includes(q) ||
        a.conversationSummary.toLowerCase().includes(q) ||
        a.transcript.some((t) => t.text.toLowerCase().includes(q));
      const matchCamp =
        campaignFilter === "All" || a.campaignName === campaignFilter;
      const matchOutcome =
        outcomeFilter === "All" || a.outcomeLabel === outcomeFilter;
      const matchIntent =
        intentFilter === "All" || a.buyingIntent === intentFilter;
      return matchSearch && matchCamp && matchOutcome && matchIntent;
    });
  }, [callAttempts, historySearch, campaignFilter, outcomeFilter, intentFilter]);

  const mobileHeader = (
    <header className="h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-md flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-gutter-sm">
        <div className="w-8 h-8 rounded-button bg-gradient-to-br from-primary to-deep-blue flex items-center justify-center text-on-primary">
          <MaterialIcon name="graphic_eq" className="text-[18px]" />
        </div>
        <span className="font-headline text-title-md text-primary-text">
          Calls
        </span>
      </div>
      <div className="flex items-center gap-gutter-sm">
        <Link
          href="/calls/campaigns/new"
          className="inline-flex items-center gap-1 px-3 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
        >
          <MaterialIcon name="add" className="text-[18px]" />
          <span>Campaign</span>
        </Link>
        <img
          src="/images/mahin-avatar.svg"
          alt="Mahin"
          className="w-9 h-9 rounded-full object-cover border border-border"
        />
      </div>
    </header>
  );

  return (
    <WorkspaceShell
      activeNav="calls"
      breadcrumbs={[{ label: "KWS Flow", href: "/today" }, { label: "Calls" }]}
      mobileHeader={mobileHeader}
    >
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {/* Desktop Header & Primary Action */}
        <section className="hidden lg:flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-primary-text">
              Calls &amp; Campaigns
            </h1>
            <p className="font-body text-body-md text-muted-text">
              Manage Billie&apos;s outbound campaigns, monitor live conversations,
              and review call outcomes.
            </p>
          </div>
          <Link
            href="/calls/campaigns/new"
            className="inline-flex items-center gap-gutter-sm px-5 min-h-[44px] rounded-button-lg bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label shadow-sm hover:opacity-95 transition-opacity duration-state-change text-label-lg"
          >
            <MaterialIcon name="add" className="text-[20px]" />
            <span>New Campaign</span>
          </Link>
        </section>

        {/* Mobile Segmented Tabs */}
        <div className="grid lg:hidden grid-cols-3 gap-1 bg-surface-card p-1 rounded-button border border-border">
          <button
            type="button"
            onClick={() => setActiveTab("campaigns")}
            className={
              activeTab === "campaigns"
                ? "py-2 rounded-sm bg-primary text-on-primary font-label text-label-md"
                : "py-2 rounded-sm text-muted-text font-label text-label-md"
            }
          >
            Campaigns
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("live")}
            className={
              activeTab === "live"
                ? "py-2 rounded-sm bg-primary text-on-primary font-label text-label-md"
                : "py-2 rounded-sm text-muted-text font-label text-label-md"
            }
          >
            Live (1)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={
              activeTab === "history"
                ? "py-2 rounded-sm bg-primary text-on-primary font-label text-label-md"
                : "py-2 rounded-sm text-muted-text font-label text-label-md"
            }
          >
            History
          </button>
        </div>

        {/* Concise Statistics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md">
          <article className="bg-surface-card border border-border rounded-card p-gutter-md flex flex-col gap-1 lg:shadow-sm">
            <span className="font-body text-body-sm text-muted-text">
              Calls today
            </span>
            <span className="font-headline text-headline-md-mobile lg:text-headline-lg text-primary-text tabular-nums">
              {appMode === "demo" ? 48 : callAttempts.length}
            </span>
          </article>
          <article className="bg-surface-card border border-border rounded-card p-gutter-md flex flex-col gap-1 lg:shadow-sm">
            <span className="font-body text-body-sm text-muted-text">
              <span className="lg:hidden">Connected</span>
              <span className="hidden lg:inline">Connected calls</span>
            </span>
            <span className="font-headline text-headline-md-mobile lg:text-headline-lg text-primary-text tabular-nums">
              {appMode === "demo"
                ? 31
                : callAttempts.filter((a) => a.status === "completed").length}
            </span>
          </article>
          <article className="hidden lg:flex bg-surface-card border border-border rounded-card p-gutter-md flex-col gap-1 shadow-sm">
            <span className="font-body text-body-sm text-muted-text">
              Interested prospects
            </span>
            <span className="font-headline text-headline-lg text-primary-text tabular-nums">
              {appMode === "demo" ? 11 : 0}
            </span>
          </article>
          <article className="hidden lg:flex bg-surface-card border border-border rounded-card p-gutter-md flex-col gap-1 shadow-sm">
            <span className="font-body text-body-sm text-muted-text">
              Avg call duration
            </span>
            <span className="font-headline text-headline-lg text-primary-text tabular-nums">
              {appMode === "demo" ? "3m 18s" : "—"}
            </span>
          </article>
        </section>

        {/* Desktop Workspace Tabs */}
        <div
          role="tablist"
          aria-label="Calls sections"
          className="hidden lg:flex items-center gap-1 bg-surface-card p-1.5 rounded-card border border-border w-fit shadow-sm"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "campaigns"}
            onClick={() => setActiveTab("campaigns")}
            className={
              activeTab === "campaigns"
                ? "px-4 py-2 rounded-button bg-primary text-on-primary font-label text-label-lg"
                : "px-4 py-2 rounded-button text-muted-text hover:text-primary-text font-label text-label-lg"
            }
          >
            Campaigns
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "live"}
            onClick={() => setActiveTab("live")}
            className={
              activeTab === "live"
                ? "px-4 py-2 rounded-button bg-primary text-on-primary font-label text-label-lg inline-flex items-center gap-2"
                : "px-4 py-2 rounded-button text-muted-text hover:text-primary-text font-label text-label-lg inline-flex items-center gap-2"
            }
          >
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            Live Calls
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "history"}
            onClick={() => setActiveTab("history")}
            className={
              activeTab === "history"
                ? "px-4 py-2 rounded-button bg-primary text-on-primary font-label text-label-lg"
                : "px-4 py-2 rounded-button text-muted-text hover:text-primary-text font-label text-label-lg"
            }
          >
            Call History
          </button>
        </div>

        {/* TAB 1: CAMPAIGNS */}
        {activeTab === "campaigns" ? (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-sm lg:gap-gutter-lg items-stretch">
            {campaigns.map((camp) => {
              const pct =
                camp.prospectsTotal > 0
                  ? Math.round((camp.prospectsCalled / camp.prospectsTotal) * 100)
                  : 0;
              return (
                <article
                  key={camp.id}
                  className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm lg:gap-gutter-md"
                >
                  <div className="flex items-start justify-between gap-gutter-sm lg:gap-gutter-md">
                    <div>
                      <Link
                        href={`/calls/campaigns/${camp.id}`}
                        className="font-title lg:font-headline text-title-md lg:text-headline-md text-primary hover:underline"
                      >
                        {camp.name}
                      </Link>
                      <p className="font-body text-body-sm text-muted-text">
                        {camp.industry} • Assigned to {camp.assignedAgent}
                        {camp.isSimulated ? " • Simulated" : ""}
                      </p>
                    </div>
                    <StatusBadge
                      label={campaignLabel(camp.status)}
                      tone={campaignTone(camp.status)}
                      size="sm"
                    />
                  </div>

                  {camp.status === "running" || camp.prospectsCalled > 0 ? (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-body-sm text-muted-text tabular-nums">
                        <span>
                          {camp.prospectsCalled} / {camp.prospectsTotal} prospects called
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="font-body text-body-sm lg:text-body-md text-muted-text">
                      {camp.summaryText}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2 lg:pt-gutter-sm border-t border-border text-body-sm text-muted-text">
                    <span className="tabular-nums">
                      {camp.interestedCount} interested •{" "}
                      {camp.spentMyr > 0
                        ? `RM ${camp.spentMyr.toFixed(2)} spent`
                        : `Est. RM ${camp.budgetMyr.toFixed(2)}`}
                    </span>
                    <div className="flex items-center gap-2">
                      {camp.status === "paused" ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateCampaignStatus(camp.id, "running");
                            pushToast({
                              title: "Campaign resumed",
                              description: camp.name,
                              tone: "success",
                            });
                          }}
                          className="px-3.5 py-1.5 rounded-button bg-primary text-on-primary font-label text-label-md"
                        >
                          Resume
                        </button>
                      ) : (
                        <Link
                          href={`/calls/campaigns/${camp.id}`}
                          className="px-3.5 py-1.5 rounded-button bg-surface-subtle border border-border text-primary-text font-label text-label-md hover:border-primary"
                        >
                          {camp.status === "running"
                            ? "Open Command Center"
                            : "Review details"}
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : null}

        {/* TAB 2: LIVE CALLS */}
        {activeTab === "live" ? (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <article className="lg:col-span-7 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between pb-gutter-sm border-b border-border">
                <div className="flex items-center gap-gutter-sm">
                  <img
                    src="/images/billie-avatar.svg"
                    alt="Billie"
                    className="w-12 h-12 rounded-full object-cover border border-primary-container"
                  />
                  <div>
                    <h2 className="font-headline text-title-lg text-primary-text">
                      Serene Dental Bangsar
                    </h2>
                    <p className="font-body text-body-sm text-muted-text">
                      Billie speaking with Clinic Manager • +60 3-2287 1040
                    </p>
                  </div>
                </div>
                <StatusBadge
                  label={liveEnded ? "Ended (Demo)" : "Simulated • 02:14"}
                  tone={liveEnded ? "neutral" : "success"}
                />
              </div>

              <div className="bg-surface-subtle border border-border rounded-card p-gutter-md flex items-center justify-between">
                <div className="flex items-center gap-1.5 h-8" aria-label="Voice waveform indicator">
                  <span className="w-1.5 h-3 bg-primary rounded-full" />
                  <span className="w-1.5 h-6 bg-primary rounded-full" />
                  <span className="w-1.5 h-8 bg-primary rounded-full" />
                  <span className="w-1.5 h-4 bg-primary rounded-full" />
                  <span className="w-1.5 h-7 bg-primary rounded-full" />
                  <span className="w-1.5 h-3 bg-primary rounded-full" />
                </div>
                <span className="font-body text-body-sm text-muted-text">
                  Objective: Qualify &amp; arrange product demo
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-md text-muted-text">
                  Live transcript (Simulated Preview)
                </h3>
                <div className="bg-surface-subtle rounded-card p-gutter-md flex flex-col gap-2 text-body-md">
                  <p>
                    <strong className="text-primary">Billie:</strong> Hi, this is
                    Billie calling from KWS Technology in Kuala Lumpur. Do you
                    currently handle after-hours appointment inquiries manually?
                  </p>
                  <p>
                    <strong className="text-primary-text">Prospect:</strong> Yes,
                    our front desk answers WhatsApp messages the next morning,
                    and we sometimes miss urgent bookings.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-border">
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      title: "Handoff requested",
                      description: "Recorded human handoff request in Demonstration Mode.",
                      tone: "info",
                    })
                  }
                  className="px-4 min-h-[44px] rounded-button bg-surface-subtle border border-border font-label text-primary-text text-label-lg"
                >
                  Request human handoff
                </button>
                <button
                  type="button"
                  onClick={() => setLiveEnded(true)}
                  className="px-4 min-h-[44px] rounded-button bg-error text-on-error font-label text-label-lg"
                >
                  End call
                </button>
              </div>
            </article>

            <article className="lg:col-span-5 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-primary-text">
                AI Activity Timeline
              </h2>
              <ul className="flex flex-col gap-gutter-sm text-body-md text-primary-text">
                <li className="p-3 rounded-card bg-surface-subtle border border-border">
                  00:08 — AI introduced KWS Technology
                </li>
                <li className="p-3 rounded-card bg-surface-subtle border border-border">
                  00:52 — Identified missed after-hours leads
                </li>
                <li className="p-3 rounded-card bg-surface-subtle border border-border">
                  01:35 — Approved product knowledge retrieved (AI Receptionist)
                </li>
              </ul>
            </article>
          </section>
        ) : null}

        {/* TAB 3: COMPLETE CALL HISTORY */}
        {activeTab === "history" ? (
          <section className="flex flex-col gap-gutter-md">
            <div className="bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="relative flex items-center w-full lg:w-80">
                <MaterialIcon
                  name="search"
                  className="text-[18px] text-muted-text absolute left-3 pointer-events-none"
                />
                <input
                  type="search"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search business, transcript, or summary..."
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-button bg-surface-subtle border border-border text-body-sm text-primary-text placeholder:text-muted-text"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by campaign"
                  value={campaignFilter}
                  onChange={(e) => setCampaignFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-button bg-surface-subtle border border-border text-body-sm text-primary-text"
                >
                  <option value="All">All Campaigns</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by outcome"
                  value={outcomeFilter}
                  onChange={(e) => setOutcomeFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-button bg-surface-subtle border border-border text-body-sm text-primary-text"
                >
                  <option value="All">All Outcomes</option>
                  <option value="Demo requested">Demo Requested</option>
                  <option value="Interested">Interested</option>
                  <option value="Voicemail">Voicemail</option>
                </select>
                <select
                  aria-label="Filter by buying intent"
                  value={intentFilter}
                  onChange={(e) => setIntentFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-button bg-surface-subtle border border-border text-body-sm text-primary-text"
                >
                  <option value="All">All Intent Levels</option>
                  <option value="Interested">Interested</option>
                  <option value="Needs information">Needs information</option>
                  <option value="Unknown">Unknown</option>
                </select>
              </div>
            </div>

            <div className="bg-surface-card border border-border rounded-card-lg overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/60 text-muted-text font-label text-label-sm">
                    <th className="py-3 px-4">Business &amp; Contact</th>
                    <th className="py-3 px-4">Campaign</th>
                    <th className="py-3 px-4">Date &amp; Duration</th>
                    <th className="py-3 px-4">Outcome</th>
                    <th className="py-3 px-4">Buying Intent &amp; Reaction</th>
                    <th className="py-3 px-4">Follow-up</th>
                    <th className="py-3 px-4 text-right">Cost (Sim)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-body-sm">
                  {filteredAttempts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-muted-text">
                        No call attempts match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredAttempts.map((a) => (
                      <tr key={a.id} className="hover:bg-surface-subtle/60">
                        <td className="py-3 px-4">
                          <Link
                            href={`/calls/history/${a.id}`}
                            className="font-title text-title-md text-primary hover:underline block"
                          >
                            {a.businessName}
                          </Link>
                          <span className="text-muted-text text-body-sm">
                            {a.contactPerson}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted-text">
                          {a.campaignName}
                        </td>
                        <td className="py-3 px-4 text-muted-text tabular-nums">
                          {a.dateTimeLabel} • {a.durationLabel}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge
                            label={a.outcomeLabel}
                            tone={
                              a.outcomeLabel === "Demo requested"
                                ? "success"
                                : a.outcomeLabel === "Interested"
                                  ? "primary"
                                  : "warning"
                            }
                            size="sm"
                          />
                        </td>
                        <td className="py-3 px-4 text-primary-text">
                          {a.buyingIntent} • {a.observedReaction}
                        </td>
                        <td className="py-3 px-4 text-muted-text">
                          {a.followUpStatus}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums text-primary-text">
                          RM {a.costMyr.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </main>
    </WorkspaceShell>
  );
}
