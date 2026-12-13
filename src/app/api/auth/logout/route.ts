import { NextRequest, NextResponse } from "next/server";
import {
  assertSameOriginForMutation,
  getClearedSessionCookieConfig,
} from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  if (!assertSameOriginForMutation(request)) {
    return NextResponse.json(
      { error: { code: "CSRF_FORBIDDEN", message: "Cross-origin mutation rejected." } },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const response = NextResponse.json(
    { authenticated: false },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.set(getClearedSessionCookieConfig());
  return response;
}
