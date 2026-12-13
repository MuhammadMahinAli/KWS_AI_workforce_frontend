"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";

type WizardStage = 1 | 2 | 3 | 4 | 5;

const STAGE_LABELS: { stage: WizardStage; desktop: string; mobile: string }[] = [
  { stage: 1, desktop: "1. Target", mobile: "Target" },
  { stage: 2, desktop: "2. Research", mobile: "Research" },
  { stage: 3, desktop: "3. Strategy", mobile: "Strategy" },
  { stage: 4, desktop: "4. Review", mobile: "Review" },
  { stage: 5, desktop: "5. Launch", mobile: "Launch" },
];

export function CampaignWizardWorkspace() {
  const router = useRouter();
  const appMode = useUiStore((s) => s.appMode);
  const pushToast = useUiStore((s) => s.pushToast);
  const launchDemoCampaign = useDemoStore((s) => s.launchDemoCampaign);

  const [stage, setStage] = useState<WizardStage>(1);
  const [billiePanelOpen, setBilliePanelOpen] = useState(true);
  const [mobileBillieOpen, setMobileBillieOpen] = useState(false);
  const [researchDrawerOpen, setResearchDrawerOpen] = useState(false);

  // Stage 1 state
  const [campaignName, setCampaignName] = useState(
    "KL & PJ Aesthetic Clinics Outreach",
  );
  const [industry, setIndustry] = useState("Aesthetic Clinics");
  const [location, setLocation] = useState("Kuala Lumpur & Petaling Jaya");
  const [maxBusinesses, setMaxBusinesses] = useState(30);
  const [solutions, setSolutions] = useState("AI Receptionist, Reminder Workflow");
  const [languages, setLanguages] = useState("English, Bahasa Melayu");
  const [businessSize, setBusinessSize] = useState("1–5 branches (SME)");
  const [exclusions, setExclusions] = useState(
    "Existing clients, DNC list, Closed",
  );
  const [researchBudget, setResearchBudget] = useState("RM 15.00");
  const [researchOnly, setResearchOnly] = useState(false);
  const [objectivePreset, setObjectivePreset] = useState(
    "Arrange product demonstrations",
  );
  const [sourcingMethod, setSourcingMethod] = useState<
    "discovery" | "existing" | "csv"
  >("discovery");
  const [nlPrompt, setNlPrompt] = useState(
    "Find 30 aesthetic clinics around Kuala Lumpur and Petaling Jaya. Research their appointment and customer service processes, identify genuine business opportunities and prepare a campaign to arrange personalized demonstrations.",
  );

  // Stage 3 state
  const [selectedStrategyBiz, setSelectedStrategyBiz] = useState("lumina");
  const [selectedHook, setSelectedHook] = useState("Problem-discovery");
  const [approvedStrategies, setApprovedStrategies] = useState<string[]>([
    "lumina",
  ]);
  const [billieInstruction, setBillieInstruction] = useState("");

  // Launch state
  const [launchedId, setLaunchedId] = useState<string | null>(null);
  const [launching, setLaunching] = useState(false);

  const handleSaveDraft = () => {
    pushToast({
      title: "Campaign draft saved",
      description: `${campaignName} saved at Stage ${stage}.`,
      tone: "success",
    });
  };

  const handleLaunchCampaign = async () => {
    if (launching) return;
    setLaunching(true);
    try {
      if (appMode === "demo") {
        const created = launchDemoCampaign({
          name: campaignName,
          industry,
          presetObjective: objectivePreset,
          prospectIds: ["pros-lumina", "pros-dentalcare"],
          budgetMyr: 45,
          scheduledLabel: "Pilot (5/5) • Mon–Fri 9:30 AM MYT",
          researchOnly,
        });
        setLaunchedId(created.id);
        setStage(5);
        pushToast({
          title: researchOnly
            ? "Research-only run completed"
            : "Pilot campaign authorized",
          description: `${created.name} launched in Demonstration Mode.`,
          tone: "success",
        });
        return;
      }

      pushToast({
        title: "Connected launch requires reviewed strategy ID",
        description:
          "Use Billie Chat to approve discovery and strategy first, then create/review/approve/launch via /api/kws/billie/campaign-drafts.",
        tone: "info",
      });
    } finally {
      setLaunching(false);
    }
  };

  const customDesktopTopBar = (
    <header className="hidden lg:flex h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-xl items-center justify-between gap-gutter-md sticky top-0 z-20">
      <div className="flex items-center gap-gutter-sm">
        <Link
          href="/calls"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-button bg-surface-card border border-border text-primary-text hover:border-primary font-label text-label-md"
        >
          <MaterialIcon name="arrow_back" className="text-[18px]" />
          <span>Calls</span>
        </Link>
        <span className="font-label text-label-lg text-primary-text">
          {campaignName}
        </span>
        <StatusBadge label="Draft Saved" tone="warning" size="sm" />
      </div>
      <div className="flex items-center gap-gutter-md">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-on-primary-container font-label text-label-md">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
          {appMode === "connected" ? "Connected Mode" : "Demonstration Mode"}
        </span>
        <button
          type="button"
          onClick={() => setBilliePanelOpen((v) => !v)}
          className="inline-flex items-center gap-gutter-sm px-3.5 min-h-[40px] rounded-button bg-surface-card border border-border text-primary-text hover:border-primary transition-colors duration-state-change"
        >
          <MaterialIcon name="auto_awesome" className="text-[18px] text-primary" />
          <span className="font-label text-label-md">Billie Assistant</span>
        </button>
        <div className="flex items-center gap-gutter-sm pl-1 pr-2 py-1">
          <img
            src="/images/mahin-avatar.svg"
            alt="Mahin"
            className="w-8 h-8 rounded-full object-cover border border-border"
          />
          <span className="font-label text-label-md text-primary-text">
            Mahin
          </span>
        </div>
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
          <MaterialIcon name="close" className="text-[20px]" />
        </Link>
        <div>
          <h1 className="font-headline text-title-md text-primary-text leading-tight">
            New Campaign
          </h1>
          <p className="font-body text-label-sm text-muted-text">
            Draft Saved • Stage {stage} of 5
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setMobileBillieOpen(true)}
        className="px-3 min-h-[36px] rounded-button bg-primary-soft text-on-primary-container font-label text-label-sm inline-flex items-center gap-1"
      >
        <MaterialIcon name="auto_awesome" className="text-[16px]" />
        <span>Billie</span>
      </button>
    </header>
  );

  return (
    <WorkspaceShell
      activeNav="calls"
      breadcrumbs={[
        { label: "Calls", href: "/calls" },
        { label: campaignName },
      ]}
      customDesktopTopBar={customDesktopTopBar}
      mobileHeader={mobileHeader}
      hideMobileBottomNav
      hideFloatingAskBillie
    >
      {/* Desktop 5-Stage Progress Indicator */}
      <div className="hidden lg:flex bg-surface-card/80 border-b border-border px-gutter-xl py-3 items-center justify-between gap-gutter-md">
        <nav aria-label="Campaign creation stages" className="flex items-center gap-2">
          {STAGE_LABELS.map((s, idx) => (
            <React.Fragment key={s.stage}>
              {idx > 0 ? (
                <MaterialIcon
                  name="chevron_right"
                  className="text-[16px] text-muted-text"
                />
              ) : null}
              <button
                type="button"
                onClick={() => setStage(s.stage)}
                className={
                  stage === s.stage
                    ? "px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-1.5"
                    : "px-4 py-1.5 rounded-full bg-surface-subtle border border-border text-muted-text hover:text-primary-text font-label text-label-md inline-flex items-center gap-1.5"
                }
              >
                <span>{s.desktop}</span>
              </button>
            </React.Fragment>
          ))}
        </nav>
        <span className="font-body text-body-sm text-muted-text">
          Auto-saved • Resumable draft
        </span>
      </div>

      {/* Mobile Compact 5-Stage Indicator */}
      <div className="lg:hidden bg-surface-card border-b border-border px-gutter-md py-2 grid grid-cols-5 gap-1 text-center">
        {STAGE_LABELS.map((s) => (
          <button
            key={s.stage}
            type="button"
            onClick={() => setStage(s.stage)}
            className={
              stage === s.stage
                ? "py-1.5 rounded-sm bg-primary text-on-primary font-label text-label-sm"
                : "py-1.5 rounded-sm text-muted-text font-label text-label-sm"
            }
          >
            {s.mobile}
          </button>
        ))}
      </div>

      {/* Body + Collapsible Billie Panel */}
      <div className="flex-1 flex min-w-0">
        <main className="flex-1 min-w-0 p-gutter-md lg:p-gutter-xl pb-28 max-w-[1120px] mx-auto flex flex-col gap-gutter-md lg:gap-gutter-lg">
          {/* STAGE 1: TARGET */}
          {stage === 1 ? (
            <section className="flex flex-col gap-gutter-md lg:gap-gutter-lg">
              <article className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <img
                    src="/images/billie-avatar.svg"
                    alt="Billie"
                    className="w-10 h-10 rounded-full object-cover border border-primary-container"
                  />
                  <div>
                    <h1 className="font-headline text-headline-md-mobile lg:text-headline-md text-primary-text">
                      Tell Billie what you want to achieve.
                    </h1>
                    <p className="hidden lg:block font-body text-body-sm text-muted-text">
                      Describe your target businesses, location, and goal in plain
                      language. Billie extracts the structured plan below.
                    </p>
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={nlPrompt}
                  onChange={(e) => setNlPrompt(e.target.value)}
                  className="w-full p-gutter-md rounded-card bg-surface-subtle border border-border text-body-sm lg:text-body-md text-primary-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label text-label-sm text-muted-text">
                      Objective Preset:
                    </span>
                    {[
                      "Arrange product demonstrations",
                      "Discover business problems",
                      "Find qualified opportunities",
                      "Follow up existing prospects",
                    ].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setObjectivePreset(preset)}
                        className={
                          objectivePreset === preset
                            ? "px-3 py-1 rounded-full bg-primary-soft text-on-primary-container font-label text-label-sm"
                            : "px-3 py-1 rounded-full bg-surface-subtle border border-border text-muted-text font-label text-label-sm"
                        }
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-button bg-surface-subtle border border-border cursor-pointer">
                    <input
                      type="checkbox"
                      checked={researchOnly}
                      onChange={(e) => setResearchOnly(e.target.checked)}
                      className="w-4 h-4 rounded-sm text-primary"
                    />
                    <span className="font-label text-label-sm text-primary-text">
                      Research Only (Never Call)
                    </span>
                  </label>
                </div>
              </article>

              <article className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-title-lg text-primary-text">
                    Structured Campaign Parameters
                  </h2>
                  <StatusBadge label="Extracted by Billie" tone="success" size="sm" />
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-gutter-sm lg:gap-gutter-md">
                  <label className="flex flex-col gap-1 col-span-2 lg:col-span-1">
                    <span className="font-label text-label-sm text-muted-text">
                      Campaign Name
                    </span>
                    <input
                      type="text"
                      value={campaignName}
                      onChange={(e) => setCampaignName(e.target.value)}
                      className="min-h-[40px] px-3 rounded-button border border-border text-body-sm text-primary-text"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-muted-text">
                      Target Industry
                    </span>
                    <input
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="min-h-[40px] px-3 rounded-button border border-border text-body-sm text-primary-text"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-muted-text">
                      Target Location
                    </span>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="min-h-[40px] px-3 rounded-button border border-border text-body-sm text-primary-text"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-muted-text">
                      Maximum Businesses
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={maxBusinesses}
                      onChange={(e) => setMaxBusinesses(Number(e.target.value))}
                      className="min-h-[40px] px-3 rounded-button border border-border text-body-sm text-primary-text tabular-nums"
                    />
                  </label>
                  <label className="hidden lg:flex flex-col gap-1">
                    <span className="font-label text-label-sm text-muted-text">
                      KWS Solutions to Consider
                    </span>
                    <input
                      type="text"
                      value={solutions}
                      onChange={(e) => setSolutions(e.target.value)}
                      className="min-h-[40px] px-3 rounded-button border border-border text-body-sm text-primary-text"
                    />
                  </label>
                  <label className="hidden lg:flex flex-col gap-1">
                    <span className="font-label text-label-sm text-muted-text">
                      Preferred Languages
                    </span>
                    <input
                      type="text"
                      value={languages}
                      onChange={(e) => setLanguages(e.target.value)}
                      className="min-h-[40px] px-3 rounded-button border border-border text-body-sm text-primary-text"
                    />
                  </label>
                  <label className="hidden lg:flex flex-col gap-1">
                    <span className="font-label text-label-sm text-muted-text">
                      Preferred Business Size
                    </span>
                    <input
                      type="text"
                      value={businessSize}
                      onChange={(e) => setBusinessSize(e.target.value)}
                      className="min-h-[40px] px-3 rounded-button border border-border text-body-sm text-primary-text"
                    />
                  </label>
                  <label className="hidden lg:flex flex-col gap-1">
                    <span className="font-label text-label-sm text-muted-text">
                      Exclusion Criteria
                    </span>
                    <input
                      type="text"
                      value={exclusions}
                      onChange={(e) => setExclusions(e.target.value)}
                      className="min-h-[40px] px-3 rounded-button border border-border text-body-sm text-primary-text"
                    />
                  </label>
                  <label className="hidden lg:flex flex-col gap-1">
                    <span className="font-label text-label-sm text-muted-text">
                      Research Budget Cap
                    </span>
                    <input
                      type="text"
                      value={researchBudget}
                      onChange={(e) => setResearchBudget(e.target.value)}
                      className="min-h-[40px] px-3 rounded-button border border-border text-body-sm text-primary-text tabular-nums"
                    />
                  </label>
                </div>
              </article>

              <article className="hidden lg:flex bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex-col gap-gutter-md">
                <h2 className="font-headline text-title-lg text-primary-text">
                  Business Sourcing Method
                </h2>
                <div className="grid grid-cols-3 gap-gutter-sm">
                  {(
                    [
                      {
                        id: "discovery",
                        icon: "travel_explore",
                        title: "AI Business Discovery",
                        sub: "Permitted public listings",
                      },
                      {
                        id: "existing",
                        icon: "groups",
                        title: "Select Existing Prospects",
                        sub: "Choose from CRM",
                      },
                      {
                        id: "csv",
                        icon: "upload_file",
                        title: "Import CSV / Excel / URLs",
                        sub: "Preview & duplicate check",
                      },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSourcingMethod(m.id)}
                      className={
                        sourcingMethod === m.id
                          ? "p-3 rounded-card border-2 border-primary bg-primary-soft/50 text-left flex items-center gap-2"
                          : "p-3 rounded-card border border-border bg-surface-subtle text-left flex items-center gap-2 hover:border-primary"
                      }
                    >
                      <MaterialIcon
                        name={m.icon}
                        className={`text-[20px] ${
                          sourcingMethod === m.id
                            ? "text-primary"
                            : "text-muted-text"
                        }`}
                      />
                      <div>
                        <p className="font-label text-label-md text-primary-text">
                          {m.title}
                        </p>
                        <p className="font-body text-body-sm text-muted-text">
                          {m.sub}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="p-3 rounded-card bg-surface-subtle border border-border flex items-center justify-between">
                  <span className="font-body text-body-sm text-muted-text">
                    Pre-check: Duplicate detection &amp; Do-Not-Contact filtering
                    will run automatically before research.
                  </span>
                  <button
                    type="button"
                    onClick={() => setStage(2)}
                    className="px-5 min-h-[40px] rounded-button bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label text-label-md shadow-sm"
                  >
                    Find &amp; Research Businesses
                  </button>
                </div>
              </article>
            </section>
          ) : null}

          {/* STAGE 2: RESEARCH */}
          {stage === 2 ? (
            <section className="flex flex-col gap-gutter-md lg:gap-gutter-lg">
              <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 lg:gap-gutter-sm">
                <article className="bg-surface-card border border-border rounded-card p-3 shadow-sm">
                  <span className="font-body text-label-sm text-muted-text">
                    Discovered
                  </span>
                  <p className="font-headline text-title-lg lg:text-headline-md text-primary-text tabular-nums">
                    30
                  </p>
                </article>
                <article className="hidden lg:block bg-surface-card border border-border rounded-card p-3 shadow-sm">
                  <span className="font-body text-label-sm text-muted-text">
                    Verified Contacts
                  </span>
                  <p className="font-headline text-headline-md text-primary-text tabular-nums">
                    24
                  </p>
                </article>
                <article className="bg-surface-card border border-border rounded-card p-3 shadow-sm">
                  <span className="font-body text-label-sm text-muted-text">
                    Researched
                  </span>
                  <p className="font-headline text-title-lg lg:text-headline-md text-primary-text tabular-nums">
                    26
                  </p>
                </article>
                <article className="bg-surface-card border border-border rounded-card p-3 shadow-sm">
                  <span className="font-body text-label-sm text-muted-text">
                    Needs Review
                  </span>
                  <p className="font-headline text-title-lg lg:text-headline-md text-warning tabular-nums">
                    3
                  </p>
                </article>
                <article className="hidden lg:block bg-surface-card border border-border rounded-card p-3 shadow-sm">
                  <span className="font-body text-label-sm text-muted-text">
                    Eligible
                  </span>
                  <p className="font-headline text-headline-md text-success tabular-nums">
                    22
                  </p>
                </article>
                <article className="hidden lg:block bg-surface-card border border-border rounded-card p-3 shadow-sm">
                  <span className="font-body text-label-sm text-muted-text">
                    Excluded
                  </span>
                  <p className="font-headline text-headline-md text-muted-text tabular-nums">
                    4
                  </p>
                </article>
              </div>

              <article className="bg-surface-card border border-border rounded-card-lg shadow-sm overflow-hidden">
                <div className="p-gutter-md border-b border-border flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div>
                    <h2 className="font-headline text-title-lg text-primary-text">
                      Discovery, Verification &amp; Research Results
                    </h2>
                    <p className="font-body text-body-sm text-muted-text">
                      Click any business row to inspect its Business Research Report.
                      Verification checks format, source, and DNC without placing calls.
                    </p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border bg-surface-subtle/60 text-muted-text font-label text-label-sm">
                        <th className="py-3 px-4">Business &amp; Location</th>
                        <th className="py-3 px-4">Phone &amp; Contact</th>
                        <th className="py-3 px-4">Verification</th>
                        <th className="py-3 px-4">Research</th>
                        <th className="py-3 px-4">Eligibility</th>
                        <th className="py-3 px-4">Potential Opportunity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-body-sm">
                      <tr
                        onClick={() => setResearchDrawerOpen(true)}
                        className="hover:bg-surface-subtle/60 cursor-pointer"
                      >
                        <td className="py-3 px-4">
                          <p className="font-title text-title-md text-primary">
                            Lumina Aesthetic Clinic
                          </p>
                          <span className="text-muted-text">
                            Bangsar, KL • Open 9:30 AM–6:30 PM
                          </span>
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          <p className="text-primary-text">+60 3-2284 9100</p>
                          <span className="text-muted-text">
                            Dr. Aina Rahman (Director)
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label="Source Verified" tone="success" size="sm" />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label="Completed" tone="primary" size="sm" />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label="Eligible" tone="success" size="sm" />
                        </td>
                        <td className="py-3 px-4 text-primary-text">
                          WhatsApp-only after-hours booking
                        </td>
                      </tr>
                      <tr
                        onClick={() => setResearchDrawerOpen(true)}
                        className="hover:bg-surface-subtle/60 cursor-pointer"
                      >
                        <td className="py-3 px-4">
                          <p className="font-title text-title-md text-primary">
                            Velvet Skin Clinic PJ
                          </p>
                          <span className="text-muted-text">
                            Damansara Uptown, PJ • Open
                          </span>
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          <p className="text-primary-text">+60 3-7728 4020</p>
                          <span className="text-muted-text">
                            Reception Desk (Role unconfirmed)
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label="Conflicting Number" tone="warning" size="sm" />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label="Completed" tone="primary" size="sm" />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label="Needs Review" tone="warning" size="sm" />
                        </td>
                        <td className="py-3 px-4 text-primary-text">
                          High volume weekend inquiries
                        </td>
                      </tr>
                      <tr className="bg-surface-subtle/40">
                        <td className="py-3 px-4">
                          <p className="font-title text-title-md text-muted-text">
                            Aura Medispa KLCC
                          </p>
                          <span className="text-muted-text">
                            KLCC • Opted-out / DNC
                          </span>
                        </td>
                        <td className="py-3 px-4 tabular-nums text-muted-text">
                          +60 3-2161 8800
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label="Do Not Contact" tone="error" size="sm" />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label="Skipped" tone="neutral" size="sm" />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge label="Excluded" tone="error" size="sm" />
                        </td>
                        <td className="py-3 px-4 text-muted-text">
                          Blocked per DNC registry
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </article>
            </section>
          ) : null}

          {/* STAGE 3: STRATEGY */}
          {stage === 3 ? (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <aside className="lg:col-span-4 bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-title-md text-primary-text">
                    Prepared Strategies (22)
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setApprovedStrategies(["lumina", "glow"]);
                      pushToast({
                        title: "Strategies approved",
                        description: "All eligible strategies marked approved.",
                        tone: "success",
                      });
                    }}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    Approve All
                  </button>
                </div>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedStrategyBiz("lumina")}
                    className={
                      selectedStrategyBiz === "lumina"
                        ? "p-3 rounded-card bg-primary-soft text-left border border-primary/30"
                        : "p-3 rounded-card bg-surface-subtle text-left border border-border"
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-title text-title-md text-primary">
                        Lumina Aesthetic Clinic
                      </span>
                      <StatusBadge
                        label={
                          approvedStrategies.includes("lumina")
                            ? "Approved"
                            : "Ready"
                        }
                        tone={
                          approvedStrategies.includes("lumina")
                            ? "success"
                            : "warning"
                        }
                        size="sm"
                      />
                    </div>
                    <p className="font-body text-body-sm text-muted-text">
                      Problem-discovery hook • Dr. Aina
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStrategyBiz("glow")}
                    className={
                      selectedStrategyBiz === "glow"
                        ? "p-3 rounded-card bg-primary-soft text-left border border-primary/30"
                        : "p-3 rounded-card bg-surface-subtle text-left border border-border"
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-title text-title-md text-primary-text">
                        Glow Medical Spa
                      </span>
                      <StatusBadge
                        label={
                          approvedStrategies.includes("glow") ? "Approved" : "Ready"
                        }
                        tone={
                          approvedStrategies.includes("glow")
                            ? "success"
                            : "warning"
                        }
                        size="sm"
                      />
                    </div>
                    <p className="font-body text-body-sm text-muted-text">
                      Customer-experience hook
                    </p>
                  </button>
                </div>
              </aside>

              <div className="lg:col-span-8 flex flex-col gap-gutter-md">
                <article className="bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
                    <div>
                      <h2 className="font-headline text-headline-md text-primary-text">
                        {selectedStrategyBiz === "lumina"
                          ? "Lumina Aesthetic Clinic — Call Strategy"
                          : "Glow Medical Spa — Call Strategy"}
                      </h2>
                      <p className="font-body text-body-sm text-muted-text">
                        Target Role: Clinic Director • Evidence: WhatsApp-only
                        booking after 6 PM
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setApprovedStrategies((prev) =>
                            prev.includes(selectedStrategyBiz)
                              ? prev
                              : [...prev, selectedStrategyBiz],
                          )
                        }
                        className="px-3 min-h-[36px] rounded-button bg-primary text-on-primary font-label text-label-sm"
                      >
                        {approvedStrategies.includes(selectedStrategyBiz)
                          ? "Approved"
                          : "Approve"}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="font-label text-label-md text-primary-text">
                      Selected Opening Hook
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Problem-discovery",
                        "Industry-specific",
                        "Business-efficiency",
                        "Customer-experience",
                      ].map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setSelectedHook(h)}
                          className={
                            selectedHook === h
                              ? "px-3 py-1 rounded-full bg-primary-soft text-on-primary-container font-label text-label-sm"
                              : "px-3 py-1 rounded-full bg-surface-subtle border border-border text-muted-text font-label text-label-sm"
                          }
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                    <p className="p-3 rounded-card bg-surface-subtle border border-border font-body text-body-sm text-primary-text">
                      “Hi Dr. Aina, this is Billie, an AI consultant from KWS
                      Technology in KL. Do you have 30 seconds? I noticed patients
                      book consultations via WhatsApp — how are evening inquiries
                      handled after 6 PM?”
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
                    <div className="p-3 rounded-card bg-surface-subtle border border-border flex flex-col gap-1">
                      <span className="font-label text-label-sm text-primary">
                        Discovery Questions
                      </span>
                      <p className="font-body text-body-sm text-primary-text">
                        1. How quickly do evening inquiries receive a reply?
                        <br />
                        2. What happens if a patient wants to reschedule?
                      </p>
                    </div>
                    <div className="p-3 rounded-card bg-surface-subtle border border-border flex flex-col gap-1">
                      <span className="font-label text-label-sm text-warning">
                        Expected Objection &amp; Response
                      </span>
                      <p className="font-body text-body-sm text-primary-text">
                        “We already have front-desk staff.” → Clarify AI assists
                        overflow without replacing staff.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-2 border-t border-border">
                    <span className="font-label text-label-md text-primary-text">
                      Adaptive Conversation Flow &amp; Branches
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 text-label-sm font-label">
                      <span className="px-2.5 py-1 rounded-button bg-primary-soft text-on-primary-container">
                        Intro &amp; AI Disclosure
                      </span>
                      <span className="text-muted-text">→</span>
                      <span className="px-2.5 py-1 rounded-button bg-surface-subtle border border-border text-primary-text">
                        Ask Permission
                      </span>
                      <span className="text-muted-text">→</span>
                      <span className="px-2.5 py-1 rounded-button bg-surface-subtle border border-border text-primary-text">
                        Validate Needs
                      </span>
                      <span className="text-muted-text">→</span>
                      <span className="px-2.5 py-1 rounded-button bg-surface-subtle border border-border text-primary-text">
                        Match Solution
                      </span>
                      <span className="text-muted-text">→</span>
                      <span className="px-2.5 py-1 rounded-button bg-success-container text-on-success-container">
                        Next Step / Graceful Exit
                      </span>
                    </div>
                  </div>
                </article>
              </div>
            </section>
          ) : null}

          {/* STAGE 4: REVIEW */}
          {stage === 4 ? (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              <article className="lg:col-span-7 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-primary-text">
                  Final Campaign Review
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm text-body-sm">
                  <div className="p-3 rounded-card bg-surface-subtle border border-border">
                    <span className="font-label text-label-sm text-muted-text">
                      Eligible Prospects
                    </span>
                    <p className="font-title text-title-md text-primary-text tabular-nums">
                      22 of 30 (4 DNC excluded)
                    </p>
                  </div>
                  <div className="p-3 rounded-card bg-surface-subtle border border-border">
                    <span className="font-label text-label-sm text-muted-text">
                      AI Employee &amp; Knowledge
                    </span>
                    <p className="font-title text-title-md text-primary-text">
                      Billie • v4.2 (EN/BM)
                    </p>
                  </div>
                  <div className="p-3 rounded-card bg-surface-subtle border border-border">
                    <span className="font-label text-label-sm text-muted-text">
                      Spending Limit
                    </span>
                    <p className="font-title text-title-md text-primary-text tabular-nums">
                      RM 45.00 max (Est. RM 32)
                    </p>
                  </div>
                </div>

                <details className="p-3 rounded-card bg-surface-subtle border border-border">
                  <summary className="font-label text-label-md text-primary-text cursor-pointer">
                    Advanced Schedule, Retry &amp; Escalation Settings
                  </summary>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm mt-3 text-body-sm text-muted-text">
                    <p>Schedule: Mon–Fri 9:30 AM–5:30 PM MYT</p>
                    <p>Max Concurrent Calls: 2 • Max Duration: 6m</p>
                    <p>Max Attempts: 2 • Min Retry: 4 hours</p>
                    <p>Escalation: Auto-handoff to Mahin on pricing/purchase</p>
                  </div>
                </details>

                <div className="flex flex-col gap-2 pt-2 border-t border-border">
                  <span className="font-label text-label-md text-primary-text">
                    Recommended Launch Option
                  </span>
                  <div className="p-3 rounded-card bg-primary-soft/60 border border-primary/40 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-title text-title-md text-primary-text">
                        Run a Small Authorized Pilot (5 Eligible Businesses)
                      </p>
                      <p className="font-body text-body-sm text-muted-text">
                        Inspect the first 5 call reports before authorizing the
                        remaining 17 clinics.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={launching}
                      onClick={handleLaunchCampaign}
                      className="px-4 min-h-[40px] rounded-button bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label text-label-md inline-flex items-center shrink-0"
                    >
                      {launching ? "Launching..." : "Authorize Pilot"}
                    </button>
                  </div>
                </div>
              </article>

              <article className="lg:col-span-5 bg-surface-card border border-border rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-primary-text">
                  Readiness Checklist
                </h2>
                <ul className="flex flex-col gap-2 text-body-sm">
                  <li className="flex items-center justify-between p-2.5 rounded-card bg-surface-subtle border border-border">
                    <span className="text-primary-text">
                      Approved knowledge &amp; strategies
                    </span>
                    <StatusBadge label="Ready" tone="success" size="sm" />
                  </li>
                  <li className="flex items-center justify-between p-2.5 rounded-card bg-surface-subtle border border-border">
                    <span className="text-primary-text">
                      Contact verification &amp; DNC filter
                    </span>
                    <StatusBadge label="Ready" tone="success" size="sm" />
                  </li>
                  <li className="flex items-center justify-between p-2.5 rounded-card bg-surface-subtle border border-border">
                    <span className="text-primary-text">
                      Budget &amp; schedule configured
                    </span>
                    <StatusBadge label="Ready" tone="success" size="sm" />
                  </li>
                  <li className="flex items-center justify-between p-2.5 rounded-card bg-warning-container/40 border border-warning/30">
                    <span className="text-primary-text">
                      Telephone integration ({appMode === "demo" ? "Demo Mode" : "Mock SIP"})
                    </span>
                    <Link
                      href="/settings"
                      className="font-label text-label-sm text-primary hover:underline"
                    >
                      Connect in Settings
                    </Link>
                  </li>
                </ul>
              </article>
            </section>
          ) : null}

          {/* STAGE 5: LAUNCH */}
          {stage === 5 ? (
            <section className="bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-12 h-12 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
                  <MaterialIcon name="check_circle" className="text-[28px]" />
                </div>
                <div>
                  <h2 className="font-headline text-headline-md text-primary-text">
                    {researchOnly
                      ? "Research-Only Campaign Complete"
                      : "Simulated Pilot Campaign Launched"}
                  </h2>
                  <p className="font-body text-body-sm text-muted-text">
                    {campaignName} •{" "}
                    {appMode === "demo"
                      ? "Running in Demonstration Mode (no external calls placed)"
                      : "Running on KWS backend simulator"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm pt-2">
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/calls/campaigns/${launchedId ?? "camp-kl-aesthetic"}`,
                    )
                  }
                  className="px-5 min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg"
                >
                  Open Live Campaign Command Center
                </button>
                <Link
                  href="/calls"
                  className="px-4 min-h-[44px] rounded-button bg-surface-subtle border border-border font-label text-label-lg text-primary-text inline-flex items-center"
                >
                  Back to Calls &amp; Campaigns
                </Link>
              </div>
            </section>
          ) : null}
        </main>

        {/* Collapsible Desktop Billie Chat Panel */}
        {billiePanelOpen ? (
          <aside
            aria-label="Billie campaign assistant"
            className="hidden lg:flex w-[320px] shrink-0 bg-surface-card border-l border-border p-gutter-md flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <img
                    src="/images/billie-avatar.svg"
                    alt="Billie"
                    className="w-8 h-8 rounded-full object-cover border border-primary-container"
                  />
                  <span className="font-headline text-title-md text-primary-text">
                    Billie Draft Sync
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setBilliePanelOpen(false)}
                  aria-label="Collapse Billie panel"
                  className="w-8 h-8 rounded-button border border-border flex items-center justify-center text-muted-text"
                >
                  <MaterialIcon name="close" className="text-[18px]" />
                </button>
              </div>
              <div className="p-3 rounded-card bg-surface-subtle border border-border text-body-sm text-primary-text">
                I&apos;m synced with this campaign draft. You can instruct me in
                plain English to adjust targeting, hooks, or exclusions.
              </div>
              <div className="flex flex-col gap-1.5">
                {[
                  "Make the opening more natural.",
                  "Do not mention pricing until asked.",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() =>
                      pushToast({
                        title: "Instruction applied to draft",
                        description: prompt,
                        tone: "success",
                      })
                    }
                    className="p-2.5 rounded-button bg-surface-subtle border border-border text-left font-body text-body-sm text-primary-text hover:border-primary"
                  >
                    “{prompt}”
                  </button>
                ))}
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!billieInstruction.trim()) return;
                pushToast({
                  title: "Instruction synced",
                  description: billieInstruction,
                  tone: "success",
                });
                setBillieInstruction("");
              }}
              className="flex items-center gap-2 pt-2 border-t border-border"
            >
              <input
                type="text"
                value={billieInstruction}
                onChange={(e) => setBillieInstruction(e.target.value)}
                placeholder="Instruct Billie..."
                className="flex-1 min-h-[36px] px-3 rounded-button bg-surface-subtle border border-border text-body-sm text-primary-text"
              />
              <button
                type="submit"
                aria-label="Send instruction"
                className="w-9 h-9 rounded-button bg-primary text-on-primary flex items-center justify-center"
              >
                <MaterialIcon name="send" className="text-[18px]" />
              </button>
            </form>
          </aside>
        ) : null}
      </div>

      {/* Sticky Bottom Navigation */}
      <footer className="sticky bottom-0 z-20 bg-surface-card/95 backdrop-blur-md border-t border-border px-gutter-md lg:px-gutter-xl py-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStage((s) => (s > 1 ? ((s - 1) as WizardStage) : s))}
          disabled={stage === 1}
          className="px-4 min-h-[44px] lg:min-h-[40px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text disabled:opacity-50"
        >
          Back
        </button>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="hidden lg:inline-flex px-4 min-h-[40px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text items-center"
          >
            Save Draft
          </button>
          {stage < 4 ? (
            <button
              type="button"
              onClick={() => setStage((s) => (s + 1) as WizardStage)}
              className="px-5 min-h-[44px] lg:min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md hover:bg-deep-blue"
            >
              {stage === 1 ? "Find & Research Businesses" : "Continue"}
            </button>
          ) : stage === 4 ? (
            <button
              type="button"
              disabled={launching}
              onClick={handleLaunchCampaign}
              className="px-5 min-h-[44px] lg:min-h-[40px] rounded-button bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label text-label-md"
            >
              {launching ? "Authorizing..." : "Authorize & Launch"}
            </button>
          ) : null}
        </div>
      </footer>

      {/* Business Research Slide-Over Drawer */}
      {researchDrawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Business Research Report"
          className="fixed inset-0 z-50 flex justify-end bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg bg-surface-card min-h-screen border-l border-border p-gutter-lg flex flex-col justify-between shadow-xl overflow-y-auto">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div>
                  <h2 className="font-headline text-headline-md text-primary-text">
                    Business Research Report
                  </h2>
                  <p className="font-body text-body-sm text-muted-text">
                    Lumina Aesthetic Clinic • Observed Dec 12, 2026
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setResearchDrawerOpen(false)}
                  aria-label="Close report"
                  className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text"
                >
                  <MaterialIcon name="close" className="text-[20px]" />
                </button>
              </div>
              <div className="p-3 rounded-card bg-surface-subtle border border-border flex flex-col gap-1">
                <StatusBadge label="Verified Fact" tone="success" size="sm" className="w-fit" />
                <p className="font-body text-body-sm text-primary-text">
                  <strong>Enquiry &amp; Booking:</strong> Website &amp; Instagram
                  list WhatsApp-only booking; no automated evening response.
                </p>
              </div>
              <div className="p-3 rounded-card bg-surface-subtle border border-border flex flex-col gap-1">
                <StatusBadge label="AI Hypothesis" tone="warning" size="sm" className="w-fit" />
                <p className="font-body text-body-sm text-primary-text">
                  <strong>Operational Problem:</strong> Potential delayed responses
                  to after-hours consultation inquiries (to validate in call).
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-border gap-2">
              <Link
                href="/prospects/pros-lumina"
                className="px-3.5 min-h-[40px] rounded-button bg-surface-subtle border border-border font-label text-label-md text-primary-text inline-flex items-center"
              >
                Open Full Profile
              </Link>
              <button
                type="button"
                onClick={() => setResearchDrawerOpen(false)}
                className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
              >
                Approve Research
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile Billie Sheet */}
      {mobileBillieOpen ? (
        <div className="lg:hidden fixed inset-0 z-50 bg-primary-text/20 flex items-end">
          <div className="w-full bg-surface-card rounded-t-card-lg p-gutter-md flex flex-col gap-gutter-sm border-t border-border">
            <div className="flex items-center justify-between">
              <span className="font-headline text-title-md text-primary-text">
                Billie Draft Assistant
              </span>
              <button
                type="button"
                onClick={() => setMobileBillieOpen(false)}
                aria-label="Close Billie sheet"
                className="w-9 h-9 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            </div>
            <input
              type="text"
              placeholder="Instruct Billie..."
              className="min-h-[44px] px-3 rounded-button bg-surface-subtle border border-border text-body-md text-primary-text"
            />
          </div>
        </div>
      ) : null}
    </WorkspaceShell>
  );
}
