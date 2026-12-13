import type { Metadata } from "next";
import { CallsWorkspace } from "@/features/calls/CallsWorkspace";

export const metadata: Metadata = {
  title: "Campaigns",
};

export default function CampaignsListPage() {
  return <CallsWorkspace initialTab="campaigns" />;
}
