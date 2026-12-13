import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_INTEGRATIONS } from "@/mocks/demo-data";

export async function GET(request: NextRequest) {
  return withKwsAuth(
    request,
    async (client) => {
      const usageRes = await client.GET("/v1/usage");
      if (usageRes.error) {
        const safe = extractSafeError(usageRes.error, usageRes.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({
        mode: "connected",
        usage: usageRes.data,
        integrations: [
          {
            id: "int-discovery",
            name: "Business Discovery",
            description: "Permitted directory & public business search adapter",
            status: "Not Connected",
            tone: "warning",
            detailText:
              "Using backend synthetic fixtures only. Live directory provider not configured.",
            supportsTest: false,
            supportsConfigure: false,
          },
          {
            id: "int-research",
            name: "Website Research",
            description: "Automated website & booking flow analyzer",
            status: "Backend Required",
            tone: "warning",
            detailText: "Live website scraping worker is pending backend integration.",
            supportsTest: false,
            supportsConfigure: false,
          },
          {
            id: "int-voice",
            name: "AI Voice Provider",
            description: "Provider-independent real-time voice synthesis",
            status: "Verified",
            tone: "success",
            detailText: "Connected via server-side KWS backend adapter (credentials server-only).",
            supportsTest: true,
            supportsConfigure: false,
          },
          {
            id: "int-sip",
            name: "Phone & SIP Provider",
            description: "Simulated SIP outbound adapter",
            status: "Backend Required",
            tone: "warning",
            detailText: "Running in MockSipProvider simulation mode; live carrier requires approval.",
            supportsTest: false,
            supportsConfigure: false,
          },
          {
            id: "int-calendar",
            name: "Calendar & Demo Scheduling",
            description: "Synthetic availability & appointment slots",
            status: "Connected",
            tone: "success",
            detailText: "Connected to KWS backend /v1/availability & /v1/appointments.",
            supportsTest: true,
            supportsConfigure: false,
          },
          {
            id: "int-knowledge",
            name: "Knowledge Storage & AI Model",
            description: "KWS Workforce Knowledge & Reasoning Engine",
            status: "Connected",
            tone: "success",
            detailText: "Connected to KWS backend knowledge index.",
            supportsTest: true,
            supportsConfigure: false,
          },
        ],
      });
    },
    () => jsonNoStore({ mode: "demo", integrations: DEMO_INTEGRATIONS }),
  );
}
