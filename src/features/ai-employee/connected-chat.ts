import { z } from "zod";
import { streamEvents, type operations } from "@/lib/sdk/generated";
import type { BillieTask, BillieThread } from "@/types/kws";

export const threadPath = "/api/kws/billie/conversations";
export type ThreadSummary = operations["listBillieConversations"]["responses"][200]["content"]["application/json"][number];
export type Turn = operations["streamBillieMessage"]["requestBody"]["content"]["application/json"];

const taskFrame = z.object({
  id: z.string().uuid(), conversationId: z.string().uuid(), sequence: z.number().int().positive(),
  message: z.string(), reply: z.string().max(8192), createdAt: z.string().datetime(),
  status: z.enum(["draft", "needs_information", "awaiting_approval", "scheduled", "running", "paused",
    "completed", "failed", "cancelled"]),
  card: z.object({ tool: z.string() }).passthrough(),
  decision: z.enum(["approve", "reject"]).optional(), decidedAt: z.string().datetime().optional(),
});
const deltaFrame = z.object({ text: z.string().max(8192) });
const doneFrame = z.object({ conversationId: z.string().uuid() });

export function displayThread(thread: ThreadSummary, tasks: BillieTask[] = []): BillieThread {
  const updated = new Date(thread.updatedAt).toDateString();
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  return {
    ...thread, tasks, groupLabel: updated === today.toDateString() ? "Today"
      : updated === yesterday.toDateString() ? "Yesterday" : "Earlier",
    hasPendingApproval: tasks.some(task => task.status === "awaiting_approval"),
  };
}

async function requireSuccess(response: Response) {
  if (response.ok) return;
  const data = await response.json().catch(() => null);
  const error = z.object({ error: z.object({ message: z.string().max(500) }) }).safeParse(data);
  throw new Error(error.success ? error.data.error.message : `Billie request failed (HTTP ${response.status}).`);
}

export async function connectedRequest<T>(path: string, method = "GET", body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    method, signal,
    ...(body === undefined ? {} : {
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }),
  });
  await requireSuccess(response);
  const data = await response.json();
  if (data?.mode !== "connected") throw new Error("Expected a connected Billie response.");
  return data as T;
}

export async function readBillieTurn(response: Response, id: string, onDelta: (text: string) => void): Promise<BillieTask> {
  await requireSuccess(response);
  let task: BillieTask | undefined;
  let done = false;
  let length = 0;
  for await (const event of streamEvents(response)) {
    if (done) throw new Error("Unexpected event after the Billie reply ended.");
    if (event.event === "delta" && !task) {
      const { text } = deltaFrame.parse(event.data);
      length += text.length;
      if (length > 8192) throw new Error("Billie reply exceeded its size limit.");
      onDelta(text);
    } else if (event.event === "task" && !task) {
      task = taskFrame.parse(event.data);
      if (task.conversationId !== id) throw new Error("Billie returned a task for a different conversation.");
    } else if (event.event === "done" && task) {
      done = doneFrame.parse(event.data).conversationId === id;
      if (!done) throw new Error("Billie ended a different conversation.");
    } else {
      throw new Error("Billie reply was interrupted. Retry the same message or reload the conversation.");
    }
  }
  if (!task || !done) throw new Error("Billie reply ended early. Retry the same message or reload the conversation.");
  return task;
}

export function streamTurn(id: string, body: Turn, onDelta: (text: string) => void, signal: AbortSignal) {
  return fetch(`${threadPath}/${encodeURIComponent(id)}/stream`, {
    method: "POST", signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  }).then(response => readBillieTurn(response, id, onDelta));
}
