import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { getAppMode } from "@/lib/config/env";
import { assertSameOriginForMutation, getActiveSession } from "@/lib/auth/session";
import { createServerKwsClient, extractSafeError } from "@/lib/api/backend-client";

export type KwsClient = ReturnType<typeof createServerKwsClient>;

export async function withKwsAuth(
  request: NextRequest,
  handler: (client: KwsClient) => Promise<NextResponse>,
  demoFallback: () => NextResponse,
): Promise<NextResponse> {
  if (!assertSameOriginForMutation(request)) {
    return NextResponse.json(
      { error: { code: "CSRF_FORBIDDEN", message: "Cross-origin mutation rejected." } },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (getAppMode() === "demo") {
    return demoFallback();
  }

  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Founder session required." } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const client = createServerKwsClient();
    return await handler(client);
  } catch (err) {
    const safe = extractSafeError(err, 503);
    return NextResponse.json(
      { error: safe },
      { status: safe.status, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export function jsonNoStore(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
