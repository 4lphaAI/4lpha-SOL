import type { Metadata } from "next";
import { ChatHeader } from "@/components/copilot/ChatHeader";
import { SigmaWorkspace } from "@/components/copilot/SigmaWorkspace";
import TickerScreen from "@/components/design/Ticker";

export const metadata: Metadata = { title: "Chat" };

// The full Sigma copilot. "Ask Copilot" links open it with a question typed: /chat?q=... "Ask Sigma" on the page of a
// strategy opens it on its card, with the wish typed: /chat?strategy=<id>&version=<n>&q=... /chat?chat=<id> goes on
// with a chat of this browser, after Demo Mode was left from it.
export default async function ChatPage({ searchParams }: { searchParams: Promise<{ q?: string | string[]; strategy?: string | string[]; version?: string | string[]; chat?: string | string[] }> }) {
  const { q, strategy, version, chat } = await searchParams;
  const saved = typeof strategy === "string" && /^s_[0-9a-f-]{36}$/.test(strategy) && typeof version === "string" && /^\d{1,7}$/.test(version) ? { id: strategy, version: Number(version) } : undefined;
  const initial = (Array.isArray(q) ? q[0] : q)?.slice(0, 500) ?? "";
  return (
    // wallpaper-page: the app's chosen wallpaper shows behind the chat (components/wallpaper/wallpaper.css).
    <div className="fl-page sw-page wallpaper-page">
      <ChatHeader />
      <SigmaWorkspace initialQuestion={initial} {...(saved ? { openStrategy: saved } : {})} {...(typeof chat === "string" && /^[A-Za-z0-9-]{8,64}$/.test(chat) ? { openChat: chat } : {})} />
      {/* The app's footer ticker, as on Marketplace and Trade. */}
      <div className="sol-ticker" style={{ flex: "none" }}>
        <TickerScreen />
      </div>
    </div>
  );
}
