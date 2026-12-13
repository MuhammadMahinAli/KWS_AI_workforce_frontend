import type { Metadata } from "next";
import { KnowledgeMemoryWorkspace } from "@/features/ai-employee/KnowledgeMemoryWorkspace";

export const metadata: Metadata = {
  title: "Founder & Prospect Memory",
};

export default function MemoryPage() {
  return <KnowledgeMemoryWorkspace initialCategory="founder" />;
}
