import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_BILLIE_THREADS } from "@/mocks/demo-data";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    query?: string;
    archived?: boolean;
  };
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.POST("/v1/billie/conversations/search", {
        body,
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", conversations: res.data });
    },
    () => {
      const q = (body.query || "").toLowerCase();
      const archived = Boolean(body.archived);
      const filtered = DEMO_BILLIE_THREADS.filter(
        (t) =>
          t.archived === archived &&
          (!q || t.title.toLowerCase().includes(q)),
      );
      return jsonNoStore({ mode: "demo", conversations: filtered });
    },
  );
}
