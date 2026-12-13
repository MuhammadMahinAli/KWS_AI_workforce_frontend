import type { Metadata } from "next";
import { ProspectsWorkspace } from "@/features/prospects/ProspectsWorkspace";

export const metadata: Metadata = {
  title: "Add Prospect",
};

export default function NewProspectPage() {
  return <ProspectsWorkspace initialModal="add" />;
}
