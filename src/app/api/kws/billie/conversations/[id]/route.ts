import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_BILLIE_THREADS } from "@/mocks/demo-data";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.GET("/v1/billie/conversations/{id}", {
        params: { path: { id } },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 404);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", data: res.data });
    },
    () => {
      const thread = DEMO_BILLIE_THREADS.find((t) => t.id === id);
      if (!thread) {
        return jsonNoStore(
          { error: { code: "NOT_FOUND", message: "Conversation not found." } },
          404,
        );
      }
      return jsonNoStore({ mode: "demo", data: thread });
    },
  );
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    title?: string;
    archived?: boolean;
  } | null;
  if (!body || (!body.title && typeof body.archived !== "boolean")) {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "Provide title or archived." } },
      400,
    );
  }
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.PATCH("/v1/billie/conversations/{id}", {
        params: { path: { id } },
        body,
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", conversation: res.data });
    },
    () => jsonNoStore({ mode: "demo", updated: true }),
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.DELETE("/v1/billie/conversations/{id}", {
        params: { path: { id } },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", deleted: true });
    },
    () => jsonNoStore({ mode: "demo", deleted: true }),
  );
}
