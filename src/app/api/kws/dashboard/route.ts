import { NextResponse } from "next/server";
import { getAppMode } from "@/lib/config/env";
import { getActiveSession } from "@/lib/auth/session";
import { createServerKwsClient, extractSafeError } from "@/lib/api/backend-client";
import { DEMO_DASHBOARD } from "@/mocks/demo-data";

export async function GET() {
  const mode = getAppMode();
  if (mode === "demo") {
    return NextResponse.json(DEMO_DASHBOARD, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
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
    const res = await client.GET("/v1/billie/dashboard");
    if (res.error || !res.data) {
      const safe = extractSafeError(res.error, res.response.status || 502);
      return NextResponse.json(
        { error: safe },
        { status: safe.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      { mode: "connected", data: res.data },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    const safe = extractSafeError(err, 503);
    return NextResponse.json(
      { error: safe },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
