import { ProspectDetailWorkspace } from "@/features/prospects/ProspectDetailWorkspace";

export default async function ProspectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProspectDetailWorkspace prospectId={id} initialTab="research" />;
}
