import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";

export async function GET(request: NextRequest) {
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.GET("/v1/billie/campaign-drafts");
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", drafts: res.data });
    },
    () => jsonNoStore({ mode: "demo", drafts: [] }),
  );
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    action?: "create" | "review" | "approve" | "launch";
    draftId?: string;
    strategyId?: string;
    reviewId?: string;
    revision?: number;
    settings?: Record<string, unknown>;
  } | null;

  if (!body) {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "Invalid draft payload." } },
      400,
    );
  }

  return withKwsAuth(
    request,
    async (client) => {
      if (body.action === "review" && body.draftId) {
        const res = await client.POST("/v1/billie/campaign-drafts/{id}/review", {
          params: { path: { id: body.draftId } },
          body: { revision: body.revision ?? 1 },
        });
        if (res.error || !res.data) {
          const safe = extractSafeError(res.error, res.response.status || 502);
          return jsonNoStore({ error: safe }, safe.status);
        }
        return jsonNoStore({ mode: "connected", draft: res.data });
      }
      if (body.action === "approve" && body.draftId && body.reviewId) {
        const res = await client.POST("/v1/billie/campaign-drafts/{id}/approve", {
          params: { path: { id: body.draftId } },
          body: { reviewId: body.reviewId },
        });
        if (res.error || !res.data) {
          const safe = extractSafeError(res.error, res.response.status || 502);
          return jsonNoStore({ error: safe }, safe.status);
        }
        return jsonNoStore({ mode: "connected", draft: res.data });
      }
      if (body.action === "launch" && body.draftId && body.reviewId) {
        const res = await client.POST("/v1/billie/campaign-drafts/{id}/launch", {
          params: { path: { id: body.draftId } },
          body: { reviewId: body.reviewId },
        });
        if (res.error || !res.data) {
          const safe = extractSafeError(res.error, res.response.status || 502);
          return jsonNoStore({ error: safe }, safe.status);
        }
        return jsonNoStore({ mode: "connected", draft: res.data });
      }
      const res = await client.POST("/v1/billie/campaign-drafts", {
        body: {
          strategyId: body.strategyId as string,
          settings: body.settings as never,
        },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", draft: res.data }, 201);
    },
    () => jsonNoStore({ mode: "demo", ok: true }, 201),
  );
}
