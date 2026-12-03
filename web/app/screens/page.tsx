export const metadata = { title: "4lpha SOL: UI screens" };
export default function Page() {
  return (
    <>
      <style>{"body{margin:0;background:#15191d} a{color:#86dc57}"}</style>
      <main
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "40px 24px 72px",
          fontFamily: "var(--font-sans)",
          color: "var(--ink-1)",
        }}
      >
        <img
          src={"/assets/logo-wordmark-transparent.png"}
          alt={"4lpha"}
          style={{ height: "28px", width: "auto", display: "block" }}
        />
        <h1
          style={{
            margin: "24px 0 8px",
            font: "600 28px/1.15 var(--font-sans)",
            letterSpacing: "-0.02em",
          }}
        >
          {"4lpha SOL: UI screens"}
        </h1>
        <p
          style={{
            margin: "0",
            maxWidth: "72ch",
            fontSize: "14px",
            lineHeight: "1.5",
            color: "var(--ink-2)",
          }}
        >
          {
            "Static, clickable export of the design canvas (2026-12-03). Nav links, Hire Now, Details and the main state changes are wired. All numbers are mock or example data; see README.md."
          }
        </p>
        <h2
          style={{
            margin: "40px 0 14px",
            font: "600 18px/1.3 var(--font-sans)",
            letterSpacing: "-0.02em",
          }}
        >
          {"Discover"}
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
            gap: "12px",
          }}
        >
          <a
            href={"/"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Marketplace"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"All agent cards, filter chips, shared price footer"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"marketplace.html"}
            </span>
          </a>
          <a
            href={"/marketplace/futures-dca"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Marketplace, Futures DCA filter"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Chip state"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"marketplace-futures-dca.html"}
            </span>
          </a>
          <a
            href={"/strategies/neutral-carry"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Neutral Carry (Arbitrage) detail"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {
                "Explainer, labelled backtest history, safety levels, permissions"
              }
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"strategy-neutral-carry.html"}
            </span>
          </a>
          <a
            href={"/trade/sol"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Trade, AI Copilot"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Market strip, candles, order book, Copilot Fast mode result"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"trade.html"}
            </span>
          </a>
          <a
            href={"/trade/sol/manual"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Trade, Manual"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Order form filled from the Copilot setup"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"trade-manual.html"}
            </span>
          </a>
          <a
            href={"/trade/sol/running"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Trade, agent running"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Manual trading blocked while an agent runs"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"trade-agent-running.html"}
            </span>
          </a>
          <a
            href={"/chat"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Chat tab"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Reserved, built separately"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"chat.html"}
            </span>
          </a>
        </div>
        <h2
          style={{
            margin: "40px 0 14px",
            font: "600 18px/1.3 var(--font-sans)",
            letterSpacing: "-0.02em",
          }}
        >
          {"Deploy"}
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
            gap: "12px",
          }}
        >
          <a
            href={"/hire/fund"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Hire 1: Fund"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Wallet, market, amount, safety level"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"hire-1-fund.html"}
            </span>
          </a>
          <a
            href={"/hire/permissions"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Hire 2: Permissions"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Permission sentences, what the signature does"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"hire-2-permissions.html"}
            </span>
          </a>
          <a
            href={"/hire/confirm"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Hire 3: Check and sign"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Transaction check before the wallet prompt"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"hire-3-confirm.html"}
            </span>
          </a>
          <a
            href={"/hire/mismatch"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Hire 3: Mismatch"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Check failed, nothing signed"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"hire-3-mismatch.html"}
            </span>
          </a>
          <a
            href={"/hire/success"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Hire: success"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Agent running"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"hire-success.html"}
            </span>
          </a>
          <a
            href={"/deploy/grid"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Configure Grid"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Range, levels, leverage, stops, outcome distribution"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"grid-configure.html"}
            </span>
          </a>
        </div>
        <h2
          style={{
            margin: "40px 0 14px",
            font: "600 18px/1.3 var(--font-sans)",
            letterSpacing: "-0.02em",
          }}
        >
          {"Run"}
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
            gap: "12px",
          }}
        >
          <a
            href={"/agent"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Dashboard"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Tiles, positions, activity, controls"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"dashboard.html"}
            </span>
          </a>
          <a
            href={"/agent/paused"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Dashboard, paused"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Paused banner"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"dashboard-paused.html"}
            </span>
          </a>
          <a
            href={"/agent/stop"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Stop: closing"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Progress while closing to USDC"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"stop-withdraw.html"}
            </span>
          </a>
          <a
            href={"/agent/withdraw"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Withdraw"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Amount and revoke option"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"withdraw-ready.html"}
            </span>
          </a>
          <a
            href={"/agent/withdraw/done"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Withdrawn"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Success"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"withdraw-done.html"}
            </span>
          </a>
          <a
            href={"/copilot"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Copilot panel"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Labelled history and a question card"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"copilot-panel.html"}
            </span>
          </a>
          <a
            href={"/copilot/draft"}
            className={"sol-mcard"}
            style={{
              gap: "6px",
              textDecoration: "none",
              color: "var(--ink-1)",
            }}
          >
            <span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
              {"Copilot draft"}
            </span>
            <span
              style={{
                fontSize: "12px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {"Validated draft hand-off"}
            </span>
            <span
              style={{
                font: "400 11px/1 var(--font-mono)",
                color: "var(--ink-3)",
              }}
            >
              {"copilot-draft.html"}
            </span>
          </a>
        </div>
      </main>
    </>
  );
}
