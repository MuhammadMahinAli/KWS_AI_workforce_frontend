import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import {
  extractSafeError,
  resolveBillieAgentId,
} from "@/lib/api/backend-client";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    scenario?: "services" | "pricing" | "demo";
    key?: string;
  } | null;

  const scenario = body?.scenario ?? "services";
  const key = body?.key ?? crypto.randomUUID();

  return withKwsAuth(
    request,
    async (client) => {
      const agentId = await resolveBillieAgentId();
      const res = await client.POST("/v1/voice/simulations/inbound", {
        body: { agentId, key, scenario },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", simulation: res.data });
    },
    () =>
      jsonNoStore({
        mode: "demo",
        simulation: {
          simulation: { callId: `sim-${Date.now()}`, direction: "inbound", scenario },
          summary: `Simulated ${scenario} rehearsal completed safely in browser sandbox.`,
          messages: [
            {
              role: "assistant",
              text: "Hi, I'm Billie, an AI consultant from KWS Technology. How can I help your clinic today?",
            },
            {
              role: "user",
              text:
                scenario === "pricing"
                  ? "We already have two receptionists—how much does this cost?"
                  : scenario === "demo"
                    ? "Can we book a 20-minute demo this Thursday?"
                    : "What does KWS AI Receptionist actually handle?",
            },
            {
              role: "assistant",
              text: "KWS AI Receptionist assists your existing front-desk team with 24/7 English & Bahasa Melayu inquiry handling and appointment booking.",
            },
          ],
        },
      }),
  );
}
