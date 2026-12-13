import { NextRequest } from "next/server";
import { getAppMode, getServerConfig } from "@/lib/config/env";
import { getActiveSession } from "@/lib/auth/session";
import { jsonNoStore } from "@/lib/api/bff-proxy";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (getAppMode() === "demo") {
    return jsonNoStore({
      mode: "demo",
      note: "Demo mode updates campaign state via client demo store.",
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
      `${cfg.backendUrl}/v1/campaigns/${encodeURIComponent(id)}/events`,
      {
        headers: {
          Authorization: `Bearer ${cfg.ownerToken}`,
        },
        signal: request.signal,
      },
    );

    if (!upstream.ok) {
      return jsonNoStore(
        { error: { code: "BACKEND_ERROR", message: `Backend returned ${upstream.status}` } },
        upstream.status,
      );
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
      { error: { code: "BACKEND_UNAVAILABLE", message: "Could not reach campaign events stream." } },
      503,
    );
  }
}
