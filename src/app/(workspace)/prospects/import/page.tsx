import type { Metadata } from "next";
import { ProspectsWorkspace } from "@/features/prospects/ProspectsWorkspace";

export const metadata: Metadata = {
  title: "Import Prospects",
};

export default function ImportProspectsPage() {
  return <ProspectsWorkspace initialModal="csv" />;
}
