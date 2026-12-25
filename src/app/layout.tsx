import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "STUDIOFLOW — Creative Release Workspace",
    template: "%s | STUDIOFLOW",
  },
  description:
    "From creative idea to published release. Manage releases, develop marketing ideas, and publish your creative work with STUDIOFLOW.",
  applicationName: "STUDIOFLOW",
  keywords: [
    "STUDIOFLOW",
    "creative workspace",
    "release management",
    "music marketing",
    "AI content creation",
    "release publishing",
  ],
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
