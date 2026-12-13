import { NextResponse } from "next/server";
import { getAppMode } from "@/lib/config/env";
import { getActiveSession } from "@/lib/auth/session";

export async function GET() {
  const mode = getAppMode();
  const session = await getActiveSession();

  if (!session) {
    return NextResponse.json(
      { authenticated: false, mode },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      mode,
      user: { name: session.name, role: session.role },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
