import { CallReportWorkspace } from "@/features/calls/CallReportWorkspace";

export default async function CallIntelligenceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CallReportWorkspace callId={id} />;
}
