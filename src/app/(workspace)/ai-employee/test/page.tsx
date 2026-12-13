import type { Metadata } from "next";
import { AiEmployeeWorkspace } from "@/features/ai-employee/AiEmployeeWorkspace";

export const metadata: Metadata = {
  title: "Test Billie Voice",
};

export default function VoiceTestPage() {
  return <AiEmployeeWorkspace initialSection="voice" openVoiceModal />;
}
