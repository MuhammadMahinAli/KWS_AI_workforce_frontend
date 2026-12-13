import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import {
  extractSafeError,
  resolveBillieAgentId,
} from "@/lib/api/backend-client";
import { getServerConfig } from "@/lib/config/env";

export async function POST(request: NextRequest) {
  return withKwsAuth(
    request,
    async (client) => {
      const agentId = await resolveBillieAgentId();
      const conv = await client.POST("/v1/conversations", {
        body: { agentId, channel: "voice" },
      });
      if (conv.error || !conv.data) {
        const safe = extractSafeError(conv.error, conv.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      const grant = await client.POST("/v1/voice/sessions", {
        body: { conversationId: conv.data.id },
      });
      if (grant.error || !grant.data) {
        const safe = extractSafeError(grant.error, grant.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      const cfg = getServerConfig();
      const wsUrl = new URL("/v1/voice/stream", cfg.backendUrl);
      wsUrl.protocol = wsUrl.protocol === "https:" ? "wss:" : "ws:";
      return jsonNoStore({
        mode: "connected",
        conversationId: conv.data.id,
        ticket: grant.data.ticket,
        expiresAt: grant.data.expiresAt,
        wsUrl: wsUrl.toString(),
      });
    },
    () =>
      jsonNoStore({
        mode: "demo",
        simulationOnly: true,
        note: "Sandbox browser voice simulation active in Demonstration Mode.",
      }),
  );
}
