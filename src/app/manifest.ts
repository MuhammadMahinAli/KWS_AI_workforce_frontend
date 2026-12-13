import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KWS Flow — AI Sales Workspace",
    short_name: "KWS Flow",
    description:
      "AI Sales Workspace powered by Billie, AI Business Solution Consultant for KWS Technology.",
    start_url: "/today",
    display: "standalone",
    background_color: "#EDF4FF",
    theme_color: "#1767E5",
    icons: [
      {
        src: "/icons/kws-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
