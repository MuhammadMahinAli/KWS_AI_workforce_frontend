import { AiEmployeeWorkspace } from "@/features/ai-employee/AiEmployeeWorkspace";

export default async function AiEmployeeChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AiEmployeeWorkspace initialSection="chat" initialThreadId={id} />;
}
