import type { Metadata } from "next";
import { CallsWorkspace } from "@/features/calls/CallsWorkspace";

export const metadata: Metadata = {
  title: "Calls & Campaigns",
};

export default function CallsPage() {
  return <CallsWorkspace initialTab="campaigns" />;
}
