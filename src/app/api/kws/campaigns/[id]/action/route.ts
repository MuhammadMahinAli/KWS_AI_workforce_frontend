import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    action?: "pause" | "resume" | "stop" | "dispatch";
  } | null;

  if (
    !body?.action ||
    !["pause", "resume", "stop", "dispatch"].includes(body.action)
  ) {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "Invalid campaign action." } },
      400,
    );
  }

  return withKwsAuth(
    request,
    async (client) => {
      const pathMap = {
        pause: "/v1/campaigns/{id}/pause",
        resume: "/v1/campaigns/{id}/resume",
        stop: "/v1/campaigns/{id}/stop",
        dispatch: "/v1/campaigns/{id}/dispatch",
      } as const;
      const endpoint = pathMap[body.action as keyof typeof pathMap];
      const res = await client.POST(endpoint, { params: { path: { id } } });
      if (res.error) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", data: res.data ?? null });
    },
    () => jsonNoStore({ mode: "demo", action: body.action, updated: true }),
  );
}
