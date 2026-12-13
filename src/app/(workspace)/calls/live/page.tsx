import type { Metadata } from "next";
import { CallsWorkspace } from "@/features/calls/CallsWorkspace";

export const metadata: Metadata = {
  title: "Live Calls",
};

export default function LiveCallsPage() {
  return <CallsWorkspace initialTab="live" />;
}
