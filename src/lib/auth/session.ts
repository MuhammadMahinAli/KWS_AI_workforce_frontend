import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { getAppMode, getServerConfig } from "@/lib/config/env";

const SESSION_COOKIE_NAME = "kws_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface SessionPayload {
  sub: string;
  name: string;
  role: "owner";
  iat: number;
  exp: number;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

function signPayload(payloadB64: string, secret: string): string {
  const mac = crypto.createHmac("sha256", secret).update(payloadB64).digest();
  return base64UrlEncode(mac);
}

export function createSessionToken(name = "Mahin"): string {
  const cfg = getServerConfig();
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: "founder-owner",
    name,
    role: "owner",
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const sig = signPayload(payloadB64, cfg.sessionSecret);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  let secret = "";
  try {
    secret = getServerConfig().sessionSecret;
  } catch {
    return null;
  }

  const expectedSig = signPayload(payloadB64, secret);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(payloadB64).toString("utf8")) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!parsed.exp || parsed.exp <= now || parsed.role !== "owner") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getActiveSession(): Promise<SessionPayload | null> {
  if (getAppMode() === "demo") {
    const now = Math.floor(Date.now() / 1000);
    return {
      sub: "demo-founder",
      name: "Mahin",
      role: "owner",
      iat: now,
      exp: now + SESSION_TTL_SECONDS,
    };
  }
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

export function assertSameOriginForMutation(request: NextRequest): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  if (!origin) {
    // Allow non-browser test clients only if no cross-site origin header is present
    const fetchSite = request.headers.get("sec-fetch-site");
    return !fetchSite || fetchSite === "same-origin" || fetchSite === "none";
  }
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function getSessionCookieConfig(token: string) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isProd,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function getClearedSessionCookieConfig() {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}
