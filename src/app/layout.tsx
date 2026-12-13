import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/providers/AppProviders";
import { getAppMode } from "@/lib/config/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "KWS Flow — AI Sales Workspace",
    template: "%s — KWS Flow",
  },
  description:
    "KWS Flow AI Sales Workspace powered by Billie, AI Business Solution Consultant for KWS Technology.",
  applicationName: "KWS Flow",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/kws-icon.svg",
    apple: "/icons/kws-icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1767E5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const mode = getAppMode();
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface font-body antialiased">
        <AppProviders initialMode={mode}>{children}</AppProviders>
      </body>
    </html>
  );
}
