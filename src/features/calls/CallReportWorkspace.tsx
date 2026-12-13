"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";

const SPEEDS = ["1.0x", "1.25x", "1.5x"] as const;

export function CallReportWorkspace({ callId }: { callId: string }) {
  const router = useRouter();
  const appMode = useUiStore((s) => s.appMode);
  const openAskBillie = useUiStore((s) => s.openAskBillie);
  const pushToast = useUiStore((s) => s.pushToast);

  const callAttempts = useDemoStore((s) => s.callAttempts);
  const createFollowUp = useDemoStore((s) => s.createFollowUp);

  const attempt =
    callAttempts.find((a) => a.id === callId) ?? callAttempts[0];

  const [speedIdx, setSpeedIdx] = useState(0);
  const [activeMarker, setActiveMarker] = useState<string>("01:18");
  const [transcriptQuery, setTranscriptQuery] = useState("");
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [followUpModalOpen, setFollowUpModalOpen] = useState(false);
  const [followUpTime, setFollowUpTime] = useState("2026-12-14T11:00");
  const [followUpPlan, setFollowUpPlan] = useState(
    "Follow up with bilingual AI Receptionist demo details and pricing.",
  );

  const filteredTranscript = useMemo(() => {
    if (!attempt) return [];
    const q = transcriptQuery.trim().toLowerCase();
    if (!q) return attempt.transcript;
    return attempt.transcript.filter(
      (seg) =>
        seg.text.toLowerCase().includes(q) ||
        seg.speaker.toLowerCase().includes(q),
    );
  }, [attempt, transcriptQuery]);

  if (!attempt) {
    return (
      <WorkspaceShell
        activeNav="calls"
        breadcrumbs={[
          { label: "Calls", href: "/calls" },
          { label: "Call Report" },
        ]}
      >
        <main className="p-gutter-xl">Call attempt not found.</main>
      </WorkspaceShell>
    );
  }

  const jumpToTimestamp = (ts: string) => {
    setActiveMarker(ts);
    const el = document.getElementById(`seg-${ts}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleBookDemo = () => {
    setBookModalOpen(false);
    pushToast({
      title: "Simulated demo booked",
      description: `Confirmed synthetic demo slot for ${attempt.businessName}.`,
      tone: "success",
    });
  };

  const handleCreateFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    createFollowUp({
      attemptId: attempt.id,
      scheduledAtIso: new Date(followUpTime).toISOString(),
      agreedTimeLabel: new Date(followUpTime).toLocaleString(),
      channel: "WhatsApp",
      planText: followUpPlan,
    });
    setFollowUpModalOpen(false);
    pushToast({
      title: "Follow-up draft created",
      description: "Review and approve it in Campaign Follow-ups.",
      tone: "success",
    });
  };

  const customDesktopTopBar = (
    <header className="hidden lg:flex h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-xl items-center justify-between gap-gutter-md sticky top-0 z-20">
      <div className="flex items-center gap-gutter-sm">
        <Link
          href="/calls/history"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-button bg-surface-card border border-border text-primary-text hover:border-primary font-label text-label-md"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          <span>Call History</span>
        </Link>
        <span className="font-label text-label-lg text-primary-text">
          Call Intelligence Report
        </span>
        {attempt.isSimulated ? (
          <StatusBadge label="Simulated Call" tone="primary" size="sm" />
        ) : null}
      </div>

      <div className="flex items-center gap-gutter-md">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-on-primary-container font-label text-label-md">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
          {appMode === "connected" ? "Connected Mode" : "Demonstration Mode"}
        </span>
        <button
          type="button"
          onClick={() =>
            openAskBillie(
              `Analyze the call with ${attempt.businessName} (${attempt.dateTimeLabel})`,
              attempt.id,
            )
          }
          className="inline-flex items-center gap-gutter-sm px-3.5 min-h-[40px] rounded-button bg-surface-card border border-border text-muted-text hover:border-primary hover:text-primary-text"
        >
          <MaterialIcon name="auto_awesome" className="text-[18px] text-primary" />
          <span className="font-body text-body-sm">Ask Billie...</span>
        </button>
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
          href="/calls/history"
          aria-label="Back to Calls"
          className="w-10 h-10 rounded-button bg-surface-card border border-border flex items-center justify-center text-primary-text"
        >
          <MaterialIcon name="arrow_back" className="text-[20px]" />
        </Link>
        <h1 className="font-headline text-title-md text-primary-text">
          Call Intelligence
        </h1>
      </div>
      <button
        type="button"
        onClick={() =>
          openAskBillie(
            `Discuss call with ${attempt.businessName}`,
            attempt.id,
          )
        }
        className="px-3 min-h-[36px] rounded-button bg-primary text-on-primary font-label text-label-md inline-flex items-center"
      >
        Discuss
      </button>
    </header>
  );

  return (
    <WorkspaceShell
      activeNav="calls"
      breadcrumbs={[
        { label: "Calls", href: "/calls" },
        { label: "Call Intelligence Report" },
      ]}
      customDesktopTopBar={customDesktopTopBar}
      mobileHeader={mobileHeader}
    >
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {/* 1. Call Overview & Next Actions */}
        <section className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-gutter-md lg:gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-md-mobile lg:text-headline-lg text-primary-text">
                {attempt.businessName}
              </h1>
              <StatusBadge label={attempt.outcomeLabel} tone="success" size="sm" />
              <StatusBadge
                label={
                  attempt.intentVerified
                    ? attempt.buyingIntent
                    : `${attempt.buyingIntent} (Sim)`
                }
                tone="primary"
                size="sm"
              />
            </div>
            <p className="font-body text-body-sm lg:text-body-md text-muted-text tabular-nums">
              Contact: {attempt.contactPerson} ({attempt.contactRole}) •
              Campaign: {attempt.campaignName} • {attempt.dateTimeLabel} •{" "}
              {attempt.durationLabel} • Cost (Sim): RM{" "}
              {attempt.costMyr.toFixed(2)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() =>
                openAskBillie(
                  `Discuss call intelligence for ${attempt.businessName}`,
                  attempt.id,
                )
              }
              className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-button bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label text-label-md shadow-sm"
            >
              <MaterialIcon name="chat" className="text-[18px]" />
              <span>Discuss with Billie</span>
            </button>
            <button
              type="button"
              onClick={() => setFollowUpModalOpen(true)}
              className="px-4 min-h-[44px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text"
            >
              Prepare Follow-up
            </button>
            <button
              type="button"
              onClick={() => setBookModalOpen(true)}
              className="px-4 min-h-[44px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text"
            >
              Book Demo
            </button>
            <Link
              href={`/prospects/${attempt.prospectId}`}
              className="px-4 min-h-[44px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text inline-flex items-center"
            >
              Open Prospect
            </Link>
          </div>
        </section>

        {/* 2. Audio Player & Clickable Conversation Engagement Timeline */}
        <section className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                disabled={!attempt.recordingAvailable}
                title={
                  attempt.recordingAvailable
                    ? "Play recording"
                    : "Audio recording unavailable in simulation mode"
                }
                aria-label="Play recording"
                className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <MaterialIcon name="play_arrow" className="text-[24px]" />
              </button>
              <div>
                <h2 className="font-headline text-title-lg text-primary-text">
                  Call Recording &amp; Engagement Timeline
                </h2>
                <p className="font-body text-body-sm text-muted-text tabular-nums">
                  {attempt.recordingAvailable
                    ? `${activeMarker} / ${attempt.durationLabel}`
                    : `Recording unavailable (Simulated call) • ${activeMarker} / ${attempt.durationLabel} • Click marker to jump`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
                className="px-3 py-1.5 rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text tabular-nums"
              >
                {SPEEDS[speedIdx]}
              </button>
              <button
                type="button"
                disabled={!attempt.recordingAvailable}
                className="px-3 py-1.5 rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text inline-flex items-center gap-1 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <MaterialIcon name="download" className="text-[16px]" />
                <span>Audio</span>
              </button>
            </div>
          </div>

          <div className="bg-surface-subtle border border-border rounded-card p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-1 h-10">
              {[4, 7, 9, 5, 8, 6, 4, 8, 6, 9, 5, 3].map((h, i) => (
                <span
                  key={i}
                  className={`flex-1 rounded-full ${
                    i < 6 ? "bg-primary" : "bg-border-strong"
                  }`}
                  style={{ height: `${h * 4}px` }}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {attempt.timelineMarkers.map((m) => (
                <button
                  key={m.timestamp}
                  type="button"
                  onClick={() => jumpToTimestamp(m.timestamp)}
                  className={`px-2.5 py-1 rounded-full font-label text-label-sm tabular-nums ${
                    m.tone === "warning"
                      ? "bg-warning-container text-on-warning-container"
                      : m.tone === "primary"
                        ? "bg-primary-soft text-on-primary-container"
                        : m.tone === "success"
                          ? "bg-success-container text-on-success-container"
                          : "bg-surface-card border border-border text-primary-text hover:border-primary"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Buying Intent & Customer Reaction */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-stretch">
          <article className="lg:col-span-6 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-primary-text">
                Buying Intent Analysis
              </h2>
              <StatusBadge label={attempt.buyingIntent} tone="success" size="sm" />
            </div>
            <p className="font-body text-body-sm text-muted-text">
              Observed interest signals (not a purchase commitment):
            </p>
            <ul className="flex flex-col gap-2 text-body-sm text-primary-text">
              {attempt.buyingSignals.map((sig, i) => (
                <li
                  key={i}
                  className="p-2.5 rounded-card bg-surface-subtle border border-border"
                >
                  <strong>{sig.timestamp}</strong> — {sig.text}
                </li>
              ))}
            </ul>
          </article>

          <article className="lg:col-span-6 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-primary-text">
                Customer Reaction Signals
              </h2>
              <StatusBadge label="Observable Only" tone="primary" size="sm" />
            </div>
            <p className="font-body text-body-sm text-muted-text">
              Based strictly on conversation pacing and phrasing:
            </p>
            <ul className="flex flex-col gap-2 text-body-sm text-primary-text">
              {attempt.reactionSignals.map((sig, i) => (
                <li
                  key={i}
                  className="p-2.5 rounded-card bg-surface-subtle border border-border"
                >
                  <strong>{sig.timestampRange}:</strong> {sig.text}
                </li>
              ))}
            </ul>
          </article>
        </div>

        {/* 4. Business Intelligence & Objection Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-stretch">
          <article className="lg:col-span-6 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-primary-text">
              Business Intelligence Captured
            </h2>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="p-3 rounded-card bg-surface-subtle border border-border">
                <span className="font-label text-label-sm text-muted-text">
                  Confirmed Bottleneck
                </span>
                <p className="font-title text-title-md text-primary-text mt-1">
                  {attempt.confirmedBottleneck}
                </p>
              </div>
              <div className="p-3 rounded-card bg-surface-subtle border border-border">
                <span className="font-label text-label-sm text-muted-text">
                  Current Tools
                </span>
                <p className="font-title text-title-md text-primary-text mt-1">
                  {attempt.currentTools}
                </p>
              </div>
            </div>
          </article>

          <article className="lg:col-span-6 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-primary-text">
              Objection Analysis
            </h2>
            {attempt.objections.length === 0 ? (
              <p className="font-body text-body-sm text-muted-text">
                No objections recorded in this attempt.
              </p>
            ) : (
              attempt.objections.map((obj, i) => (
                <div
                  key={i}
                  className="p-3 rounded-card bg-surface-subtle border border-border flex flex-col gap-1"
                >
                  {obj.resolvedAt ? (
                    <StatusBadge
                      label={`Resolved at ${obj.resolvedAt}`}
                      tone="warning"
                      size="sm"
                      className="w-fit"
                    />
                  ) : null}
                  <p className="font-body text-body-sm text-primary-text">
                    <strong>Objection:</strong> “{obj.objection}” →{" "}
                    <strong>Response:</strong> {obj.response}
                  </p>
                </div>
              ))
            )}
          </article>
        </div>

        {/* 5. Complete Searchable Transcript */}
        <section className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-primary-text">
              Complete Searchable Transcript
            </h2>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div className="relative flex items-center w-64">
                <MaterialIcon
                  name="search"
                  className="text-[18px] text-muted-text absolute left-3 pointer-events-none"
                />
                <input
                  type="search"
                  value={transcriptQuery}
                  onChange={(e) => setTranscriptQuery(e.target.value)}
                  placeholder="Search transcript..."
                  className="w-full min-h-[36px] pl-9 pr-3 rounded-button bg-surface-subtle border border-border text-body-sm text-primary-text"
                />
              </div>
              <button
                type="button"
                onClick={() => router.push("/ai-employee")}
                className="px-3.5 min-h-[36px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary inline-flex items-center"
              >
                Teach Billie From This Call
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-body-md">
            {filteredTranscript.length === 0 ? (
              <p className="font-body text-body-sm text-muted-text py-4">
                {attempt.failureReason ||
                  "Transcript is unavailable or expired for this call attempt."}
              </p>
            ) : (
              filteredTranscript.map((seg) => (
                <div
                  key={seg.id}
                  id={`seg-${seg.timestamp}`}
                  className={`p-3 rounded-card border ${
                    seg.highlighted
                      ? "bg-success-container/40 border-success/30"
                      : "bg-surface-subtle border-border"
                  }`}
                >
                  <span
                    className={`font-label text-label-sm tabular-nums ${
                      seg.highlighted
                        ? "text-on-success-container"
                        : seg.role === "prospect"
                          ? "text-primary"
                          : "text-muted-text"
                    }`}
                  >
                    {seg.timestamp} • {seg.speaker}
                  </span>
                  <p className="text-primary-text mt-0.5">{seg.text}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Book Demo Modal */}
      {bookModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Book Demonstration"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-md bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-primary-text">
              Confirm Synthetic Demo Slot
            </h2>
            <p className="font-body text-body-sm text-muted-text">
              Reserve Thursday 2:30 PM MYT for {attempt.businessName} (synthetic
              calendar).
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setBookModalOpen(false)}
                className="px-4 min-h-[40px] rounded-button border border-border font-label text-label-md text-primary-text"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBookDemo}
                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
              >
                Confirm Slot
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Prepare Follow-up Modal */}
      {followUpModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Prepare Follow-up"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <form
            onSubmit={handleCreateFollowUp}
            className="w-full max-w-md bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-headline-md text-primary-text">
              Prepare Follow-up Draft
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary-text">
                Proposed Callback / Message Time
              </span>
              <input
                type="datetime-local"
                value={followUpTime}
                onChange={(e) => setFollowUpTime(e.target.value)}
                className="min-h-[40px] px-3 rounded-button border border-border text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary-text">
                Follow-up Plan
              </span>
              <textarea
                rows={3}
                value={followUpPlan}
                onChange={(e) => setFollowUpPlan(e.target.value)}
                className="p-3 rounded-button border border-border text-body-sm"
              />
            </label>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setFollowUpModalOpen(false)}
                className="px-4 min-h-[40px] rounded-button border border-border font-label text-label-md text-primary-text"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
              >
                Save Follow-up Draft
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </WorkspaceShell>
  );
}
