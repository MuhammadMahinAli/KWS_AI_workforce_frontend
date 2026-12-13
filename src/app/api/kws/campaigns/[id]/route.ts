import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_CAMPAIGNS } from "@/mocks/demo-data";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return withKwsAuth(
    request,
    async (client) => {
      const [campRes, jobsRes] = await Promise.all([
        client.GET("/v1/campaigns/{id}", { params: { path: { id } } }),
        client.GET("/v1/campaigns/{id}/jobs", { params: { path: { id } } }),
      ]);
      if (campRes.error || !campRes.data) {
        const safe = extractSafeError(campRes.error, campRes.response.status || 404);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({
        mode: "connected",
        campaign: campRes.data,
        jobs: jobsRes.data ?? [],
      });
    },
    () => {
      const camp = DEMO_CAMPAIGNS.find((c) => c.id === id);
      if (!camp) {
        return jsonNoStore(
          { error: { code: "NOT_FOUND", message: "Campaign not found." } },
          404,
        );
      }
      return jsonNoStore({ mode: "demo", campaign: camp });
    },
  );
}
