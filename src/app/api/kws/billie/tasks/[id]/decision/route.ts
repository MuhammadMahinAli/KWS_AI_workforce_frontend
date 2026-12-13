import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    decision?: "approve" | "reject";
    attachment?: { filename: string; text: string };
  } | null;
  if (!body || (body.decision !== "approve" && body.decision !== "reject")) {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "Decision must be approve or reject." } },
      400,
    );
  }
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.POST("/v1/billie/tasks/{id}/decision", {
        params: { path: { id } },
        body: {
          decision: body.decision as "approve" | "reject",
          ...(body.attachment ? { attachment: body.attachment } : {}),
        },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", task: res.data });
    },
    () => jsonNoStore({ mode: "demo", decided: body.decision }),
  );
}
