import type { Metadata } from "next";
import { AiEmployeeWorkspace } from "@/features/ai-employee/AiEmployeeWorkspace";

export const metadata: Metadata = {
  title: "Billie Performance",
};

export default function PerformancePage() {
  return <AiEmployeeWorkspace initialSection="performance" />;
}
