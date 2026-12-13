import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "Invalid JSON body." } },
      400,
    );
  }
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.POST("/v1/leads/{id}/consent", {
        params: { path: { id } },
        body: body as {
          channel: "voice";
          kind: "opt_in_enquiry" | "requested_callback" | "opt_out";
          evidenceRef: string;
        },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", lead: res.data });
    },
    () => jsonNoStore({ mode: "demo", updated: true }),
  );
}
