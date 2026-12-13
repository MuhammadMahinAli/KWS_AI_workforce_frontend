import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_PROSPECTS } from "@/mocks/demo-data";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return withKwsAuth(
    request,
    async (client) => {
      const [leadRes, profileRes, researchRes] = await Promise.all([
        client.GET("/v1/leads/{id}", { params: { path: { id } } }),
        client.GET("/v1/leads/{id}/profile", { params: { path: { id } } }),
        client.GET("/v1/leads/{id}/research", { params: { path: { id } } }),
      ]);
      if (leadRes.error || !leadRes.data) {
        const safe = extractSafeError(
          leadRes.error,
          leadRes.response.status || 404,
        );
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({
        mode: "connected",
        lead: leadRes.data,
        profile: profileRes.data ?? null,
        research: researchRes.data ?? null,
      });
    },
    () => {
      const found = DEMO_PROSPECTS.find((p) => p.id === id);
      if (!found) {
        return jsonNoStore(
          { error: { code: "NOT_FOUND", message: "Prospect not found." } },
          404,
        );
      }
      return jsonNoStore({ mode: "demo", prospect: found });
    },
  );
}
