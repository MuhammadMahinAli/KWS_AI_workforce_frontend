"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";

type TabId = "research" | "problems" | "prep" | "postcall";

export function ProspectDetailWorkspace({
  prospectId,
  initialTab = "research",
}: {
  prospectId: string;
  initialTab?: TabId;
}) {
  const appMode = useUiStore((s) => s.appMode);
  const pushToast = useUiStore((s) => s.pushToast);

  const prospects = useDemoStore((s) => s.prospects);
  const updateProspectResearchStatus = useDemoStore(
    (s) => s.updateProspectResearchStatus,
  );
  const approveProspectStrategy = useDemoStore(
    (s) => s.approveProspectStrategy,
  );
  const toggleProspectOptOut = useDemoStore((s) => s.toggleProspectOptOut);

  const prospect = prospects.find((p) => p.id === prospectId) ?? prospects[0];

  const [activeTab, setActiveTab] = useState<TabId>(initialTab);

  if (!prospect) {
    return (
      <WorkspaceShell
        activeNav="prospects"
        breadcrumbs={[
          { label: "Prospects", href: "/prospects" },
          { label: "Not Found" },
        ]}
      >
        <main className="flex-1 p-gutter-xl max-w-[1200px] w-full mx-auto">
          <div className="bg-surface-card border border-border rounded-card-lg p-gutter-lg">
            <h1 className="font-headline text-headline-md text-primary-text">
              Prospect not found
            </h1>
            <Link
              href="/prospects"
              className="mt-4 inline-flex px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label items-center"
            >
              Return to Prospects
            </Link>
          </div>
        </main>
      </WorkspaceShell>
    );
  }

  const observedCount = prospect.researchFindings.filter(
    (f) => f.category === "observed_fact",
  ).length;
  const hypothesisCount = prospect.researchFindings.filter(
    (f) => f.category === "ai_hypothesis",
  ).length;
  const confirmedCount = prospect.researchFindings.filter(
    (f) => f.category === "confirmed_by_business",
  ).length;

  const customDesktopTopBar = (
    <header className="hidden lg:flex h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-xl items-center justify-between gap-gutter-md sticky top-0 z-20">
      <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-sm">
        <Link
          href="/prospects"
          className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          Prospects
        </Link>
        <MaterialIcon name="chevron_right" className="text-[16px] text-muted-text" />
        <span className="font-label text-label-lg text-primary-text">
          {prospect.businessName}
        </span>
      </nav>
      <div className="flex items-center gap-gutter-md">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-on-primary-container font-label text-label-md">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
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
        href="/prospects"
        className="inline-flex items-center gap-1 min-h-[44px] font-label text-label-md text-primary"
      >
        <MaterialIcon name="arrow_back" className="text-[20px]" />
        Prospects
      </Link>
      <button
        type="button"
        onClick={() => setActiveTab("prep")}
        className="px-3.5 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
      >
        Call Prep
      </button>
    </header>
  );

  return (
    <WorkspaceShell
      activeNav="prospects"
      breadcrumbs={[
        { label: "Prospects", href: "/prospects" },
        { label: prospect.businessName },
      ]}
      customDesktopTopBar={customDesktopTopBar}
      mobileHeader={mobileHeader}
      hideFloatingAskBillie
    >
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {/* Profile Header */}
        <section className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-md-mobile lg:text-headline-lg text-primary-text">
                {prospect.businessName}
              </h1>
              <StatusBadge label={prospect.statusLabel} tone="success" size="sm" />
              <StatusBadge
                label={
                  prospect.contact.suppressed
                    ? "Do Not Contact"
                    : prospect.contact.authorized
                      ? "Contact Authorized"
                      : "Pending Consent"
                }
                tone={
                  prospect.contact.suppressed
                    ? "error"
                    : prospect.contact.authorized
                      ? "primary"
                      : "warning"
                }
                size="sm"
              />
            </div>
            <p className="font-body text-body-sm lg:text-body-md text-muted-text tabular-nums">
              {prospect.industry} • {prospect.location} • {prospect.contactPerson} •{" "}
              {prospect.phoneDisplay}
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() =>
                toggleProspectOptOut(prospect.id, !prospect.contact.suppressed)
              }
              className="px-4 min-h-[44px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-muted-text hover:text-error"
            >
              {prospect.contact.suppressed ? "Suppressed (DNC)" : "Mark Opt-Out"}
            </button>
            <button
              type="button"
              onClick={() =>
                pushToast({
                  title: "Research refreshed",
                  description:
                    appMode === "demo"
                      ? "Synthetic observation metadata updated."
                      : "Live research refresh requires configured website worker.",
                  tone: "info",
                })
              }
              className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text hover:border-primary"
            >
              <MaterialIcon name="refresh" className="text-[18px]" />
              Refresh Research
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("prep")}
              className="inline-flex items-center gap-1.5 px-5 min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-deep-blue"
            >
              <MaterialIcon name="call" className="text-[18px]" />
              Prepare &amp; Authorize Call
            </button>
          </div>
        </section>

        {/* Contact Verification Separation Banner */}
        <section className="bg-surface-card border border-border rounded-card p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-primary-text">
            Contact Verification &amp; Eligibility:
          </span>
          <div className="flex flex-wrap items-center gap-2 text-label-sm font-label">
            <StatusBadge
              label={`Format: ${prospect.contact.formatValid ? "Valid" : "Invalid"}`}
              tone={prospect.contact.formatValid ? "success" : "error"}
              size="sm"
            />
            <StatusBadge
              label={`Official Source: ${prospect.contact.officialMatch}`}
              tone={
                prospect.contact.officialMatch === "verified"
                  ? "success"
                  : "warning"
              }
              size="sm"
            />
            <StatusBadge
              label={`Cross-Source: ${prospect.contact.crossSource}`}
              tone="neutral"
              size="sm"
            />
            <StatusBadge
              label={`Reachability: ${prospect.contact.reachability}`}
              tone="neutral"
              size="sm"
            />
          </div>
        </section>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Prospect intelligence sections"
          className="grid grid-cols-3 lg:flex items-center gap-1 bg-surface-card p-1 lg:p-1.5 rounded-button lg:rounded-card border border-border lg:w-fit shadow-sm"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "research"}
            onClick={() => setActiveTab("research")}
            className={
              activeTab === "research"
                ? "py-2 lg:px-4 rounded-sm lg:rounded-button bg-primary text-on-primary font-label text-label-sm lg:text-label-lg"
                : "py-2 lg:px-4 rounded-sm lg:rounded-button text-muted-text hover:text-primary-text font-label text-label-sm lg:text-label-lg"
            }
          >
            <span className="lg:hidden">Research</span>
            <span className="hidden lg:inline">AI Research Report</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "problems"}
            onClick={() => setActiveTab("problems")}
            className={
              activeTab === "problems"
                ? "py-2 lg:px-4 rounded-sm lg:rounded-button bg-primary text-on-primary font-label text-label-sm lg:text-label-lg"
                : "py-2 lg:px-4 rounded-sm lg:rounded-button text-muted-text hover:text-primary-text font-label text-label-sm lg:text-label-lg"
            }
          >
            <span className="lg:hidden">Problems</span>
            <span className="hidden lg:inline">
              Problems &amp; Solutions ({prospect.problemsSolutions.length})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "prep"}
            onClick={() => setActiveTab("prep")}
            className={`hidden lg:inline-flex ${
              activeTab === "prep"
                ? "px-4 py-2 rounded-button bg-primary text-on-primary font-label text-label-lg"
                : "px-4 py-2 rounded-button text-muted-text hover:text-primary-text font-label text-label-lg"
            }`}
          >
            Call Preparation
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "postcall"}
            onClick={() => setActiveTab("postcall")}
            className={
              activeTab === "postcall"
                ? "py-2 lg:px-4 rounded-sm lg:rounded-button bg-primary text-on-primary font-label text-label-sm lg:text-label-lg"
                : "py-2 lg:px-4 rounded-sm lg:rounded-button text-muted-text hover:text-primary-text font-label text-label-sm lg:text-label-lg"
            }
          >
            <span className="lg:hidden">Post-Call</span>
            <span className="hidden lg:inline">Post-Call Intelligence</span>
          </button>
        </div>

        {/* TAB 1: AI RESEARCH REPORT */}
        {activeTab === "research" ? (
          <section className="flex flex-col gap-gutter-md">
            <div className="hidden lg:flex flex-wrap items-center justify-between gap-gutter-sm bg-surface-card border border-border rounded-card p-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <StatusBadge
                  label={`Observed Facts (${observedCount})`}
                  tone="success"
                />
                <StatusBadge
                  label={`AI Hypotheses (${hypothesisCount})`}
                  tone="warning"
                />
                <StatusBadge
                  label={`Confirmed by Business (${confirmedCount})`}
                  tone="primary"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  pushToast({
                    title: "Research approved",
                    description: "Approved findings are ready for call strategy.",
                    tone: "success",
                  })
                }
                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
              >
                Approve Research for Calls
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
              {prospect.researchFindings.length === 0 ? (
                <div className="col-span-2 bg-surface-card border border-border rounded-card p-gutter-lg text-center">
                  <p className="font-title text-title-md text-primary-text">
                    No research findings saved yet
                  </p>
                  <p className="font-body text-body-sm text-muted-text mt-1">
                    Ask Billie to research this business or add reviewed evidence.
                  </p>
                </div>
              ) : (
                prospect.researchFindings.map((rf) => (
                  <article
                    key={rf.id}
                    className="bg-surface-card border border-border rounded-card p-gutter-md flex flex-col gap-2 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-title text-title-md text-primary-text">
                        {rf.title}
                      </h2>
                      <StatusBadge
                        label={
                          rf.category === "observed_fact"
                            ? "Observed Fact"
                            : rf.category === "ai_hypothesis"
                              ? "AI Hypothesis"
                              : "Confirmed"
                        }
                        tone={
                          rf.category === "observed_fact"
                            ? "success"
                            : rf.category === "ai_hypothesis"
                              ? "warning"
                              : "primary"
                        }
                        size="sm"
                      />
                    </div>
                    <p className="font-body text-body-md text-primary-text">
                      {rf.text}
                    </p>
                    <p className="font-body text-body-sm text-muted-text">
                      <strong>Source:</strong> {rf.source} •{" "}
                      <strong>Date:</strong> {rf.observedAt} •{" "}
                      <strong>Impact:</strong> {rf.impact}
                    </p>
                    <div className="flex items-center gap-gutter-sm pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateProspectResearchStatus(
                            prospect.id,
                            rf.id,
                            "approved",
                          )
                        }
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        {rf.status === "approved" ? "Approved" : "Approve"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateProspectResearchStatus(
                            prospect.id,
                            rf.id,
                            "rejected",
                          )
                        }
                        className="font-label text-label-md text-muted-text hover:text-error"
                      >
                        {rf.status === "rejected" ? "Rejected" : "Reject"}
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        ) : null}

        {/* TAB 2: PROBLEMS & SOLUTIONS */}
        {activeTab === "problems" ? (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md lg:gap-gutter-lg">
            {prospect.problemsSolutions.length === 0 ? (
              <div className="bg-surface-card border border-border rounded-card p-gutter-lg">
                <p className="font-body text-body-md text-muted-text">
                  No problem-to-solution mappings confirmed yet.
                </p>
              </div>
            ) : (
              prospect.problemsSolutions.map((ps) => (
                <article
                  key={ps.id}
                  className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between">
                    <StatusBadge
                      label={
                        ps.status === "confirmed"
                          ? "Confirmed by Business"
                          : "AI Hypothesis"
                      }
                      tone={ps.status === "confirmed" ? "primary" : "warning"}
                      size="sm"
                    />
                    <span className="font-label text-label-md text-primary">
                      {ps.impact} Impact
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-md-mobile lg:text-headline-md text-primary-text">
                    {ps.problemTitle}
                  </h2>
                  <p className="font-body text-body-sm text-muted-text">
                    <strong>Evidence:</strong> {ps.evidence}
                  </p>
                  <div className="p-3 rounded-card bg-surface-subtle border border-border flex flex-col gap-1">
                    <span className="font-label text-label-md text-primary-text">
                      Relevant KWS Solution: {ps.solutionName}
                    </span>
                    <p className="font-body text-body-sm text-muted-text">
                      <strong>Value Proposition:</strong> {ps.valueProposition}
                    </p>
                  </div>
                </article>
              ))
            )}
          </section>
        ) : null}

        {/* TAB 3: CALL PREPARATION */}
        {activeTab === "prep" ? (
          <section className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-border">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-headline text-headline-md text-primary-text">
                    Flexible Conversation Plan
                  </h2>
                  <StatusBadge
                    label={
                      prospect.strategy.status === "approved"
                        ? `Approved v${prospect.strategy.revision}`
                        : `Draft v${prospect.strategy.revision}`
                    }
                    tone={
                      prospect.strategy.status === "approved"
                        ? "success"
                        : "warning"
                    }
                    size="sm"
                  />
                </div>
                <p className="font-body text-body-sm text-muted-text">
                  Billie introduces itself transparently, asks permission, listens
                  first, and only recommends solutions if justified.
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    approveProspectStrategy(prospect.id);
                    pushToast({
                      title: "Call strategy approved",
                      description: `Revision v${prospect.strategy.revision} ready for campaign launch.`,
                      tone: "success",
                    });
                  }}
                  className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
                >
                  Approve &amp; Authorize Call
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
              <div className="p-gutter-md rounded-card bg-surface-subtle border border-border flex flex-col gap-1">
                <span className="font-label text-label-md text-muted-text">
                  Opening Conversation ({prospect.strategy.openingHookType})
                </span>
                <p className="font-body text-body-md text-primary-text">
                  {prospect.strategy.openingHook}
                </p>
              </div>
              <div className="p-gutter-md rounded-card bg-surface-subtle border border-border flex flex-col gap-1">
                <span className="font-label text-label-md text-muted-text">
                  Discovery Questions &amp; Next Step
                </span>
                <ul className="list-disc pl-4 font-body text-body-md text-primary-text space-y-1">
                  {prospect.strategy.discoveryQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
                <p className="font-body text-body-sm text-muted-text mt-2">
                  <strong>Next step:</strong> {prospect.strategy.desiredNextStep}
                </p>
              </div>
              <div className="p-gutter-md rounded-card bg-surface-subtle border border-border flex flex-col gap-1">
                <span className="font-label text-label-md text-muted-text">
                  AI Identity Disclosure
                </span>
                <p className="font-body text-body-sm text-primary-text">
                  {prospect.strategy.aiIdentityDisclosure}
                </p>
              </div>
              <div className="p-gutter-md rounded-card bg-surface-subtle border border-border flex flex-col gap-1">
                <span className="font-label text-label-md text-muted-text">
                  Respectful Exit
                </span>
                <p className="font-body text-body-sm text-primary-text">
                  {prospect.strategy.respectfulExit}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {/* TAB 4: POST-CALL INTELLIGENCE */}
        {activeTab === "postcall" ? (
          <section className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-border">
              <div>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Call Summary • {prospect.lastContactLabel}
                </h2>
                <p className="font-body text-body-sm text-muted-text">
                  Next Action:{" "}
                  <strong className="text-primary-text">
                    {prospect.nextAction}
                  </strong>
                </p>
              </div>
              <Link
                href="/ai-employee"
                className="px-4 min-h-[40px] rounded-button bg-primary-soft text-on-primary-container font-label text-label-md inline-flex items-center gap-1.5"
              >
                <MaterialIcon name="school" className="text-[18px]" />
                Teach Billie From This Call
              </Link>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
              <div className="p-gutter-md rounded-card bg-surface-subtle border border-border">
                <h3 className="font-title text-title-md text-primary-text mb-1">
                  Latest Conversation Summary
                </h3>
                <p className="font-body text-body-md text-muted-text">
                  {prospect.latestConversationSummary}
                </p>
              </div>
              <div className="p-gutter-md rounded-card bg-surface-subtle border border-border">
                <h3 className="font-title text-title-md text-primary-text mb-1">
                  Notes &amp; Follow-up
                </h3>
                <p className="font-body text-body-md text-muted-text">
                  {prospect.notes || "No founder notes recorded."}
                </p>
              </div>
            </div>
          </section>
        ) : null}
      </main>
    </WorkspaceShell>
  );
}
