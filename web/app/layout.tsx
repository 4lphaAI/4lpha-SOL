import type { ReactNode } from "react";
import "./fonts.css";
import "./design.css";
import "./globals.css";
import "./overlay.css";
import "./copilot/copilot.css";
import { WalletProvider } from "../lib/wallet/WalletProvider";
import { GlobalLauncher } from "../components/copilot/GlobalLauncher";

export const metadata = {
  title: {
    default: '4lpha | AI Trading Agent',
    template: '4lpha | AI Trading Agent | %s',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* The 2026-12-05 design system uses Inter for text and numbers. */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <WalletProvider>
          {children}
          <GlobalLauncher />
        </WalletProvider>
      </body>
    </html>
  );
}
