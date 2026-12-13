"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { StatusBadge, type BadgeTone } from "@/components/ui/StatusBadge";
import { useDemoStore } from "@/stores/demo-store";
import { useUiStore } from "@/stores/ui-store";
import { addProspectSchema } from "@/lib/validation/schemas";
import type { ProspectRecord, ProspectStatusLabel } from "@/types/kws";
import type { z } from "zod";

type AddProspectForm = z.infer<typeof addProspectSchema>;

const STATUS_TABS: ("All" | ProspectStatusLabel)[] = [
  "All",
  "New",
  "Interested",
  "Follow-up",
  "Demo booked",
  "Closed",
];

function statusTone(status: ProspectStatusLabel): BadgeTone {
  switch (status) {
    case "Demo booked":
      return "success";
    case "Interested":
      return "primary";
    case "Follow-up":
      return "warning";
    default:
      return "neutral";
  }
}

export function ProspectsWorkspace({
  initialModal = null,
}: {
  initialModal?: "add" | "csv" | "discover" | null;
}) {
  const router = useRouter();
  const appMode = useUiStore((s) => s.appMode);
  const pushToast = useUiStore((s) => s.pushToast);

  const demoProspects = useDemoStore((s) => s.prospects);
  const addProspect = useDemoStore((s) => s.addProspect);
  const importCsvProspects = useDemoStore((s) => s.importCsvProspects);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ProspectStatusLabel>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drawerProspect, setDrawerProspect] = useState<ProspectRecord | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(initialModal === "add");
  const [csvModalOpen, setCsvModalOpen] = useState(initialModal === "csv");
  const [findModalOpen, setFindModalOpen] = useState(initialModal === "discover");
  const [callAuthOpen, setCallAuthOpen] = useState(false);

  // CSV state
  const [csvText, setCsvText] = useState(
    "businessName,phone\nSerene Dental Bangsar,+60322871040\nKL Wellness Clinic,+60321664500",
  );
  const [csvFilename, setCsvFilename] = useState("malaysian-clinics.csv");
  const [csvStep, setCsvStep] = useState<1 | 2 | 3>(1);

  // Find Businesses state
  const [discoverIndustry, setDiscoverIndustry] = useState("Aesthetic clinics");
  const [discoverLocation, setDiscoverLocation] = useState("Bangsar & Mont Kiara, KL");
  const [discoverCount, setDiscoverCount] = useState(15);

  const connectedLeadsQuery = useQuery({
    queryKey: ["leads", appMode],
    queryFn: async () => {
      const res = await fetch("/api/kws/leads");
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error?.message ?? "Failed to load leads from backend.");
      }
      return res.json();
    },
    enabled: appMode === "connected",
  });

  const prospects: ProspectRecord[] = useMemo(() => {
    if (appMode === "demo") return demoProspects;
    const raw = (connectedLeadsQuery.data?.leads ?? []) as {
      id: string;
      businessName: string;
      stage: string;
      score: number;
      source: string;
      permission: string;
      eligible: boolean;
    }[];
    return raw.map((l) => ({
      id: l.id,
      businessName: l.businessName,
      industry: l.source === "research" ? "Researched SME" : "Enquiry",
      location: "Connected Tenant",
      contactPerson: "Protected",
      contactRole: "Contact",
      phoneDisplay: "Hidden by backend policy",
      stage: l.stage as ProspectRecord["stage"],
      statusLabel:
        l.stage === "won"
          ? "Demo booked"
          : l.stage === "qualified"
            ? "Interested"
            : l.stage === "lost"
              ? "Closed"
              : l.stage === "contacted"
                ? "Follow-up"
                : "New",
      lastContactLabel: "—",
      nextAction: l.eligible ? "Ready for campaign" : "Verify consent",
      fitScore: l.score,
      qualificationSummary: `Permission: ${l.permission}`,
      latestConversationSummary: "Open profile to view research and history.",
      notes: "",
      source: "research",
      sourceRef: l.id,
      revision: 0,
      contact: {
        formatValid: true,
        officialMatch: "unverified",
        crossSource: "unverified",
        reachability: "unknown",
        suppressed: l.permission === "opt_out",
        authorized: l.eligible,
      },
      researchFindings: [],
      problemsSolutions: [],
      strategy: {
        id: "connected-strat",
        revision: 1,
        status: "draft",
        aiIdentityDisclosure: "Billie AI Consultant",
        openingHookType: "Problem-discovery",
        openingHook: "",
        businessContext: "",
        discoveryQuestions: [],
        potentialNeeds: [],
        relevantSolutions: [],
        expectedObjections: [],
        desiredNextStep: "",
        respectfulExit: "",
      },
      isDemo: false,
    }));
  }, [appMode, demoProspects, connectedLeadsQuery.data]);

  const filteredProspects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return prospects.filter((p) => {
      const matchesStatus =
        statusFilter === "All" || p.statusLabel === statusFilter;
      const matchesText =
        !q ||
        p.businessName.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.contactPerson.toLowerCase().includes(q);
      return matchesStatus && matchesText;
    });
  }, [prospects, searchQuery, statusFilter]);

  const parsedCsvRows = useMemo(() => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return { valid: false, error: "Include header businessName,phone and at least 1 row.", rows: [] };
    const header = lines[0]?.toLowerCase();
    if (header !== "businessname,phone") {
      return {
        valid: false,
        error: "CSV header must be exact: businessName,phone",
        rows: [],
      };
    }
    const dataRows = lines.slice(1, 26).map((line, i) => {
      const [businessName = "", phone = ""] = line.split(",").map((s) => s.trim());
      const validRow = businessName.length >= 2 && /^\+[1-9][0-9]{7,14}$/.test(phone);
      return { rowNum: i + 1, businessName, phone, valid: validRow };
    });
    const hasInvalid = dataRows.some((r) => !r.valid);
    return {
      valid: !hasInvalid && dataRows.length > 0,
      error: hasInvalid ? "Fix invalid E.164 phone numbers or blank names before importing." : null,
      rows: dataRows,
    };
  }, [csvText]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddProspectForm>({
    resolver: zodResolver(addProspectSchema),
    defaultValues: {
      businessName: "",
      industry: "Aesthetic Clinic",
      phone: "",
      contactPerson: "",
      location: "",
      authorized: true,
    },
  });

  const onAddSubmit = async (values: AddProspectForm) => {
    if (appMode === "demo") {
      addProspect(values);
      pushToast({
        title: "Prospect added",
        description: `${values.businessName} added to Demonstration CRM.`,
        tone: "success",
      });
      reset();
      setAddModalOpen(false);
      return;
    }

    const res = await fetch("/api/kws/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessName: values.businessName,
        phone: values.phone.replace(/[\s-]/g, ""),
        source: "enquiry",
        sourceRef: `manual-${Date.now()}`,
        decisionMaker: Boolean(values.contactPerson),
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      pushToast({
        title: "Failed to add prospect",
        description: err?.error?.message ?? "Backend rejected prospect.",
        tone: "error",
      });
      return;
    }
    connectedLeadsQuery.refetch();
    pushToast({
      title: "Prospect created on backend",
      description: `${values.businessName} starts in research stage.`,
      tone: "success",
    });
    reset();
    setAddModalOpen(false);
  };

  const toggleAll = (checked: boolean) => {
    setSelectedIds(checked ? filteredProspects.map((p) => p.id) : []);
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleConfirmCsvImport = () => {
    if (!parsedCsvRows.valid) return;
    if (appMode === "demo") {
      importCsvProspects(
        parsedCsvRows.rows.map((r) => ({
          businessName: r.businessName,
          phone: r.phone,
        })),
      );
      pushToast({
        title: "CSV prospects imported",
        description: `Imported ${parsedCsvRows.rows.length} rows into Prospects (Demo).`,
        tone: "success",
      });
      setCsvModalOpen(false);
      setCsvStep(1);
    } else {
      pushToast({
        title: "Use Billie Chat for Connected CSV Review",
        description: "Opening Billie chat so CSV rows undergo server digest verification.",
        tone: "info",
      });
      setCsvModalOpen(false);
      router.push("/ai-employee");
    }
  };

  const handleDemoDiscoverImport = () => {
    if (appMode === "connected") {
      setFindModalOpen(false);
      router.push("/ai-employee");
      return;
    }
    importCsvProspects([
      { businessName: `${discoverIndustry} Bangsar Demo`, phone: "+60322809911" },
      { businessName: `${discoverIndustry} Mont Kiara Demo`, phone: "+60362018822" },
    ]);
    pushToast({
      title: "Synthetic prospects imported",
      description: `Added 2 demonstration prospects for ${discoverLocation}.`,
      tone: "success",
    });
    setFindModalOpen(false);
  };

  const mobileHeader = (
    <header className="h-16 bg-surface-glass/85 backdrop-blur-md border-b border-border px-gutter-md flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-gutter-sm">
        <div className="w-8 h-8 rounded-button bg-gradient-to-br from-primary to-deep-blue flex items-center justify-center text-on-primary">
          <MaterialIcon name="graphic_eq" className="text-[18px]" />
        </div>
        <span className="font-headline text-title-md text-primary-text">
          Prospects
        </span>
      </div>
      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-1 px-3 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md"
        >
          <MaterialIcon name="add" className="text-[18px]" />
          <span>Add</span>
        </button>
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
      activeNav="prospects"
      breadcrumbs={[{ label: "KWS Flow", href: "/today" }, { label: "Prospects" }]}
      mobileHeader={mobileHeader}
    >
      <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-md lg:gap-gutter-lg">
        {/* Desktop Page Header & Top Controls */}
        <section className="hidden lg:flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-primary-text">
              Prospects
            </h1>
            <p className="font-body text-body-md text-muted-text">
              Discover, research, and qualify Malaysian SMEs before Billie reaches out.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setFindModalOpen(true)}
              className="inline-flex items-center gap-gutter-sm px-4 min-h-[44px] rounded-button bg-gradient-to-r from-primary to-deep-blue text-on-primary font-label shadow-sm hover:opacity-95 transition-opacity duration-state-change text-label-lg"
            >
              <MaterialIcon name="travel_explore" className="text-[18px]" />
              <span>Find Businesses</span>
            </button>
            <button
              type="button"
              onClick={() => setCsvModalOpen(true)}
              className="inline-flex items-center gap-gutter-sm px-4 min-h-[44px] rounded-button bg-surface-card border border-border text-primary-text font-label hover:bg-surface-subtle transition-colors duration-state-change text-label-lg"
            >
              <MaterialIcon name="upload_file" className="text-[18px]" />
              <span>Import CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setFindModalOpen(true)}
              className="inline-flex items-center gap-gutter-sm px-4 min-h-[44px] rounded-button bg-surface-card border border-border text-primary-text font-label hover:bg-surface-subtle transition-colors duration-state-change text-label-lg"
            >
              <MaterialIcon name="language" className="text-[18px]" />
              <span>Import Website</span>
            </button>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-gutter-sm px-4 min-h-[44px] rounded-button bg-surface-card border border-border text-primary-text font-label hover:bg-surface-subtle transition-colors duration-state-change text-label-lg"
            >
              <MaterialIcon name="add" className="text-[18px]" />
              <span>Add Manually</span>
            </button>
          </div>
        </section>

        {/* Mobile Search + CSV button */}
        <div className="flex lg:hidden items-center gap-gutter-sm">
          <div className="relative flex-1 flex items-center">
            <MaterialIcon
              name="search"
              className="text-[18px] text-secondary-text absolute left-3 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prospects..."
              className="w-full min-h-[44px] pl-9 pr-3 rounded-button bg-surface-card border border-border text-body-md text-primary-text"
            />
          </div>
          <button
            type="button"
            onClick={() => setCsvModalOpen(true)}
            aria-label="Import CSV"
            className="w-11 h-11 rounded-button bg-surface-card border border-border flex items-center justify-center text-primary-text"
          >
            <MaterialIcon name="upload_file" className="text-[20px]" />
          </button>
        </div>

        {/* Mobile Horizontal Segmented Pills */}
        <div className="flex lg:hidden items-center gap-gutter-sm overflow-x-auto pb-1">
          {STATUS_TABS.slice(0, 4).map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={
                  active
                    ? "px-3.5 py-2 rounded-full bg-primary-soft text-on-primary-container font-label text-label-md shrink-0"
                    : "px-3.5 py-2 rounded-full bg-surface-card border border-border text-secondary-text font-label text-label-md shrink-0"
                }
              >
                {tab === "All" ? `All (${prospects.length})` : tab}
              </button>
            );
          })}
        </div>

        {/* Desktop Search + Segmented Filter */}
        <section className="hidden lg:flex bg-surface-card border border-border rounded-card p-gutter-md flex-wrap items-center justify-between gap-gutter-md shadow-sm">
          <div className="relative flex-1 min-w-[260px] max-w-md flex items-center">
            <MaterialIcon
              name="search"
              className="text-[18px] text-muted-text absolute left-3.5 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search business, industry, or location..."
              className="w-full min-h-[44px] pl-10 pr-3.5 rounded-button bg-surface-subtle border border-border text-body-md text-primary-text placeholder:text-muted-text focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter prospects by status"
            className="flex flex-wrap items-center gap-1 bg-surface-subtle p-1 rounded-button border border-border"
          >
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab)}
                  className={
                    active
                      ? "px-3 py-1.5 rounded-sm bg-surface-card text-primary-text shadow-sm font-label text-label-md"
                      : "px-3 py-1.5 rounded-sm text-muted-text hover:text-primary-text font-label text-label-md"
                  }
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </section>

        {/* Bulk Selection Action Bar */}
        {selectedIds.length > 0 ? (
          <div className="bg-primary-soft border border-primary/30 rounded-card px-gutter-md py-3 flex flex-wrap items-center justify-between gap-gutter-md">
            <span className="font-label text-label-lg text-on-primary-container">
              {selectedIds.length}{" "}
              {selectedIds.length === 1 ? "prospect selected" : "prospects selected"}
            </span>
            <div className="flex items-center gap-gutter-sm">
              <Link
                href={`/prospects/${selectedIds[0]}`}
                className="inline-flex items-center gap-gutter-sm px-4 min-h-[40px] rounded-button bg-surface-card border border-border text-primary-text font-label hover:border-primary transition-colors duration-state-change text-label-md"
              >
                <MaterialIcon name="psychology" className="text-[18px] text-primary" />
                <span>Research selected</span>
              </Link>
              <Link
                href="/calls/campaigns/new"
                className="inline-flex items-center gap-gutter-sm px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label hover:bg-deep-blue transition-colors duration-state-change text-label-md"
              >
                <MaterialIcon name="campaign" className="text-[18px]" />
                <span>Add to sales campaign</span>
              </Link>
            </div>
          </div>
        ) : null}

        {/* Mobile Prospect Cards */}
        <section className="flex lg:hidden flex-col gap-gutter-sm">
          {filteredProspects.length === 0 ? (
            <div className="bg-surface-card border border-border rounded-card p-gutter-lg text-center">
              <p className="font-title text-title-md text-primary-text">
                No matching prospects
              </p>
              <p className="font-body text-body-sm text-muted-text mt-1">
                Try clearing your filter or adding a new business.
              </p>
            </div>
          ) : (
            filteredProspects.map((p) => (
              <Link
                key={p.id}
                href={`/prospects/${p.id}`}
                className="bg-surface-card border border-border rounded-card p-gutter-md flex flex-col gap-gutter-sm shadow-sm"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h2 className="font-title text-title-md text-primary-text">
                      {p.businessName}
                    </h2>
                    <p className="font-body text-body-sm text-secondary-text">
                      {p.industry} • {p.location}
                    </p>
                  </div>
                  <StatusBadge
                    label={p.statusLabel}
                    tone={statusTone(p.statusLabel)}
                    size="sm"
                    className="shrink-0"
                  />
                </div>
                <div className="flex items-center justify-between text-body-sm text-secondary-text pt-2 border-t border-border">
                  <span>{p.contactPerson}</span>
                  <span className="tabular-nums">{p.phoneDisplay}</span>
                </div>
              </Link>
            ))
          )}
        </section>

        {/* Desktop Compact Selectable Table */}
        <div className="hidden lg:block bg-surface-card border border-border rounded-card-lg overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-subtle border-b border-border">
                  <th scope="col" className="py-3.5 px-4 w-12">
                    <input
                      type="checkbox"
                      aria-label="Select all prospects"
                      checked={
                        filteredProspects.length > 0 &&
                        selectedIds.length === filteredProspects.length
                      }
                      onChange={(e) => toggleAll(e.target.checked)}
                      className="w-4 h-4 rounded-sm border-border-strong text-primary focus:ring-primary"
                    />
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-label text-label-md text-muted-text">
                    Business
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-label text-label-md text-muted-text">
                    Industry
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-label text-label-md text-muted-text">
                    Location
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-label text-label-md text-muted-text">
                    Contact &amp; Phone
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-label text-label-md text-muted-text">
                    Status
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-label text-label-md text-muted-text">
                    Last contact
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-label text-label-md text-muted-text">
                    Next action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredProspects.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center">
                      <p className="font-title text-title-md text-primary-text">
                        No prospects match your current filter
                      </p>
                      <p className="font-body text-body-sm text-muted-text mt-1">
                        Add a prospect manually, import a CSV, or discover businesses with Billie.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredProspects.map((p) => {
                    const checked = selectedIds.includes(p.id);
                    return (
                      <tr
                        key={p.id}
                        onClick={() => setDrawerProspect(p)}
                        className="hover:bg-surface-subtle/60 cursor-pointer transition-colors duration-state-change"
                      >
                        <td
                          className="py-3.5 px-4"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            aria-label={`Select ${p.businessName}`}
                            checked={checked}
                            onChange={() => toggleRow(p.id)}
                            className="w-4 h-4 rounded-sm border-border-strong text-primary focus:ring-primary"
                          />
                        </td>
                        <td className="py-3.5 px-4 font-title text-title-md text-primary-text">
                          {p.businessName}
                        </td>
                        <td className="py-3.5 px-4 font-body text-body-md text-muted-text">
                          {p.industry}
                        </td>
                        <td className="py-3.5 px-4 font-body text-body-md text-muted-text">
                          {p.location}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-body text-body-md text-primary-text">
                            {p.contactPerson}
                          </p>
                          <p className="font-body text-body-sm text-muted-text tabular-nums">
                            {p.phoneDisplay}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge
                            label={p.statusLabel}
                            tone={statusTone(p.statusLabel)}
                            size="md"
                          />
                        </td>
                        <td className="py-3.5 px-4 font-body text-body-sm text-muted-text">
                          {p.lastContactLabel}
                        </td>
                        <td className="py-3.5 px-4 font-label text-label-md text-primary">
                          {p.nextAction}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Prospect Detail Drawer */}
      {drawerProspect ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Prospect Profile"
          className="fixed inset-0 z-40 flex justify-end bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg bg-surface-card min-h-screen border-l border-border p-gutter-lg flex flex-col justify-between shadow-xl overflow-y-auto">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between pb-gutter-sm border-b border-border">
                <div>
                  <h2 className="font-headline text-headline-md text-primary-text">
                    {drawerProspect.businessName}
                  </h2>
                  <p className="font-body text-body-sm text-muted-text">
                    {drawerProspect.industry} • {drawerProspect.location} •{" "}
                    {drawerProspect.phoneDisplay}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerProspect(null)}
                  aria-label="Close prospect profile"
                  className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text"
                >
                  <MaterialIcon name="close" className="text-[20px]" />
                </button>
              </div>

              <div className="bg-surface-subtle border border-border rounded-card p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-muted-text">
                    AI Lead Qualification
                  </span>
                  <StatusBadge
                    label={`High Fit (${drawerProspect.fitScore}%)`}
                    tone="success"
                    size="sm"
                  />
                </div>
                <p className="font-body text-body-md text-primary-text">
                  {drawerProspect.qualificationSummary}
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-primary-text">
                  Latest conversation summary
                </h3>
                <p className="font-body text-body-md text-muted-text">
                  {drawerProspect.latestConversationSummary}
                </p>
              </div>

              <div className="p-3 rounded-card bg-surface-subtle border border-border flex flex-wrap gap-2">
                <StatusBadge
                  label={
                    drawerProspect.contact.suppressed
                      ? "Do Not Contact"
                      : drawerProspect.contact.authorized
                        ? "Contact Authorized"
                        : "Review Eligibility"
                  }
                  tone={
                    drawerProspect.contact.suppressed
                      ? "error"
                      : drawerProspect.contact.authorized
                        ? "success"
                        : "warning"
                  }
                  size="sm"
                />
                <StatusBadge
                  label={`Phone format: ${drawerProspect.contact.formatValid ? "Valid" : "Invalid"}`}
                  tone="neutral"
                  size="sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-md border-t border-border">
              <Link
                href={`/prospects/${drawerProspect.id}`}
                className="flex-1 min-h-[44px] rounded-button bg-primary text-on-primary font-label inline-flex items-center justify-center gap-1.5 text-label-lg"
              >
                <MaterialIcon name="psychology" className="text-[18px]" />
                <span>Open AI Research Report</span>
              </Link>
              <button
                type="button"
                onClick={() => setCallAuthOpen(true)}
                className="px-4 min-h-[44px] rounded-button border border-border font-label text-primary-text text-label-lg"
              >
                Call
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Add Prospect Modal */}
      {addModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add prospect"
          className="fixed inset-0 z-50 flex items-end lg:items-center justify-center lg:p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSubmit(onAddSubmit)}
            className="w-full lg:max-w-lg bg-surface-card border border-border rounded-t-card-lg lg:rounded-card-lg p-gutter-md lg:p-gutter-lg shadow-xl flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between pb-gutter-sm border-b border-border">
              <h2 className="font-headline text-headline-md-mobile lg:text-headline-md text-primary-text">
                Add prospect
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
              <label className="lg:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-text">
                  Business name
                </span>
                <input
                  type="text"
                  {...register("businessName")}
                  placeholder="e.g. Serene Dental Bangsar"
                  className="min-h-[44px] px-3.5 rounded-button border border-border text-body-md"
                />
                {errors.businessName ? (
                  <span className="text-body-sm text-error">
                    {errors.businessName.message}
                  </span>
                ) : null}
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-text">
                  Industry
                </span>
                <select
                  {...register("industry")}
                  className="min-h-[44px] px-3.5 rounded-button border border-border text-body-md"
                >
                  <option>Aesthetic Clinic</option>
                  <option>Dental Clinic</option>
                  <option>Salon</option>
                  <option>Gym</option>
                  <option>Real Estate</option>
                  <option>Restaurant</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-text">
                  Phone (+60)
                </span>
                <input
                  type="tel"
                  {...register("phone")}
                  placeholder="+60 12-345 6789"
                  className="min-h-[44px] px-3.5 rounded-button border border-border text-body-md"
                />
                {errors.phone ? (
                  <span className="text-body-sm text-error">
                    {errors.phone.message}
                  </span>
                ) : null}
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-text">
                  Contact person
                </span>
                <input
                  type="text"
                  {...register("contactPerson")}
                  placeholder="Optional"
                  className="min-h-[44px] px-3.5 rounded-button border border-border text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-text">
                  Location
                </span>
                <input
                  type="text"
                  {...register("location")}
                  placeholder="e.g. Kuala Lumpur"
                  className="min-h-[44px] px-3.5 rounded-button border border-border text-body-md"
                />
                {errors.location ? (
                  <span className="text-body-sm text-error">
                    {errors.location.message}
                  </span>
                ) : null}
              </label>

              <label className="lg:col-span-2 flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  {...register("authorized")}
                  className="w-4 h-4 rounded-sm border-border-strong text-primary"
                />
                <span className="font-body text-body-sm text-muted-text">
                  Authorized for AI voice outreach (PDPA compliant)
                </span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 min-h-[44px] rounded-button border border-border font-label text-primary-text text-label-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg"
              >
                Save prospect
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* CSV Import Modal */}
      {csvModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Import prospects from CSV"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-xl bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-border">
              <h2 className="font-headline text-headline-md text-primary-text">
                Import prospects from CSV
              </h2>
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                aria-label="Close modal"
                className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-label-md text-muted-text">
              <span
                className={`px-2.5 py-1 rounded-full ${
                  csvStep === 1 ? "bg-primary text-on-primary" : "bg-surface-subtle"
                }`}
              >
                1. Upload
              </span>
              <span>→</span>
              <span
                className={`px-2.5 py-1 rounded-full ${
                  csvStep === 2 ? "bg-primary text-on-primary" : "bg-surface-subtle"
                }`}
              >
                2. Map &amp; Validate
              </span>
              <span>→</span>
              <span
                className={`px-2.5 py-1 rounded-full ${
                  csvStep === 3 ? "bg-primary text-on-primary" : "bg-surface-subtle"
                }`}
              >
                3. Confirm
              </span>
            </div>

            {csvStep === 1 ? (
              <div className="flex flex-col gap-3">
                <label className="border-2 border-dashed border-border-strong rounded-card p-gutter-lg text-center bg-surface-subtle flex flex-col items-center gap-gutter-sm cursor-pointer">
                  <MaterialIcon name="cloud_upload" className="text-[32px] text-primary" />
                  <p className="font-title text-title-md text-primary-text">
                    Drop your CSV file here, or browse
                  </p>
                  <p className="font-body text-body-sm text-muted-text">
                    Plain UTF-8 (`businessName,phone`), up to 25 rows &amp; 12,000 bytes
                  </p>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="sr-only"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setCsvFilename(file.name);
                      setCsvText(await file.text());
                    }}
                  />
                </label>
                <textarea
                  rows={4}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  className="w-full p-3 rounded-button border border-border bg-surface-subtle font-body text-body-sm text-primary-text"
                />
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                <p className="font-label text-label-md text-primary-text">
                  File: {csvFilename} ({parsedCsvRows.rows.length} rows)
                </p>
                {parsedCsvRows.error ? (
                  <p className="p-2.5 rounded-button bg-error-container text-on-error-container text-body-sm">
                    {parsedCsvRows.error}
                  </p>
                ) : null}
                {parsedCsvRows.rows.map((r) => (
                  <div
                    key={r.rowNum}
                    className="p-2.5 rounded-button bg-surface-subtle border border-border flex items-center justify-between text-body-sm"
                  >
                    <span>
                      #{r.rowNum} {r.businessName} ({r.phone})
                    </span>
                    <StatusBadge
                      label={r.valid ? "Valid" : "Invalid"}
                      tone={r.valid ? "success" : "error"}
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
              <button
                type="button"
                onClick={() => {
                  if (csvStep > 1) setCsvStep((s) => (s - 1) as 1 | 2);
                  else setCsvModalOpen(false);
                }}
                className="px-4 min-h-[44px] rounded-button border border-border font-label text-primary-text text-label-lg"
              >
                {csvStep > 1 ? "Back" : "Cancel"}
              </button>
              {csvStep < 3 ? (
                <button
                  type="button"
                  onClick={() => setCsvStep((s) => (s + 1) as 2 | 3)}
                  className="px-5 min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg"
                >
                  {csvStep === 1 ? "Continue to mapping" : "Review import"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!parsedCsvRows.valid}
                  onClick={handleConfirmCsvImport}
                  className="px-5 min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg disabled:opacity-50"
                >
                  Confirm Import
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Find Businesses Modal */}
      {findModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Find Businesses and Import"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-border">
              <div>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Find Businesses &amp; Import
                </h2>
                <p className="font-body text-body-sm text-muted-text">
                  Describe the Malaysian businesses you want to discover using ordinary language.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFindModalOpen(false)}
                aria-label="Close modal"
                className="w-10 h-10 rounded-button border border-border flex items-center justify-center text-muted-text"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-text">
                  Industry
                </span>
                <input
                  type="text"
                  value={discoverIndustry}
                  onChange={(e) => setDiscoverIndustry(e.target.value)}
                  className="min-h-[44px] px-3 rounded-button border border-border text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-text">
                  Location
                </span>
                <input
                  type="text"
                  value={discoverLocation}
                  onChange={(e) => setDiscoverLocation(e.target.value)}
                  className="min-h-[44px] px-3 rounded-button border border-border text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-text">
                  Number of businesses
                </span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={discoverCount}
                  onChange={(e) => setDiscoverCount(Number(e.target.value))}
                  className="min-h-[44px] px-3 rounded-button border border-border text-body-md"
                />
              </label>
            </div>
            <div className="p-3 rounded-card bg-warning-container/60 border border-warning/30">
              <p className="font-body text-body-sm text-on-warning-container">
                <strong>Compliance Notice:</strong> Finding a public business
                phone number does not automatically authorize contacting it.
                Review contact eligibility before calling. (Connect Business
                Discovery in Settings for live results.)
              </p>
            </div>
            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
              <button
                type="button"
                onClick={() => setFindModalOpen(false)}
                className="px-4 min-h-[44px] rounded-button border border-border font-label text-primary-text text-label-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDemoDiscoverImport}
                className="px-5 min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg"
              >
                {appMode === "demo"
                  ? "Import Selected (Demo)"
                  : "Discover via Billie Chat"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Call Authorization Dialog */}
      {callAuthOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Authorize AI call"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-text/20 backdrop-blur-sm"
        >
          <div className="w-full max-w-md bg-surface-card border border-border rounded-card-lg p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-primary-text">
              Authorize AI call
            </h2>
            <p className="font-body text-body-md text-muted-text">
              {appMode === "demo"
                ? "Confirm Billie is authorized to place an outbound call to this business under your approved sales instructions. (Simulated in Demonstration Mode)"
                : "Live carrier calling requires verified phone consent and an approved campaign."}
            </p>
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setCallAuthOpen(false)}
                className="px-4 min-h-[44px] rounded-button border border-border font-label text-primary-text text-label-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setCallAuthOpen(false);
                  pushToast({
                    title: "Simulation queued",
                    description: "Create or open a campaign to dispatch simulated calls.",
                    tone: "info",
                  });
                }}
                className="px-5 min-h-[44px] rounded-button bg-primary text-on-primary font-label text-label-lg"
              >
                Authorize
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </WorkspaceShell>
  );
}
