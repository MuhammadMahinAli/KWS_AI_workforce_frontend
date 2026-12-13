import type { Metadata } from "next";
import { CallsWorkspace } from "@/features/calls/CallsWorkspace";

export const metadata: Metadata = {
  title: "Call History",
};

export default function CallHistoryPage() {
  return <CallsWorkspace initialTab="history" />;
}
