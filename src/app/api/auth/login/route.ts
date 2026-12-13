import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getAppMode, getServerConfig } from "@/lib/config/env";
import {
  assertSameOriginForMutation,
  createSessionToken,
  getSessionCookieConfig,
} from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/schemas";

function timingSafeMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function POST(request: NextRequest) {
  if (!assertSameOriginForMutation(request)) {
    return NextResponse.json(
      { error: { code: "CSRF_FORBIDDEN", message: "Cross-origin mutation rejected." } },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const mode = getAppMode();
  if (mode === "demo") {
    return NextResponse.json(
      {
        authenticated: true,
        mode: "demo",
        user: { name: "Mahin", role: "owner" },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Invalid JSON payload." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Invalid credentials.",
        },
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  let cfg;
  try {
    cfg = getServerConfig();
  } catch (err) {
    return NextResponse.json(
      {
        error: {
          code: "CONFIG_ERROR",
          message: err instanceof Error ? err.message : "Server configuration error.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!cfg.founderPasscode) {
    return NextResponse.json(
      {
        error: {
          code: "LOGIN_UNAVAILABLE",
          message:
            "KWS_FOUNDER_PASSCODE is not configured on the server for isolated connected-mode sign-in.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!timingSafeMatch(parsed.data.passcode, cfg.founderPasscode)) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Invalid founder passcode." } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const token = createSessionToken(parsed.data.name || "Mahin");
  const response = NextResponse.json(
    {
      authenticated: true,
      mode: "connected",
      user: { name: parsed.data.name || "Mahin", role: "owner" },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.set(getSessionCookieConfig(token));
  return response;
}
