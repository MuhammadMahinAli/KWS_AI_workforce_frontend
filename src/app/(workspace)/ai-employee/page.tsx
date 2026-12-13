import type { Metadata } from "next";
import { AiEmployeeWorkspace } from "@/features/ai-employee/AiEmployeeWorkspace";

export const metadata: Metadata = {
  title: "Billie Chat — AI Employee",
};

export default function AiEmployeePage() {
  return <AiEmployeeWorkspace initialSection="chat" />;
}
