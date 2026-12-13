import { LiveCampaignWorkspace } from "@/features/calls/LiveCampaignWorkspace";

export default async function CampaignFollowUpsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LiveCampaignWorkspace campaignId={id} initialTab="followups" />;
}
