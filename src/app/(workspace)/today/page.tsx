import type { Metadata } from "next";
import { TodayWorkspace } from "@/features/today/TodayWorkspace";

export const metadata: Metadata = {
  title: "Today",
};

export default function TodayPage() {
  return <TodayWorkspace />;
}
