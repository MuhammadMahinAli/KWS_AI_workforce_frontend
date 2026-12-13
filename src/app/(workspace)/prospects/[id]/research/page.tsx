import { ProspectDetailWorkspace } from "@/features/prospects/ProspectDetailWorkspace";

export default async function ProspectResearchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProspectDetailWorkspace prospectId={id} initialTab="research" />;
}
