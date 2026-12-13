import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_CALL_ATTEMPTS } from "@/mocks/demo-data";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.GET("/v1/call-attempts/{id}/report", {
        params: { path: { id } },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 404);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", report: res.data });
    },
    () => {
      const attempt = DEMO_CALL_ATTEMPTS.find((a) => a.id === id);
      if (!attempt) {
        return jsonNoStore(
          { error: { code: "NOT_FOUND", message: "Call report not found." } },
          404,
        );
      }
      return jsonNoStore({ mode: "demo", report: attempt });
    },
  );
}
