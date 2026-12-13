import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import {
  assertSameOriginForMutation,
  createSessionToken,
  verifySessionToken,
} from "@/lib/auth/session";
import { getServerConfig } from "@/lib/config/env";

describe("Security, session, and env boundaries", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("signs and verifies HMAC founder session tokens and rejects tampering", () => {
    process.env.KWS_APP_MODE = "connected";
    process.env.KWS_BACKEND_OWNER_TOKEN = "test-owner-token";
    process.env.KWS_SESSION_SECRET = "0123456789abcdef0123456789abcdef";

    const token = createSessionToken("Mahin");
    const verified = verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.name).toBe("Mahin");
    expect(verified?.role).toBe("owner");

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it("fails closed in connected mode when owner token or session secret is missing", () => {
    process.env.KWS_APP_MODE = "connected";
    process.env.KWS_BACKEND_OWNER_TOKEN = "";
    process.env.KWS_SESSION_SECRET = "short";

    expect(() => getServerConfig()).toThrow(/KWS_BACKEND_OWNER_TOKEN/);

    process.env.KWS_BACKEND_OWNER_TOKEN = "token-present";
    expect(() => getServerConfig()).toThrow(/KWS_SESSION_SECRET/);
  });

  it("rejects cross-origin POST mutations via CSRF check", () => {
    const crossOriginReq = new NextRequest("http://localhost:3000/api/kws/leads", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "https://evil.example",
      },
    });
    expect(assertSameOriginForMutation(crossOriginReq)).toBe(false);

    const sameOriginReq = new NextRequest("http://localhost:3000/api/kws/leads", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
    });
    expect(assertSameOriginForMutation(sameOriginReq)).toBe(true);
  });

  it("never places server secrets in NEXT_PUBLIC_* env vars", () => {
    const envExample = fs.readFileSync(
      path.join(process.cwd(), ".env.example"),
      "utf8",
    );
    expect(envExample).not.toMatch(/NEXT_PUBLIC_.*TOKEN/i);
    expect(envExample).not.toMatch(/NEXT_PUBLIC_.*SECRET/i);
    expect(envExample).not.toMatch(/NEXT_PUBLIC_.*PASSCODE/i);
  });
});
