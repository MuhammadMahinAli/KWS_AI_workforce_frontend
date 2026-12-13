"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DEMO_DASHBOARD } from "@/mocks/demo-data";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";
import type { ActionCenterItem } from "@/types/kws";

const ASK_CHIPS = [
  "Find 20 dental clinics in KL",
  "Prepare follow-ups for yesterday's calls",
  "Summarize Billie's performance",
  "Show prospects that need my attention",
];

export function TodayWorkspace() {
  const router = useRouter();
  const appMode = useUiStore((s) => s.appMode);
  const openAskBillie = useUiStore((s) => s.openAskBillie);
  const openActionDrawer = useUiStore((s) => s.openActionDrawer);
  const pushToast = useUiStore((s) => s.pushToast);

  const billieAvailable = useDemoStore((s) => s.billieAvailable);
  const toggleBillieAvailable = useDemoStore((s) => s.toggleBillieAvailable);
  const actionItems = useDemoStore((s) => s.actionItems);
  const createThread = useDemoStore((s) => s.createThread);
  const sendDemoBillieMessage = useDemoStore((s) => s.sendDemoBillieMessage);
  const setActiveThreadId = useDemoStore((s) => s.setActiveThreadId);

  const [commandInput, setCommandInput] = useState("");
  const [mobileAskOpen, setMobileAskOpen] = useState(false);

  const dashboardQuery = useQuery({
    queryKey: ["dashboard", appMode],
    queryFn: async () => {
      const res = await fetch("/api/kws/dashboard");
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error?.message ?? "Failed to load Today dashboard.");
      }
      return res.json();
    },
    enabled: appMode === "connected",
  });

  const isConnectedError = appMode === "connected" && dashboardQuery.isError;
  const connectedRaw = dashboardQuery.data?.data as
    | {
        today?: {
          attemptsStarted?: number;
          completed?: number;
          simulatedSpendCents?: number;
        };
        actions?: {
          total?: number;
        };
        attempts?: { id: string; status: string; createdAt: string }[];
        appointments?: { id: string; startsAt: string; leadId: string }[];
      }
    | undefined;

  const kpis =
    appMode === "demo"
      ? DEMO_DASHBOARD.kpis
      : {
          callsToday: connectedRaw?.today?.attemptsStarted ?? 0,
          callsTrend: "Connected",
          interestedProspects: 0,
          interestedRate: "Live backend",
          demosBooked: connectedRaw?.appointments?.length ?? 0,
          demosTodayLabel: "Scheduled",
          followUpsDue: connectedRaw?.actions?.total ?? 0,
          followUpsReviewLabel: `${connectedRaw?.actions?.total ?? 0} pending`,
          connectedCalls: connectedRaw?.today?.completed ?? 0,
          avgCallDuration: "—",
        };

  const recentCalls =
    appMode === "demo"
      ? DEMO_DASHBOARD.recentCalls
      : (connectedRaw?.attempts ?? []).map((a) => ({
          id: a.id,
          businessName: `Attempt ${a.id.slice(0, 8)}`,
          meta: new Date(a.createdAt).toLocaleString(),
          badge: a.status,
          tone: (a.status === "completed" ? "success" : "warning") as
            | "success"
            | "primary"
            | "warning",
        }));

  const upcomingDemos =
    appMode === "demo"
      ? DEMO_DASHBOARD.upcomingDemos
      : (connectedRaw?.appointments ?? []).map((appt) => ({
          id: appt.id,
          businessName: `Lead ${appt.leadId.slice(0, 8)}`,
          meta: new Date(appt.startsAt).toLocaleString(),
          badge: "Confirmed",
        }));

  const visibleActions: ActionCenterItem[] =
    appMode === "demo" ? actionItems : [];

  const sendPromptToBillie = (promptText: string) => {
    const clean = promptText.trim();
    if (!clean) {
      router.push("/ai-employee");
      return;
    }
    if (appMode === "demo") {
      const thread = createThread(clean.slice(0, 40));
      sendDemoBillieMessage(thread.id, clean);
      setActiveThreadId(thread.id);
      router.push(`/ai-employee/chat/${thread.id}`);
      return;
    }
    openAskBillie(clean);
  };

  const handleToggleBillie = () => {
    toggleBillieAvailable();
    pushToast({
      title: billieAvailable ? "Billie paused" : "Billie resumed",
      description: billieAvailable
        ? "Outbound activity paused in workspace."
        : "Billie is available for authorized tasks.",
      tone: "info",
    });
  };

  return (
    <WorkspaceShell
      activeNav="today"
      breadcrumbs={[{ label: "KWS Flow" }, { label: "Today" }]}
    >
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {isConnectedError ? (
          <div
            role="alert"
            className="rounded-card bg-error-container border border-error/30 p-gutter-md flex items-center justify-between gap-gutter-md"
          >
            <div>
              <p className="font-title text-title-md text-on-error-container">
                Unable to load Connected Today Dashboard
              </p>
              <p className="font-body text-body-sm text-on-error-container">
                {(dashboardQuery.error as Error).message}
              </p>
            </div>
            <Link
              href="/login"
              className="px-4 min-h-[40px] rounded-button bg-surface-card border border-border font-label text-label-md text-primary-text inline-flex items-center"
            >
              Sign in / Check Session
            </Link>
          </div>
        ) : null}

        {/* Greeting + Primary CTA */}
        <section className="flex flex-col lg:flex-row lg:flex-wrap lg:items-center lg:justify-between gap-gutter-sm lg:gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary-text text-balance">
              Good morning, Mahin!
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-muted-text text-pretty">
              Billie is ready to grow your business. Here&apos;s today&apos;s sales overview.
            </p>
          </div>
          <Link
            href="/calls/campaigns/new"
            className="w-full lg:w-auto inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 min-h-[48px] lg:min-h-[44px] rounded-button-lg bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label shadow-sm hover:opacity-95 transition-opacity duration-state-change whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="play_arrow" className="text-[20px]" />
            <span className="text-label-lg">Start Sales Campaign</span>
          </Link>
        </section>

        {/* Ask Billie Command Bar (Desktop) */}
        <section className="hidden lg:flex bg-surface-card/90 backdrop-blur-md border border-border rounded-card-lg p-gutter-md shadow-sm flex-col gap-gutter-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPromptToBillie(commandInput);
            }}
            className="flex items-center gap-gutter-sm"
          >
            <div className="w-9 h-9 rounded-button bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <MaterialIcon name="auto_awesome" className="text-[20px]" />
            </div>
            <input
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder="Ask Billie to find businesses, research prospects, or start a campaign..."
              className="flex-1 min-h-[44px] bg-transparent border-0 text-body-lg text-primary-text placeholder:text-muted-text focus:ring-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-button"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label hover:bg-deep-blue transition-colors duration-state-change text-label-lg"
            >
              Ask Billie
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-gutter-sm pl-11">
            {ASK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendPromptToBillie(chip)}
                className="px-3 py-1.5 rounded-full bg-surface-subtle border border-border text-body-sm text-muted-text hover:border-primary hover:text-primary-text transition-colors duration-state-change"
              >
                {chip}
              </button>
            ))}
          </div>
        </section>

        {/* Four Compact KPI Cards */}
        <section
          aria-label="Today's KPIs"
          className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md items-stretch"
        >
          <Link
            href="/calls/history"
            className="h-full bg-surface-card border border-border rounded-card p-gutter-md lg:shadow-sm flex flex-col justify-between gap-1 lg:gap-gutter-sm hover:border-primary transition-colors duration-state-change"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-body-sm lg:text-body-md text-muted-text">
                <span className="lg:hidden">Calls today</span>
                <span className="hidden lg:inline">Calls made today</span>
              </h2>
              <MaterialIcon
                name="call"
                className="hidden lg:inline-block text-[20px] text-primary"
              />
            </div>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-headline text-headline-md-mobile lg:text-headline-lg text-primary-text tabular-nums">
                {kpis.callsToday}
              </span>
              <span className="hidden lg:inline-flex font-label text-label-md text-on-success-container bg-success-container px-2 py-0.5 rounded-full tabular-nums">
                {kpis.callsTrend}
              </span>
            </div>
          </Link>

          <Link
            href="/prospects"
            className="h-full bg-surface-card border border-border rounded-card p-gutter-md lg:shadow-sm flex flex-col justify-between gap-1 lg:gap-gutter-sm hover:border-primary transition-colors duration-state-change"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-body-sm lg:text-body-md text-muted-text">
                <span className="lg:hidden">Interested</span>
                <span className="hidden lg:inline">Interested prospects</span>
              </h2>
              <MaterialIcon
                name="thumb_up"
                className="hidden lg:inline-block text-[20px] text-primary"
              />
            </div>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-headline text-headline-md-mobile lg:text-headline-lg text-primary-text tabular-nums">
                {kpis.interestedProspects}
              </span>
              <span className="hidden lg:inline-flex font-label text-label-md text-on-primary-container bg-primary-soft px-2 py-0.5 rounded-full tabular-nums">
                {kpis.interestedRate}
              </span>
            </div>
          </Link>

          <Link
            href="/reports"
            className="h-full bg-surface-card border border-border rounded-card p-gutter-md lg:shadow-sm flex flex-col justify-between gap-1 lg:gap-gutter-sm hover:border-primary transition-colors duration-state-change"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-body-sm lg:text-body-md text-muted-text">
                Demos booked
              </h2>
              <MaterialIcon
                name="event_available"
                className="hidden lg:inline-block text-[20px] text-primary"
              />
            </div>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-headline text-headline-md-mobile lg:text-headline-lg text-primary-text tabular-nums">
                {kpis.demosBooked}
              </span>
              <span className="hidden lg:inline-flex font-label text-label-md text-on-success-container bg-success-container px-2 py-0.5 rounded-full">
                {kpis.demosTodayLabel}
              </span>
            </div>
          </Link>

          <Link
            href="/calls/campaigns/camp-kl-aesthetic/follow-ups"
            className="h-full bg-surface-card border border-border rounded-card p-gutter-md lg:shadow-sm flex flex-col justify-between gap-1 lg:gap-gutter-sm hover:border-primary transition-colors duration-state-change"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-body-sm lg:text-body-md text-muted-text">
                Follow-ups due
              </h2>
              <MaterialIcon
                name="schedule_send"
                className="hidden lg:inline-block text-[20px] text-warning"
              />
            </div>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-headline text-headline-md-mobile lg:text-headline-lg text-primary-text tabular-nums">
                {kpis.followUpsDue}
              </span>
              <span className="hidden lg:inline-flex font-label text-label-md text-on-warning-container bg-warning-container px-2 py-0.5 rounded-full">
                {kpis.followUpsReviewLabel}
              </span>
            </div>
          </Link>
        </section>

        {/* Primary Row: Billie Status Card + Action Center */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {/* AI Employee Status Card */}
          <article className="lg:col-span-5 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center lg:items-start justify-between gap-gutter-sm lg:gap-gutter-md">
              <div className="flex items-center gap-gutter-sm lg:gap-gutter-md">
                <div className="relative shrink-0">
                  <img
                    src="/images/billie-avatar.svg"
                    alt="Billie AI Sales Employee"
                    className="w-12 h-12 lg:w-16 lg:h-16 rounded-full object-cover border lg:border-2 border-primary-container"
                  />
                  <span
                    className={`hidden lg:block absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full ring-2 ring-surface-card ${
                      billieAvailable ? "bg-success" : "bg-warning"
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-col gap-0.5 lg:gap-1">
                  <div className="flex items-center gap-1.5 lg:gap-gutter-sm">
                    <h2 className="font-headline text-title-lg lg:text-headline-md text-primary-text">
                      Billie
                    </h2>
                    <StatusBadge
                      label={billieAvailable ? "Available" : "Paused"}
                      tone={billieAvailable ? "success" : "warning"}
                      size="sm"
                    />
                  </div>
                  <p className="font-body text-body-sm text-muted-text">
                    <span className="lg:hidden">KL Aesthetic Clinics Outreach</span>
                    <span className="hidden lg:inline">Autonomous AI Sales Employee</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleBillie}
                className="inline-flex items-center gap-1.5 px-3 lg:px-3.5 min-h-[44px] lg:min-h-[40px] rounded-button bg-surface-subtle border border-border text-primary-text font-label hover:border-primary transition-colors duration-state-change"
              >
                <MaterialIcon
                  name={billieAvailable ? "pause" : "play_arrow"}
                  className="hidden lg:inline-block text-[18px]"
                />
                <span className="text-label-md">
                  {billieAvailable ? "Pause" : "Resume"}
                </span>
              </button>
            </div>

            {/* Mobile compact footer */}
            <div className="flex lg:hidden items-center justify-between text-body-sm text-muted-text pt-2 border-t border-border">
              <span>{DEMO_DASHBOARD.callsCompletedThisWeek} calls this week</span>
              <span className="tabular-nums">+60 3-2789 4100</span>
            </div>

            {/* Desktop inset details */}
            <div className="hidden lg:grid grid-cols-2 gap-gutter-sm bg-surface-subtle rounded-card p-gutter-md border border-border">
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-muted-text">
                  Current campaign
                </span>
                <Link
                  href="/calls/campaigns/camp-kl-aesthetic"
                  className="font-title text-body-md text-primary-text hover:text-primary"
                >
                  {DEMO_DASHBOARD.currentCampaignName}
                </Link>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-muted-text">
                  Calls completed
                </span>
                <span className="font-title text-body-md text-primary-text tabular-nums">
                  {DEMO_DASHBOARD.callsCompletedThisWeek} this week
                </span>
              </div>
              <div className="flex flex-col gap-0.5 col-span-2 pt-1 border-t border-border">
                <span className="font-body text-label-md text-muted-text">
                  Voice calling line
                </span>
                <span className="font-body text-body-sm text-primary-text tabular-nums">
                  {appMode === "demo"
                    ? `${DEMO_DASHBOARD.voiceLineDisplay} • Demo`
                    : "Sandbox Voice Mode (Mock SIP)"}
                </span>
              </div>
            </div>

            <div className="hidden lg:flex items-center justify-between gap-gutter-sm pt-1">
              <span className="font-body text-body-sm text-muted-text">
                Quick actions:
              </span>
              <div className="flex items-center gap-gutter-sm">
                <Link
                  href="/prospects/new"
                  className="px-3 py-1.5 rounded-button bg-surface-subtle border border-border text-label-md font-label text-primary-text hover:border-primary transition-colors duration-state-change"
                >
                  Add prospects
                </Link>
                <Link
                  href="/ai-employee/test"
                  className="px-3 py-1.5 rounded-button bg-primary-soft text-on-primary-container text-label-md font-label hover:bg-primary-container transition-colors duration-state-change"
                >
                  Test Billie
                </Link>
              </div>
            </div>
          </article>

          {/* Action Center */}
          <article className="lg:col-span-7 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm lg:gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md-mobile lg:text-headline-md text-primary-text">
                  Action Center
                </h2>
                <p className="hidden lg:block font-body text-body-sm text-muted-text">
                  Items requiring your approval or review before Billie proceeds
                </p>
              </div>
              <Link
                href="/today/actions"
                className="px-2.5 py-0.5 lg:py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm lg:text-label-md"
              >
                {appMode === "demo"
                  ? `${visibleActions.length + 1} pending`
                  : `${kpis.followUpsDue} pending`}
              </Link>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {visibleActions.length === 0 ? (
                <div className="p-4 rounded-card bg-surface-subtle border border-border text-body-sm text-muted-text flex items-center justify-between">
                  <span>
                    {appMode === "connected"
                      ? "No pending founder approvals on the backend."
                      : "All pending items reviewed."}
                  </span>
                  <Link
                    href="/today/actions"
                    className="font-label text-label-md text-primary hover:underline"
                  >
                    View Action Center
                  </Link>
                </div>
              ) : (
                visibleActions.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openActionDrawer(item)}
                    className={`${
                      idx >= 2 ? "hidden lg:flex" : "flex"
                    } w-full text-left p-3 lg:p-3.5 rounded-card bg-surface-subtle border border-border hover:border-primary transition-colors duration-state-change items-center justify-between gap-gutter-md min-h-[52px]`}
                  >
                    <div className="flex items-center gap-gutter-sm">
                      <span
                        className={`hidden lg:flex w-9 h-9 rounded-button items-center justify-center shrink-0 ${
                          item.tone === "warning"
                            ? "bg-warning-container text-on-warning-container"
                            : item.tone === "success"
                              ? "bg-success-container text-on-success-container"
                              : item.tone === "error"
                                ? "bg-error-container text-on-error-container"
                                : "bg-primary-soft text-on-primary-container"
                        }`}
                      >
                        <MaterialIcon
                          name={
                            item.category === "follow_up"
                              ? "mark_email_unread"
                              : item.category === "demo_request"
                                ? "star"
                                : item.category === "knowledge_gap"
                                  ? "quiz"
                                  : "error_outline"
                          }
                          className="text-[18px]"
                        />
                      </span>
                      <div>
                        <p className="font-title text-title-md text-primary-text">
                          {item.title}
                        </p>
                        <p className="font-body text-body-sm text-muted-text">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <MaterialIcon
                      name="chevron_right"
                      className="text-[20px] text-secondary-text lg:text-muted-text"
                    />
                  </button>
                ))
              )}
            </div>
          </article>
        </section>

        {/* Secondary Row: Recent Call Activity + Upcoming Demos & Weekly Performance */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {/* Recent Call Activity */}
          <article className="lg:col-span-6 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm lg:gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md-mobile lg:text-headline-md text-primary-text">
                <span className="lg:hidden">Recent calls</span>
                <span className="hidden lg:inline">Recent call activity</span>
              </h2>
              <Link
                href="/calls/history"
                className="font-label text-label-md text-primary hover:underline"
              >
                <span className="lg:hidden">View all</span>
                <span className="hidden lg:inline">View call history</span>
              </Link>
            </header>
            <div className="divide-y divide-border">
              {recentCalls.length === 0 ? (
                <p className="py-4 font-body text-body-sm text-muted-text">
                  No recent call attempts recorded.
                </p>
              ) : (
                recentCalls.map((call) => (
                  <Link
                    key={call.id}
                    href={`/calls/history/${call.id}`}
                    className="py-2.5 lg:py-3 flex items-center justify-between gap-gutter-md hover:bg-surface-subtle/50 rounded-sm px-1 -mx-1 transition-colors"
                  >
                    <div>
                      <p className="font-title text-title-md text-primary-text">
                        {call.businessName}
                      </p>
                      <p className="font-body text-body-sm text-muted-text tabular-nums">
                        {call.meta}
                      </p>
                    </div>
                    <StatusBadge
                      label={call.badge}
                      tone={call.tone}
                      size="sm"
                    />
                  </Link>
                ))
              )}
            </div>
          </article>

          {/* Upcoming Demonstrations & Weekly Performance (Desktop) */}
          <article className="hidden lg:flex lg:col-span-6 bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex-col justify-between gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-primary-text">
                Upcoming demonstrations
              </h2>
              <span className="font-body text-body-sm text-muted-text">
                Confirmed calendar
              </span>
            </header>
            <div className="flex flex-col gap-gutter-sm">
              {upcomingDemos.length === 0 ? (
                <p className="font-body text-body-sm text-muted-text">
                  No upcoming demonstrations scheduled yet.
                </p>
              ) : (
                upcomingDemos.map((demo) => (
                  <div
                    key={demo.id}
                    className="p-3 rounded-card bg-surface-subtle border border-border flex items-center justify-between gap-gutter-md"
                  >
                    <div>
                      <p className="font-title text-title-md text-primary-text">
                        {demo.businessName}
                      </p>
                      <p className="font-body text-body-sm text-muted-text tabular-nums">
                        {demo.meta}
                      </p>
                    </div>
                    <StatusBadge label={demo.badge} tone="primary" size="md" />
                  </div>
                ))
              )}
            </div>
            <div className="pt-gutter-sm border-t border-border flex items-center justify-between gap-gutter-md">
              <div>
                <p className="font-label text-label-md text-muted-text">
                  Weekly performance (Mon–Sat)
                </p>
                <p className="font-body text-body-sm text-primary-text tabular-nums">
                  {appMode === "demo"
                    ? `${DEMO_DASHBOARD.weeklySummary} (Demo)`
                    : "Connected backend usage & analytics"}
                </p>
              </div>
              <Link
                href="/reports"
                className="font-label text-label-md text-primary hover:underline"
              >
                View reports
              </Link>
            </div>
          </article>
        </section>
      </main>

      {/* Mobile Full-Screen Ask Billie Sheet (matches mobile reference) */}
      {mobileAskOpen ? (
        <div className="lg:hidden fixed inset-0 z-50 bg-surface-card flex flex-col justify-between p-gutter-md">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-border">
              <div className="flex items-center gap-gutter-sm">
                <MaterialIcon
                  name="auto_awesome"
                  className="text-[20px] text-primary"
                />
                <h2 className="font-headline text-headline-md-mobile text-primary-text">
                  Ask Billie
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileAskOpen(false)}
                aria-label="Close Ask Billie"
                className="w-11 h-11 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>
            <p className="font-body text-body-md text-muted-text">
              What would you like to get done today?
            </p>
            <div className="bg-surface-subtle border border-border rounded-card p-gutter-md">
              <p className="font-body text-body-md text-primary-text">
                4 clinics showed interest this week. Ready to prepare follow-up
                drafts for your review.
              </p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setMobileAskOpen(false);
              sendPromptToBillie(commandInput || "Prepare follow-ups");
            }}
            className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-border"
          >
            <input
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder="Ask Billie..."
              className="flex-1 min-h-[44px] px-3.5 rounded-button bg-surface-subtle border border-border text-body-md text-primary-text"
            />
            <button
              type="submit"
              className="w-11 h-11 rounded-button bg-primary text-on-primary flex items-center justify-center"
            >
              <MaterialIcon name="send" className="text-[20px]" />
            </button>
          </form>
        </div>
      ) : null}
    </WorkspaceShell>
  );
}
