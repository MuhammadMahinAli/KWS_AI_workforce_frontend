"use client";

import { create } from "zustand";
import {
  DEMO_ACTION_ITEMS,
  DEMO_BILLIE_THREADS,
  DEMO_CALL_ATTEMPTS,
  DEMO_CAMPAIGNS,
  DEMO_DASHBOARD,
  DEMO_FOLLOW_UPS,
  DEMO_INTEGRATIONS,
  DEMO_KNOWLEDGE_ENTRIES,
  DEMO_PROSPECTS,
} from "@/mocks/demo-data";
import type {
  ActionCenterItem,
  BillieTask,
  BillieThread,
  CallAttemptRecord,
  CampaignRecord,
  CampaignStatus,
  FollowUpRecord,
  IntegrationItem,
  KnowledgeMemoryEntry,
  MemoryCategory,
  ProspectRecord,
  ResearchFindingItem,
} from "@/types/kws";

interface DemoState {
  billieAvailable: boolean;
  toggleBillieAvailable: () => void;
  prospects: ProspectRecord[];
  campaigns: CampaignRecord[];
  callAttempts: CallAttemptRecord[];
  followUps: FollowUpRecord[];
  knowledgeEntries: KnowledgeMemoryEntry[];
  threads: BillieThread[];
  activeThreadId: string | null;
  actionItems: ActionCenterItem[];
  integrations: IntegrationItem[];

  // Actions
  setActiveThreadId: (id: string | null) => void;
  addProspect: (input: {
    businessName: string;
    industry: string;
    phone: string;
    contactPerson?: string;
    location: string;
    authorized: boolean;
  }) => ProspectRecord;
  importCsvProspects: (rows: { businessName: string; phone: string }[]) => ProspectRecord[];
  updateProspectResearchStatus: (
    prospectId: string,
    findingId: string,
    status: ResearchFindingItem["status"],
  ) => void;
  approveProspectStrategy: (prospectId: string) => void;
  toggleProspectOptOut: (prospectId: string, optOut: boolean) => void;

  // Campaign actions
  launchDemoCampaign: (input: {
    name: string;
    industry: string;
    presetObjective: string;
    prospectIds: string[];
    budgetMyr: number;
    scheduledLabel: string;
    researchOnly: boolean;
  }) => CampaignRecord;
  updateCampaignStatus: (campaignId: string, status: CampaignStatus) => void;

  // Follow-up actions
  createFollowUp: (input: {
    attemptId: string;
    scheduledAtIso: string;
    agreedTimeLabel: string;
    channel: "WhatsApp" | "Voice" | "Email";
    planText: string;
  }) => FollowUpRecord | null;
  decideFollowUp: (followUpId: string, decision: "approve" | "cancel") => void;

  // Knowledge & Memory actions
  addKnowledgeEntry: (input: {
    category: MemoryCategory;
    title: string;
    content: string;
    sourceLabel: string;
    format?: "text" | "txt" | "docx" | "pdf";
    sourceFilename?: string;
    prospectId?: string;
  }) => KnowledgeMemoryEntry;
  toggleKnowledgeStatus: (id: string) => void;
  deleteKnowledgeEntry: (id: string) => void;

  // Billie Chat actions
  createThread: (title?: string) => BillieThread;
  renameThread: (id: string, title: string) => void;
  archiveThread: (id: string, archived: boolean) => void;
  deleteThread: (id: string) => void;
  sendDemoBillieMessage: (
    threadId: string,
    message: string,
    attachment?: { filename: string; format: "txt" | "docx" | "pdf" | "csv"; extractedText: string },
  ) => BillieTask;
  decideDemoTask: (
    taskId: string,
    decision: "approve" | "reject",
  ) => BillieTask | null;

  // Action center
  dismissActionItem: (id: string) => void;

  // Integrations
  updateIntegrationStatus: (
    id: string,
    status: IntegrationItem["status"],
    tone: IntegrationItem["tone"],
  ) => void;
}

