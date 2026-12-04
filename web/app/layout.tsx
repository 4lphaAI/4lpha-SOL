import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
// Design system and local fonts from the Claude Design export (shared by every screen).
import "./fonts.css";
import "./design.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "4lpha SOL",
  description: "Perp agents on Phoenix. Your Solflare wallet stays the owner.",
  icons: { icon: "/logo-mark-180.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
