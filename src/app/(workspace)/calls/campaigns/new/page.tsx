import type { Metadata } from "next";
import { CampaignWizardWorkspace } from "@/features/calls/CampaignWizardWorkspace";

export const metadata: Metadata = {
  title: "New Intelligent Campaign",
};

export default function NewCampaignPage() {
  return <CampaignWizardWorkspace />;
}
