import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_INTEGRATIONS } from "@/mocks/demo-data";

export async function GET(request: NextRequest) {
  return withKwsAuth(
    request,
    async (client) => {
      const [usageRes, analyticsRes] = await Promise.all([
        client.GET("/v1/usage"),
        client.GET("/v1/analytics"),
      ]);
      if (usageRes.error || analyticsRes.error) {
        const safe = extractSafeError(
          usageRes.error ?? analyticsRes.error,
          502,
        );
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({
        mode: "connected",
        usage: usageRes.data,
        analytics: analyticsRes.data,
      });
    },
    () =>
      jsonNoStore({
        mode: "demo",
        usage: {
          mode: "demo",
          callsToday: 48,
          simulatedSpendMyr: 51.4,
          approvedKnowledgeDocs: 48,
        },
        integrations: DEMO_INTEGRATIONS,
      }),
  );
}
