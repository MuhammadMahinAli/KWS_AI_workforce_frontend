import { z } from "zod";
import type { BillieTask } from "@/types/kws";
import { StatusBadge } from "@/components/ui/StatusBadge";

const memory = z.object({
  tool: z.literal("propose_memory"), topic: z.string(), previous: z.string().nullable(), proposed: z.string().nullable(),
});
const knowledge = z.object({
  tool: z.literal("propose_knowledge"), visibility: z.literal("agent_answers"), mode: z.literal("offline"),
  document: z.object({ source: z.string(), text: z.string().min(1).max(8000) }),
  origin: z.object({ filename: z.string(), format: z.enum(["txt", "docx", "pdf"]), bytes: z.number().int().positive() }).optional(),
  current: z.object({ version: z.number().int().positive() }).nullable(),
});
const reviewCard = z.discriminatedUnion("tool", [memory, knowledge]);

export function ConnectedTaskCard({ task, disabled, onDecision }: {
  task: BillieTask;
  disabled: boolean;
  onDecision: (task: BillieTask, decision: "approve" | "reject") => void;
}) {
  const result = reviewCard.safeParse(task.card);
  if (!result.success) {
    return task.status === "awaiting_approval" ? (
      <p className="font-body text-body-sm text-muted-text">Review for this task is unavailable in Billie Chat.</p>
    ) : null;
  }
  const card = result.data;
  const isKnowledge = card.tool === "propose_knowledge";
  const canDecide = !disabled && task.status === "awaiting_approval";
  return (
    <article className="min-w-0 bg-surface-card border border-border rounded-card-lg p-gutter-md shadow-sm flex flex-col gap-gutter-sm" aria-label={isKnowledge ? "Knowledge review" : "Memory review"}>
      <h2 className="font-headline text-title-md text-primary-text">
        {isKnowledge ? "Proposed Knowledge Publication" : "Proposed Memory Update"}
      </h2>
      {isKnowledge ? (
        <>
          <p className="font-title text-title-md text-primary-text">{card.document.source}</p>
          <p className="font-body text-body-sm text-muted-text">
            {card.origin ? `${card.origin.filename} · ${card.origin.format.toUpperCase()} · ${card.origin.bytes} bytes · ` : ""}
            {card.current ? `Current revision ${card.current.version}` : "New source"} · Offline agent answers
          </p>
          <pre className="p-3 rounded-card bg-surface-subtle border border-border font-body text-body-sm text-primary-text whitespace-pre-wrap break-words max-h-48 overflow-y-auto" tabIndex={0}>
            {card.document.text}
          </pre>
        </>
      ) : (
        <>
          <StatusBadge label={card.topic} tone="primary" size="sm" />
          <dl className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-sm">
            <div className="p-3 rounded-card bg-surface-subtle border border-border">
              <dt className="font-label text-label-sm text-muted-text">Existing Memory</dt>
              <dd className="font-body text-body-sm text-primary-text whitespace-pre-wrap break-words">{card.previous ?? "No active memory"}</dd>
            </div>
            <div className="p-3 rounded-card bg-primary-soft/50 border border-primary/30">
              <dt className="font-label text-label-sm text-muted-text">Proposed Change</dt>
              <dd className="font-body text-body-sm text-primary-text whitespace-pre-wrap break-words">{card.proposed ?? "Disable this memory"}</dd>
            </div>
          </dl>
        </>
      )}
      {task.decision ? (
        <p role="status" className="font-label text-label-md text-primary-text">
          {task.decision === "reject" ? "Rejected" : isKnowledge ? "Published" : "Memory updated"}
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-gutter-sm pt-2 border-t border-border">
          <button type="button" disabled={!canDecide} onClick={() => onDecision(task, "approve")}
            className="px-4 min-h-[40px] rounded-button bg-primary text-on-primary font-label text-label-md disabled:opacity-50">
            {isKnowledge ? "Approve & Publish Knowledge" : card.proposed === null ? "Approve & Disable Memory" : "Approve & Remember"}
          </button>
          <button type="button" disabled={!canDecide} onClick={() => onDecision(task, "reject")}
            className="px-4 min-h-[40px] rounded-button bg-surface-subtle border border-border text-muted-text font-label text-label-md disabled:opacity-50">
            Reject
          </button>
        </div>
      )}
    </article>
  );
}
