import type { Metadata } from "next";
import { ProspectsWorkspace } from "@/features/prospects/ProspectsWorkspace";

export const metadata: Metadata = {
  title: "Prospects",
};

export default function ProspectsPage() {
  return <ProspectsWorkspace />;
}
