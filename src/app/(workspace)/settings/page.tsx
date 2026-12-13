import type { Metadata } from "next";
import { SettingsWorkspace } from "@/features/settings/SettingsWorkspace";

export const metadata: Metadata = {
  title: "Settings & Integrations",
};

export default function SettingsPage() {
  return <SettingsWorkspace />;
}
