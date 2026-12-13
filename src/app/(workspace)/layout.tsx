import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/auth/session";

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  if (!(await getActiveSession())) redirect("/login");
  return children;
}
