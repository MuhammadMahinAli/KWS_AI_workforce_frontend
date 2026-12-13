import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_FOLLOW_UPS } from "@/mocks/demo-data";

export async function GET(request: NextRequest) {
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.GET("/v1/billie/follow-ups");
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", followUps: res.data });
    },
    () => jsonNoStore({ mode: "demo", followUps: DEMO_FOLLOW_UPS }),
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "Invalid follow-up payload." } },
      400,
    );
  }
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.POST("/v1/billie/follow-ups", {
        body: body as { attemptId: string; key: string; scheduledAt: string },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", followUp: res.data }, 201);
    },
    () => jsonNoStore({ mode: "demo", created: true }, 201),
  );
}