export const useDemoStore = create<DemoState>((set, get) => ({
  billieAvailable: DEMO_DASHBOARD.billieAvailable,
  toggleBillieAvailable: () =>
    set((s) => ({ billieAvailable: !s.billieAvailable })),
  prospects: DEMO_PROSPECTS,
  campaigns: DEMO_CAMPAIGNS,
  callAttempts: DEMO_CALL_ATTEMPTS,
  followUps: DEMO_FOLLOW_UPS,
  knowledgeEntries: DEMO_KNOWLEDGE_ENTRIES,
  threads: DEMO_BILLIE_THREADS,
  activeThreadId: "thread-discovery",
  actionItems: DEMO_ACTION_ITEMS,
  integrations: DEMO_INTEGRATIONS,

  setActiveThreadId: (id) => set({ activeThreadId: id }),

  addProspect: (input) => {
    const newProspect: ProspectRecord = {
      id: `pros-${Date.now()}`,
      businessName: input.businessName,
      industry: input.industry,
      location: input.location,
      contactPerson: input.contactPerson || "Reception",
      contactRole: "Contact",
      phoneDisplay: input.phone,
      stage: "research",
      statusLabel: "New",
      lastContactLabel: "Not called yet",
      nextAction: input.authorized ? "Add to campaign" : "Review contact eligibility",
      fitScore: 76,
      qualificationSummary:
        "Added manually in Demonstration Mode. Pending AI research review.",
      latestConversationSummary: "No calls attempted yet.",
      notes: "",
      source: "enquiry",
      sourceRef: "manual-entry",
      revision: 1,
      contact: {
        formatValid: true,
        officialMatch: "unverified",
        crossSource: "unverified",
        reachability: "unknown",
        suppressed: false,
        authorized: input.authorized,
      },
      researchFindings: [],
      problemsSolutions: [],
      strategy: {
        id: `strat-${Date.now()}`,
        revision: 1,
        status: "draft",
        aiIdentityDisclosure:
          "This is Billie, an AI consultant from KWS Technology.",
        openingHookType: "Problem-discovery",
        openingHook: `“Hi, this is Billie from KWS Technology calling ${input.businessName}.”`,
        businessContext: `${input.industry} in ${input.location}`,
        discoveryQuestions: [
          "How does your team currently handle incoming customer inquiries outside business hours?",
        ],
        potentialNeeds: [],
        relevantSolutions: ["KWS AI Receptionist"],
        expectedObjections: [],
        desiredNextStep: "Qualify fit for 15-minute demonstration.",
        respectfulExit: "Thank you for your time.",
      },
      isDemo: true,
    };
    set((s) => ({ prospects: [newProspect, ...s.prospects] }));
    return newProspect;
  },

  importCsvProspects: (rows) => {
    const created: ProspectRecord[] = rows.map((row, idx) => ({
      id: `pros-csv-${Date.now()}-${idx}`,
      businessName: row.businessName,
      industry: "SME (CSV Import)",
      location: "Malaysia",
      contactPerson: "Contact Pending",
      contactRole: "Pending verification",
      phoneDisplay: row.phone,
      stage: "research",
      statusLabel: "New",
      lastContactLabel: "Not called yet",
      nextAction: "Verify contact & research",
      fitScore: 70,
      qualificationSummary: "Imported via CSV (Demonstration Mode).",
      latestConversationSummary: "No calls attempted yet.",
      notes: "",
      source: "csv",
      sourceRef: "csv-import",
      revision: 1,
      contact: {
        formatValid: true,
        officialMatch: "unverified",
        crossSource: "unverified",
        reachability: "unknown",
        suppressed: false,
        authorized: false,
      },
      researchFindings: [],
      problemsSolutions: [],
      strategy: {
        id: `strat-csv-${Date.now()}-${idx}`,
        revision: 1,
        status: "draft",
        aiIdentityDisclosure: "This is Billie, an AI consultant from KWS Technology.",
        openingHookType: "Problem-discovery",
        openingHook: `“Hi, this is Billie from KWS Technology calling ${row.businessName}.”`,
        businessContext: "Imported from CSV",
        discoveryQuestions: ["How do you handle missed after-hours inquiries?"],
        potentialNeeds: [],
        relevantSolutions: ["KWS AI Receptionist"],
        expectedObjections: [],
        desiredNextStep: "Schedule discovery demo.",
        respectfulExit: "Thank you for your time.",
      },
      isDemo: true,
    }));
    set((s) => ({ prospects: [...created, ...s.prospects] }));
    return created;
  },

  updateProspectResearchStatus: (prospectId, findingId, status) =>
    set((s) => ({
      prospects: s.prospects.map((p) =>
        p.id === prospectId
          ? {
              ...p,
              researchFindings: p.researchFindings.map((rf) =>
                rf.id === findingId ? { ...rf, status } : rf,
              ),
            }
          : p,
      ),
    })),

  approveProspectStrategy: (prospectId) =>
    set((s) => ({
      prospects: s.prospects.map((p) =>
        p.id === prospectId
          ? {
              ...p,
              strategy: {
                ...p.strategy,
                status: "approved",
                approvedAt: new Date().toISOString(),
              },
            }
          : p,
      ),
    })),

  toggleProspectOptOut: (prospectId, optOut) =>
    set((s) => ({
      prospects: s.prospects.map((p) =>
        p.id === prospectId
          ? {
              ...p,
              stage: optOut ? "lost" : p.stage,
              statusLabel: optOut ? "Closed" : p.statusLabel,
              contact: {
                ...p.contact,
                suppressed: optOut,
                authorized: optOut ? false : p.contact.authorized,
              },
            }
          : p,
      ),
    })),

  launchDemoCampaign: (input) => {
    const newCamp: CampaignRecord = {
      id: `camp-${Date.now()}`,
      name: input.name,
      industry: input.industry,
      assignedAgent: "Billie",
      status: input.researchOnly ? "completed" : "running",
      prospectsTotal: Math.max(input.prospectIds.length, 5),
      prospectsCalled: 0,
      connectedCount: 0,
      interestedCount: 0,
      demosConfirmed: 0,
      demosRequested: 0,
      followUpsCount: 0,
      budgetMyr: input.budgetMyr,
      spentMyr: 0,
      scheduledLabel: input.scheduledLabel,
      presetObjective: input.presetObjective,
      summaryText: input.researchOnly
        ? "Research-only run completed (no outbound calls placed)."
        : `Authorized simulated pilot queued (${input.scheduledLabel}).`,
      isSimulated: true,
      isDemo: true,
      prospectIds: input.prospectIds,
      events: [
        {
          id: `ev-${Date.now()}`,
          time: "Just now",
          text: input.researchOnly
            ? `Research completed for ${input.name}`
            : `Campaign authorized & launched in Demonstration Mode`,
          badge: input.researchOnly ? "Research" : "Launched",
          tone: "success",
        },
      ],
    };
    set((s) => ({ campaigns: [newCamp, ...s.campaigns] }));
    return newCamp;
  },

  updateCampaignStatus: (campaignId, status) =>
    set((s) => ({
      campaigns: s.campaigns.map((c) =>
        c.id === campaignId ? { ...c, status } : c,
      ),
    })),

  createFollowUp: (input) => {
    const attempt = get().callAttempts.find((a) => a.id === input.attemptId);
    if (!attempt) return null;
    const fu: FollowUpRecord = {
      id: `fu-${Date.now()}`,
      attemptId: input.attemptId,
      prospectId: attempt.prospectId,
      campaignId: attempt.campaignId,
      businessName: attempt.businessName,
      contactPerson: attempt.contactPerson,
      channel: input.channel,
      previousOutcome: attempt.outcomeLabel,
      agreedTimeLabel: input.agreedTimeLabel,
      scheduledAtIso: input.scheduledAtIso,
      planText: input.planText,
      status: "awaiting_approval",
      evidenceRef: `demo-cb-${Date.now()}`,
      isSimulated: true,
      isDemo: true,
    };
    set((s) => ({ followUps: [fu, ...s.followUps] }));
    return fu;
  },

  decideFollowUp: (followUpId, decision) =>
    set((s) => ({
      followUps: s.followUps.map((f) =>
        f.id === followUpId
          ? {
              ...f,
              status: decision === "approve" ? "scheduled" : "cancelled",
            }
          : f,
      ),
    })),

  addKnowledgeEntry: (input) => {
    const entry: KnowledgeMemoryEntry = {
      id: `km-${Date.now()}`,
      category: input.category,
      title: input.title,
      sourceLabel: input.sourceLabel,
      updatedAtLabel: "Just now",
      scope: input.category === "prospects" ? "Prospect-specific" : "Global",
      prospectId: input.prospectId,
      status: input.category === "prospects" ? "Prospect-specific" : "Approved",
      content: input.content,
      format: input.format ?? "text",
      sourceFilename: input.sourceFilename,
      revision: 1,
      isDemo: true,
    };
    set((s) => ({ knowledgeEntries: [entry, ...s.knowledgeEntries] }));
    return entry;
  },

  toggleKnowledgeStatus: (id) =>
    set((s) => ({
      knowledgeEntries: s.knowledgeEntries.map((e) =>
        e.id === id
          ? { ...e, status: e.status === "Disabled" ? "Approved" : "Disabled" }
          : e,
      ),
    })),

  deleteKnowledgeEntry: (id) =>
    set((s) => ({
      knowledgeEntries: s.knowledgeEntries.filter((e) => e.id !== id),
    })),

  createThread: (title = "New conversation") => {
    const thread: BillieThread = {
      id: `thread-${Date.now()}`,
      agentId: "billie-v4-2",
      version: 4,
      title,
      groupLabel: "Today",
      archived: false,
      turns: 0,
      updatedAt: new Date().toISOString(),
      presetKey: "custom",
      tasks: [],
    };
    set((s) => ({
      threads: [thread, ...s.threads],
      activeThreadId: thread.id,
    }));
    return thread;
  },

  renameThread: (id, title) =>
    set((s) => ({
      threads: s.threads.map((t) => (t.id === id ? { ...t, title } : t)),
    })),

  archiveThread: (id, archived) =>
    set((s) => ({
      threads: s.threads.map((t) => (t.id === id ? { ...t, archived } : t)),
    })),

  deleteThread: (id) =>
    set((s) => {
      const remaining = s.threads.filter((t) => t.id !== id);
      return {
        threads: remaining,
        activeThreadId:
          s.activeThreadId === id ? (remaining[0]?.id ?? null) : s.activeThreadId,
      };
    }),

  sendDemoBillieMessage: (threadId, message, attachment) => {
    const lower = message.toLowerCase();
    let task: BillieTask;

    if (attachment && attachment.format !== "csv") {
      task = {
        id: `task-${Date.now()}`,
        conversationId: threadId,
        sequence: Date.now(),
        message,
        reply: `Extracted ${attachment.extractedText.length} characters from ${attachment.filename}. Review the exact text below before approving publication to Billie's knowledge base.`,
        status: "awaiting_approval",
        createdAt: new Date().toISOString(),
        card: {
          tool: "propose_knowledge",
          sourceTitle: attachment.filename.replace(/\.[^.]+$/, ""),
          filename: attachment.filename,
          format: attachment.format,
          extractedText: attachment.extractedText,
          visibility: "agent_answers",
        },
      };
    } else if (attachment && attachment.format === "csv") {
      task = {
        id: `task-${Date.now()}`,
        conversationId: threadId,
        sequence: Date.now(),
        message,
        reply: `Previewed ${attachment.filename}. Approve to import valid rows into Prospects.`,
        status: "awaiting_approval",
        createdAt: new Date().toISOString(),
        card: {
          tool: "import_prospects",
          filename: attachment.filename,
          extractedText: attachment.extractedText,
        },
      };
    } else if (lower.includes("remember") || lower.includes("teach billie")) {
      const topic = message.replace(/^(remember|teach billie)\s*(that)?\s*/i, "").trim();
      task = {
        id: `task-${Date.now()}`,
        conversationId: threadId,
        sequence: Date.now(),
        message,
        reply: "Review this proposed memory update before Billie saves it.",
        status: "awaiting_approval",
        createdAt: new Date().toISOString(),
        card: {
          tool: "propose_memory",
          topic: "Founder Preference • Global",
          previous: "No previous entry on this topic.",
          proposed: topic || message,
          sourceNote: "Source: Founder instruction (Mahin) • Demonstration Mode",
        },
      };
    } else if (lower.includes("find") || lower.includes("discover")) {
      task = {
        id: `task-${Date.now()}`,
        conversationId: threadId,
        sequence: Date.now(),
        message,
        reply:
          "I found matching businesses in Demonstration Mode. Review eligibility before importing them into Prospects.",
        status: "awaiting_approval",
        createdAt: new Date().toISOString(),
        card: {
          tool: "discover_businesses",
          title: "Business Discovery Results (Demonstration Mode)",
          summary: "3 synthetic businesses matched • 2 eligible • 1 duplicate",
          rows: [
            {
              id: `disc-${Date.now()}-1`,
              businessName: "Bangsar Smile Dental",
              area: "Bangsar, KL",
              eligibility: "Eligible",
              duplicate: false,
              prospectId: "pros-lumina",
            },
            {
              id: `disc-${Date.now()}-2`,
              businessName: "Hartamas Dental Studio",
              area: "Sri Hartamas, KL",
              eligibility: "Eligible",
              duplicate: false,
              prospectId: "pros-dentalcare",
            },
          ],
          researchBrief: {
            businessName: "Bangsar Smile Dental",
            observedFact:
              "Website lists WhatsApp-only booking with clinic hours Mon–Sat 9:30 AM–6:00 PM.",
            aiHypothesis:
              "Evening patient inquiries may wait until next morning (needs discovery validation).",
            relevantSolution:
              "KWS AI Receptionist (EN/BM) — recommend only if gap is confirmed.",
          },
        },
      };
    } else if (lower.includes("campaign") || lower.includes("strategy") || lower.includes("call ")) {
      task = {
        id: `task-${Date.now()}`,
        conversationId: threadId,
        sequence: Date.now(),
        message,
        reply:
          "Prepared a reviewable consultative outreach task. Calls are never placed without your explicit approval.",
        status: "awaiting_approval",
        createdAt: new Date().toISOString(),
        card: {
          tool: "prepare_strategy",
          taskTitle: "Task: Consultative Outreach Plan",
          eligibleCount: "4 eligible clinics",
          scheduleWindow: "Next business morning 9:30 AM MYT",
          estimatedCost: "RM 12.00 (simulated)",
          disclosureNote:
            "Billie discloses AI identity at call start and respects Do-Not-Contact exclusions.",
        },
      };
    } else if (lower.includes("recall")) {
      const entries = get().knowledgeEntries;
      task = {
        id: `task-${Date.now()}`,
        conversationId: threadId,
        sequence: Date.now(),
        message,
        reply: `Approved knowledge/memory entries currently active (${entries.length}): "${entries[0]?.content ?? "No entries"}"`,
        status: "completed",
        createdAt: new Date().toISOString(),
        card: {
          tool: "recall_memory",
          entriesCount: entries.length,
        },
      };
    } else if (lower.includes("usage") || lower.includes("cost") || lower.includes("summary") || lower.includes("performance")) {
      task = {
        id: `task-${Date.now()}`,
        conversationId: threadId,
        sequence: Date.now(),
        message,
        reply:
          "This week (Demonstration Mode): 142 simulated calls completed, 34 interested prospects, 12 demos booked, and RM 51.40 simulated spend across active campaigns.",
        status: "completed",
        createdAt: new Date().toISOString(),
        card: {
          tool: "usage",
          summary: "142 calls • 34 interested • 12 demos",
        },
      };
    } else {
      task = {
        id: `task-${Date.now()}`,
        conversationId: threadId,
        sequence: Date.now(),
        message,
        reply:
          "Understood. In Demonstration Mode I can help you discover businesses (`Find 20 clinics in KL`), prepare outreach (`Prepare a campaign strategy`), review call intelligence, or remember company knowledge (`Remember ...` or attach TXT/DOCX/PDF).",
        status: "completed",
        createdAt: new Date().toISOString(),
        card: {
          tool: "assistant_note",
        },
      };
    }

    set((s) => ({
      threads: s.threads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              title:
                t.turns === 0 && t.title === "New conversation"
                  ? message.slice(0, 42)
                  : t.title,
              turns: t.turns + 1,
              updatedAt: new Date().toISOString(),
              hasPendingApproval:
                task.status === "awaiting_approval" || t.hasPendingApproval,
              tasks: [...t.tasks, task],
            }
          : t,
      ),
    }));
    return task;
  },

  decideDemoTask: (taskId, decision) => {
    let updatedTask: BillieTask | null = null;
    const now = new Date().toISOString();

    set((s) => ({
      threads: s.threads.map((t) => ({
        ...t,
        tasks: t.tasks.map((task) => {
          if (task.id !== taskId) return task;
          updatedTask = {
            ...task,
            status: decision === "approve" ? "completed" : "cancelled",
            decision,
            decidedAt: now,
          };
          return updatedTask;
        }),
      })),
    }));

    if (updatedTask && decision === "approve") {
      const card = (updatedTask as BillieTask).card;
      if (card.tool === "propose_memory" && typeof card.proposed === "string") {
        get().addKnowledgeEntry({
          category: "products",
          title:
            typeof card.topic === "string"
              ? card.topic
              : "Approved Billie Memory",
          content: card.proposed,
          sourceLabel: "Mahin (Billie Chat Approval)",
          format: "text",
        });
      } else if (
        card.tool === "propose_knowledge" &&
        typeof card.extractedText === "string"
      ) {
        get().addKnowledgeEntry({
          category: "company",
          title:
            typeof card.sourceTitle === "string"
              ? card.sourceTitle
              : "Approved Document Knowledge",
          content: card.extractedText,
          sourceLabel:
            typeof card.filename === "string" ? card.filename : "Uploaded file",
          format:
            card.format === "pdf" || card.format === "docx" || card.format === "txt"
              ? card.format
              : "text",
          sourceFilename:
            typeof card.filename === "string" ? card.filename : undefined,
        });
      } else if (card.tool === "discover_businesses" && Array.isArray(card.rows)) {
        const eligible = (card.rows as { businessName?: string; duplicate?: boolean }[])
          .filter((r) => !r.duplicate && r.businessName)
          .map((r) => ({
            businessName: r.businessName as string,
            phone: "+60 3-2700 8899",
          }));
        if (eligible.length > 0) {
          get().importCsvProspects(eligible);
        }
      }
    }

    return updatedTask;
  },

  dismissActionItem: (id) =>
    set((s) => ({
      actionItems: s.actionItems.filter((a) => a.id !== id),
    })),

  updateIntegrationStatus: (id, status, tone) =>
    set((s) => ({
      integrations: s.integrations.map((item) =>
        item.id === id ? { ...item, status, tone } : item,
      ),
    })),
}));
