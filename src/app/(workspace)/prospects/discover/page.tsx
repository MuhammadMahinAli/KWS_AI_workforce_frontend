import type { Metadata } from "next";
import { ProspectsWorkspace } from "@/features/prospects/ProspectsWorkspace";

export const metadata: Metadata = {
  title: "Discover Businesses",
};

export default function DiscoverProspectsPage() {
  return <ProspectsWorkspace initialModal="discover" />;
}
