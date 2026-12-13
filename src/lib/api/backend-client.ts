import "server-only";
import { createKwsClient } from "@/lib/sdk/generated";
import { getServerConfig } from "@/lib/config/env";

export function createServerKwsClient() {
  const cfg = getServerConfig();
  return createKwsClient({
    baseUrl: cfg.backendUrl,
    headers: {
      Authorization: `Bearer ${cfg.ownerToken}`,
    },
  });
}

export async function resolveBillieAgentId(): Promise<string> {
  const cfg = getServerConfig();
  if (cfg.billieAgentId) {
    return cfg.billieAgentId;
  }
  const client = createServerKwsClient();
  const agents = await client.GET("/v1/agents");
  const list = agents.data ?? [];
  const published = list.find((a) => a.version > 0);
  if (published) return published.id;
  if (list[0]) return list[0].id;
  throw new Error(
    "No published Billie agent found on the backend. Create and publish an agent or set KWS_BILLIE_AGENT_ID.",
  );
}

export function extractSafeError(error: unknown, status = 500): {
  code: string;
  message: string;
  status: number;
} {
  if (error && typeof error === "object") {
    const rec = error as Record<string, unknown>;
    if (rec.error && typeof rec.error === "object") {
      const inner = rec.error as Record<string, unknown>;
      return {
        code: typeof inner.code === "string" ? inner.code : "BACKEND_ERROR",
        message:
          typeof inner.message === "string"
            ? inner.message
            : "Backend request failed.",
        status,
      };
    }
    if (typeof rec.message === "string") {
      return {
        code: typeof rec.code === "string" ? rec.code : "BACKEND_ERROR",
        message: rec.message,
        status,
      };
    }
  }
  return {
    code: "BACKEND_ERROR",
    message: "Unable to complete request against KWS backend.",
    status,
  };
}
