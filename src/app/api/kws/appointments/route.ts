import { NextRequest } from "next/server";
import { withKwsAuth, jsonNoStore } from "@/lib/api/bff-proxy";
import { extractSafeError } from "@/lib/api/backend-client";
import { DEMO_DASHBOARD } from "@/mocks/demo-data";

export async function GET(request: NextRequest) {
  return withKwsAuth(
    request,
    async (client) => {
      const [availRes, apptRes] = await Promise.all([
        client.GET("/v1/availability"),
        client.GET("/v1/appointments"),
      ]);
      if (availRes.error || apptRes.error) {
        const safe = extractSafeError(availRes.error ?? apptRes.error, 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({
        mode: "connected",
        slots: availRes.data ?? [],
        appointments: apptRes.data ?? [],
      });
    },
    () =>
      jsonNoStore({
        mode: "demo",
        slots: [
          { id: "slot-thu-1430", startsAt: "2026-12-17T14:30:00+08:00" },
          { id: "slot-fri-1100", startsAt: "2026-12-18T11:00:00+08:00" },
        ],
        appointments: DEMO_DASHBOARD.upcomingDemos,
      }),
  );
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    slotId?: string;
    leadId?: string;
    key?: string;
  } | null;
  if (!body?.slotId || !body?.leadId || !body?.key) {
    return jsonNoStore(
      { error: { code: "BAD_REQUEST", message: "slotId, leadId, and key are required." } },
      400,
    );
  }
  return withKwsAuth(
    request,
    async (client) => {
      const res = await client.POST("/v1/appointments", {
        body: {
          slotId: body.slotId as string,
          leadId: body.leadId as string,
          key: body.key as string,
        },
      });
      if (res.error || !res.data) {
        const safe = extractSafeError(res.error, res.response.status || 502);
        return jsonNoStore({ error: safe }, safe.status);
      }
      return jsonNoStore({ mode: "connected", appointment: res.data }, 201);
    },
    () =>
      jsonNoStore(
        {
          mode: "demo",
          appointment: {
            id: `demo-appt-${Date.now()}`,
            slotId: body.slotId,
            leadId: body.leadId,
            status: "confirmed_demo",
          },
        },
        201,
      ),
  );
}
