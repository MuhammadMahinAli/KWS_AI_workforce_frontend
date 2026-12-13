import "server-only";
import type { AppMode } from "@/types/kws";

export interface ServerConfig {
  appMode: AppMode;
  backendUrl: string;
  ownerToken: string;
  billieAgentId: string;
  sessionSecret: string;
  founderPasscode: string;
  isProduction: boolean;
}

export function getAppMode(): AppMode {
  const raw = process.env.KWS_APP_MODE?.trim().toLowerCase();
  return raw === "connected" ? "connected" : "demo";
}

export function getServerConfig(): ServerConfig {
  const appMode = getAppMode();
  const isProduction = process.env.NODE_ENV === "production";
  const backendUrl = (process.env.KWS_BACKEND_URL || "http://localhost:4000").replace(/\/+$/, "");
  const ownerToken = process.env.KWS_BACKEND_OWNER_TOKEN?.trim() || "";
  const billieAgentId = process.env.KWS_BILLIE_AGENT_ID?.trim() || "";
  const sessionSecret = process.env.KWS_SESSION_SECRET?.trim() || "";
  const founderPasscode = process.env.KWS_FOUNDER_PASSCODE?.trim() || "";

  if (appMode === "connected") {
    if (!ownerToken) {
      throw new Error(
        "KWS_BACKEND_OWNER_TOKEN is required when KWS_APP_MODE=connected.",
      );
    }
    if (!sessionSecret || sessionSecret.length < 32) {
      throw new Error(
        "KWS_SESSION_SECRET (minimum 32 characters) is required when KWS_APP_MODE=connected.",
      );
    }
    if (isProduction && !founderPasscode) {
      throw new Error(
        "KWS_FOUNDER_PASSCODE is required in production connected mode.",
      );
    }
  }

  return {
    appMode,
    backendUrl,
    ownerToken,
    billieAgentId,
    sessionSecret: sessionSecret || "dev-only-demo-session-secret-not-for-prod-use",
    founderPasscode,
    isProduction,
  };
}
