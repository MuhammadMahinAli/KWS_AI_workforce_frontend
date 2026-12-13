import { ProspectDetailWorkspace } from "@/features/prospects/ProspectDetailWorkspace";

export default async function ProspectStrategyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProspectDetailWorkspace prospectId={id} initialTab="prep" />;
}
