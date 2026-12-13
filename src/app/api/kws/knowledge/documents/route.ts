import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import {
  extractSafeError,
  resolveBillieAgentId,
} from "@/lib/api/backend-client";
import { DEMO_KNOWLEDGE_ENTRIES } from "@/mocks/demo-data";

export async function GET(request: NextRequest) {
  return withKwsAuth(
    request,
    async (client) => {
      const agents = await client.GET("/v1/agents");
      return jsonNoStore({
        mode: "connected",
        agents: agents.data ?? [],
        note: "In connected mode, knowledge documents are published directly or via Billie Chat review.",
      });
    },
    () => jsonNoStore({ mode: "demo", entries: DEMO_KNOWLEDGE_ENTRIES }),
  );
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    source?: string;
    text?: string;
    agentId?: string;
  } | null;
  if (!body?.source || !body?.text) {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "Source title and text are required." } },
      400,
    );
  }
  return withKwsAuth(
    request,
    async (client) => {
      const agentId = body.agentId || (await resolveBillieAgentId());
      const res = await client.POST("/v1/knowledge/documents", {
        body: {
          agentId,
          source: body.source as string,
          text: body.text as string,
        },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", document: res.data }, 201);
    },
    () => jsonNoStore({ mode: "demo", published: true }, 201),
  );
}
