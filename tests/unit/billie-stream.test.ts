import { expect, it } from "vitest";
import { readBillieTurn } from "@/features/ai-employee/connected-chat";

const conversationId = "fa9511a3-f5aa-41cd-8e47-281fc2014957";
const task = {
  id: "1d714832-ef4a-43ec-8236-b1a40b7ed829", conversationId, sequence: 1,
  message: "Remember demo format: remote", reply: "Review this proposal.", status: "awaiting_approval",
  card: { tool: "propose_memory", topic: "demo format", previous: null, proposed: "remote" },
  createdAt: "2026-12-13T00:00:00.000Z",
};
const event = (name: string, data: unknown) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;
const stream = (body: string) => new Response(body, { headers: { "Content-Type": "text/event-stream" } });

it("renders provisional deltas and accepts a stored task only after the matching completion event", async () => {
  const deltas: string[] = [];
  const response = stream(event("delta", { text: task.reply }) + event("task", task) + event("done", { conversationId }));
  await expect(readBillieTurn(response, conversationId, text => deltas.push(text))).resolves.toEqual(task);
  expect(deltas).toEqual([task.reply]);
});

it("rejects incomplete, malformed and unrelated streams before they can display a review", async () => {
  for (const body of [
    event("task", task),
    event("task", { ...task, decision: "launch" }) + event("done", { conversationId }),
    event("task", { ...task, conversationId: task.id }) + event("done", { conversationId }),
    event("task", task) + event("done", { conversationId: task.id }),
    event("task", task) + event("error", { code: "STREAM_FAILED" }),
  ]) {
    await expect(readBillieTurn(stream(body), conversationId, () => {})).rejects.toBeInstanceOf(Error);
  }
});
