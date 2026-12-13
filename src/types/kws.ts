export type AppMode = "demo" | "connected";

export type ProspectStage =
  | "research"
  | "open"
  | "qualified"
  | "contacted"
  | "won"
  | "lost";

export type ProspectStatusLabel =
  | "New"
  | "Interested"
  | "Follow-up"
  | "Demo booked"
  | "Closed";

export interface ContactVerification {
  formatValid: boolean;
  officialMatch: "verified" | "conflicting" | "unverified";
  crossSource: "verified" | "unverified";
  reachability: "reachable" | "unreachable" | "unknown";
  suppressed: boolean;
  authorized: boolean;
}

export interface ResearchFindingItem {
  id: string;
  title: string;
  category: "observed_fact" | "ai_hypothesis" | "confirmed_by_business";
  text: string;
  source: string;
  sourceUrl?: string;
  observedAt: string;
  impact: "High" | "Medium" | "Low";
  evidence?: string;
  discoveryQuestion?: string;
  status: "pending" | "approved" | "rejected";
}

export interface ProspectProblemSolution {
  id: string;
  problemTitle: string;
  evidence: string;
  status: "confirmed" | "hypothesis";
  impact: "High" | "Medium" | "Low";
  solutionName: string;
  valueProposition: string;
}

export interface ProspectStrategyPlan {
  id: string;
  revision: number;
  status: "draft" | "approved";
  approvedAt?: string;
  aiIdentityDisclosure: string;
  openingHookType:
    | "Problem-discovery"
    | "Industry-specific"
    | "Business-efficiency"
    | "Customer-experience";
  openingHook: string;
  businessContext: string;
  discoveryQuestions: string[];
  potentialNeeds: string[];
  relevantSolutions: string[];
  expectedObjections: { objection: string; response: string }[];
  desiredNextStep: string;
  respectfulExit: string;
}

export interface ProspectRecord {
  id: string;
  businessName: string;
  industry: string;
  location: string;
  contactPerson: string;
  contactRole: string;
  phoneDisplay: string;
  stage: ProspectStage;
  statusLabel: ProspectStatusLabel;
  lastContactLabel: string;
  nextAction: string;
  fitScore: number;
  qualificationSummary: string;
  latestConversationSummary: string;
  notes: string;
  source: "research" | "enquiry" | "synthetic" | "csv";
  sourceRef: string;
  website?: string;
  preferredLanguage?: string;
  openingHours?: string;
  revision: number;
  contact: ContactVerification;
  researchFindings: ResearchFindingItem[];
  problemsSolutions: ProspectProblemSolution[];
  strategy: ProspectStrategyPlan;
  isDemo: boolean;
}

export type CampaignStatus =
  | "running"
  | "scheduled"
  | "draft"
  | "paused"
  | "completed"
  | "stopped"
  | "failed";

export interface CampaignRecord {
  id: string;
  name: string;
  industry: string;
  assignedAgent: string;
  status: CampaignStatus;
  prospectsTotal: number;
  prospectsCalled: number;
  connectedCount: number;
  interestedCount: number;
  demosConfirmed: number;
  demosRequested: number;
  followUpsCount: number;
  budgetMyr: number;
  spentMyr: number;
  scheduledLabel: string;
  presetObjective: string;
  summaryText: string;
  isSimulated: boolean;
  isDemo: boolean;
  events: {
    id: string;
    time: string;
    text: string;
    badge: string;
    tone: "success" | "primary" | "warning" | "error";
  }[];
  prospectIds: string[];
}

export type BuyingIntent =
  | "Interested"
  | "Considering"
  | "Ready to discuss purchase"
  | "Needs information"
  | "Not interested"
  | "Unknown";

export type ObservedReaction =
  | "Receptive"
  | "Curious"
  | "Neutral"
  | "Skeptical"
  | "Busy"
  | "Frustrated"
  | "Annoyed"
  | "Unknown";

export interface TranscriptSegment {
  id: string;
  timestamp: string;
  offsetMs: number;
  speaker: string;
  role: "assistant" | "prospect";
  text: string;
  highlighted?: boolean;
}

