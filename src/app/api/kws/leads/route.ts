import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_PROSPECTS } from "@/mocks/demo-data";

export async function GET(request: NextRequest) {
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.GET("/v1/leads");
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", leads: res.data });
    },
    () => jsonNoStore({ mode: "demo", leads: DEMO_PROSPECTS }),
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "Invalid JSON body." } },
      400,
    );
  }
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.POST("/v1/leads", {
        body: body as {
          businessName: string;
          phone: string;
          source: "research" | "enquiry";
          sourceRef: string;
          need?: string;
          decisionMaker?: boolean;
        },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", lead: res.data }, 201);
    },
    () => jsonNoStore({ mode: "demo", accepted: true }, 201),
  );
}
