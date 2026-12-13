import type { Metadata } from "next";
import { KnowledgeMemoryWorkspace } from "@/features/ai-employee/KnowledgeMemoryWorkspace";

export const metadata: Metadata = {
  title: "Knowledge & Memory",
};

export default function KnowledgePage() {
  return <KnowledgeMemoryWorkspace initialCategory="products" />;
}