export interface CallAttemptRecord {
  id: string;
  prospectId: string;
  businessName: string;
  contactPerson: string;
  contactRole: string;
  campaignId: string;
  campaignName: string;
  dateTimeLabel: string;
  durationLabel: string;
  status: "completed" | "voicemail" | "failed" | "cancelled";
  outcomeLabel: string;
  buyingIntent: BuyingIntent;
  observedReaction: ObservedReaction;
  intentVerified: boolean;
  followUpStatus: string;
  costMyr: number;
  recordingAvailable: boolean;
  recordingUrl?: string;
  transcriptStatus: "available" | "expired" | "unavailable";
  conversationSummary: string;
  confirmedBottleneck: string;
  currentTools: string;
  buyingSignals: { timestamp: string; text: string }[];
  reactionSignals: { timestampRange: string; text: string }[];
  objections: {
    resolvedAt?: string;
    objection: string;
    response: string;
  }[];
  timelineMarkers: {
    timestamp: string;
    label: string;
    tone: "default" | "warning" | "primary" | "success";
  }[];
  transcript: TranscriptSegment[];
  failureReason?: string;
  isSimulated: boolean;
  isDemo: boolean;
}

export interface FollowUpRecord {
  id: string;
  attemptId: string;
  prospectId: string;
  campaignId: string;
  businessName: string;
  contactPerson: string;
  channel: "WhatsApp" | "Voice" | "Email";
  previousOutcome: string;
  agreedTimeLabel: string;
  scheduledAtIso: string;
  planText: string;
  status: "awaiting_approval" | "scheduled" | "cancelled" | "completed";
  evidenceRef?: string;
  isSimulated: boolean;
  isDemo: boolean;
}

export type MemoryCategory =
  | "products"
  | "company"
  | "founder"
  | "sales"
  | "problems"
  | "prospects"
  | "rules";

export interface KnowledgeMemoryEntry {
  id: string;
  category: MemoryCategory;
  title: string;
  sourceLabel: string;
  updatedAtLabel: string;
  scope: "Global" | "Prospect-specific";
  prospectId?: string;
  status: "Approved" | "Pending Review" | "Disabled" | "Prospect-specific";
  content: string;
  format?: "text" | "txt" | "docx" | "pdf";
  sourceFilename?: string;
  revision: number;
  isDemo: boolean;
}

export interface BillieTaskCard {
  tool: string;
  [key: string]: unknown;
}

export interface BillieTask {
  id: string;
  conversationId: string;
  sequence: number;
  message: string;
  reply: string;
  status:
    | "completed"
    | "awaiting_approval"
    | "needs_information"
    | "draft"
    | "scheduled"
    | "running"
    | "paused"
    | "cancelled"
    | "failed";
  card: BillieTaskCard;
  createdAt: string;
  decision?: "approve" | "reject";
  decidedAt?: string;
}

export interface BillieThread {
  id: string;
  agentId: string;
  version: number;
  title: string;
  pinned?: boolean;
  groupLabel: "Pinned" | "Today" | "Yesterday" | "Earlier";
  archived: boolean;
  turns: number;
  updatedAt: string;
  hasPendingApproval?: boolean;
  presetKey?: "discovery" | "campaign" | "memory" | "call-analysis" | "custom";
  tasks: BillieTask[];
}

export interface ActionCenterItem {
  id: string;
  category: "follow_up" | "demo_request" | "knowledge_gap" | "campaign_issue" | "task_review";
  title: string;
  subtitle: string;
  detailBody: string;
  badge: string;
  tone: "warning" | "success" | "primary" | "error";
  href: string;
  taskId?: string;
  conversationId?: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  status: "Not Connected" | "Backend Required" | "Verified" | "Connected";
  tone: "warning" | "success" | "error";
  detailText: string;
  supportsTest: boolean;
  supportsConfigure: boolean;
}

export interface DashboardSnapshot {
  mode: AppMode;
  billieAvailable: boolean;
  currentCampaignName: string;
  callsCompletedThisWeek: number;
  voiceLineDisplay: string;
  kpis: {
    callsToday: number;
    callsTrend: string;
    interestedProspects: number;
    interestedRate: string;
    demosBooked: number;
    demosTodayLabel: string;
    followUpsDue: number;
    followUpsReviewLabel: string;
    connectedCalls: number;
    avgCallDuration: string;
  };
  recentCalls: {
    id: string;
    businessName: string;
    meta: string;
    badge: string;
    tone: "success" | "primary" | "warning";
  }[];
  upcomingDemos: {
    id: string;
    businessName: string;
    meta: string;
    badge: string;
  }[];
  weeklySummary: string;
  actionCenterCount: number;
  actionCenterItems: ActionCenterItem[];
}
