import type { Metadata } from "next";
import { SettingsWorkspace } from "@/features/settings/SettingsWorkspace";

export const metadata: Metadata = {
  title: "Integrations",
};

export default function IntegrationsPage() {
  return <SettingsWorkspace />;
}
