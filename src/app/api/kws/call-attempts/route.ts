import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_CALL_ATTEMPTS } from "@/mocks/demo-data";

export async function GET(request: NextRequest) {
  const campaignId = request.nextUrl.searchParams.get("campaignId") ?? undefined;
  const after = request.nextUrl.searchParams.get("after") ?? undefined;
  const limit = request.nextUrl.searchParams.get("limit") ?? "20";

  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.GET("/v1/call-attempts", {
        params: {
          query: {
            ...(campaignId ? { campaignId } : {}),
            ...(after ? { after } : {}),
            limit,
          },
        },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", data: res.data });
    },
    () => {
      const items = campaignId
        ? DEMO_CALL_ATTEMPTS.filter((a) => a.campaignId === campaignId)
        : DEMO_CALL_ATTEMPTS;
      return jsonNoStore({ mode: "demo", attempts: items, next: null });
    },
  );
}
