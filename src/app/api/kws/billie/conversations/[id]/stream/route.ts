import { NextRequest } from "next/server";
import { getAppMode, getServerConfig } from "@/lib/config/env";
import { assertSameOriginForMutation, getActiveSession } from "@/lib/auth/session";
import { jsonNoStore } from "@/lib/api/bff-proxy";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!assertSameOriginForMutation(request)) {
    return jsonNoStore(
      { error: { code: "CSRF_FORBIDDEN", message: "Cross-origin mutation rejected." } },
      403,
    );
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "Invalid message payload." } },
      400,
    );
  }

  if (getAppMode() === "demo") {
    return jsonNoStore({
      mode: "demo",
      note: "In demo mode, chat state is managed in the client demo store.",
    });
  }

  const session = await getActiveSession();
  if (!session) {
    return jsonNoStore(
      { error: { code: "UNAUTHORIZED", message: "Founder session required." } },
      401,
    );
  }

  try {
    const cfg = getServerConfig();
    const upstream = await fetch(
      `${cfg.backendUrl}/v1/billie/conversations/${encodeURIComponent(id)}/stream`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cfg.ownerToken}`,
        },
        body: JSON.stringify(body),
        signal: request.signal,
      },
    );

    if (!upstream.ok) {
      const errBody = await upstream.json().catch(() => ({
        error: { code: "BACKEND_ERROR", message: `Backend returned ${upstream.status}` },
      }));
      return jsonNoStore(errBody, upstream.status);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "text/event-stream",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
      },
    });
  } catch {
    return jsonNoStore(
      { error: { code: "BACKEND_UNAVAILABLE", message: "Could not reach Billie stream endpoint." } },
      503,
    );
  }
}
