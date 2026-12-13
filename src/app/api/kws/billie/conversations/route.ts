import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import {
  extractSafeError,
  resolveBillieAgentId,
} from "@/lib/api/backend-client";
import { DEMO_BILLIE_THREADS } from "@/mocks/demo-data";

export async function GET(request: NextRequest) {
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.GET("/v1/billie/conversations");
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", conversations: res.data });
    },
    () => jsonNoStore({ mode: "demo", conversations: DEMO_BILLIE_THREADS }),
  );
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    agentId?: string;
  };
  return withKwsAuth(
    request,
    async (client) => {
      const agentId = body.agentId || (await resolveBillieAgentId());
      const res = await client.POST("/v1/billie/conversations", {
        body: {
          agentId,
          title: body.title?.trim() || "New conversation",
        },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", conversation: res.data }, 201);
    },
    () =>
      jsonNoStore(
        {
          mode: "demo",
          conversation: {
            id: `thread-${Date.now()}`,
            title: body.title?.trim() || "New conversation",
          },
        },
        201,
      ),
  );
}
