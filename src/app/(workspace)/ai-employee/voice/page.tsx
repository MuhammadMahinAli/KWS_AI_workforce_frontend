import type { Metadata } from "next";
import { AiEmployeeWorkspace } from "@/features/ai-employee/AiEmployeeWorkspace";

export const metadata: Metadata = {
  title: "Voice & Behaviour",
};

export default function VoicePage() {
  return <AiEmployeeWorkspace initialSection="voice" />;
}
