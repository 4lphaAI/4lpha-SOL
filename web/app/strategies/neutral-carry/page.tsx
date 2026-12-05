import { PriceTicker } from "../../../components/PriceTicker";
import { AskSigmaButton } from "../../../components/copilot/AskSigmaButton";
export const metadata = {
  title: "4lpha SOL: Neutral Carry (Arbitrage) detail",
};
export default function Page() {
  return (
    <>
      <style>
        {
          "body{margin:0;background:#15191d;} a{color:#86dc57} a:hover{color:#9ce676}"
        }
      </style>
      <div
        style={{
          minHeight: "100vh",
          background: "var(--void)",
          color: "var(--ink-1)",
          fontFamily: "var(--font-sans)",
        }}
      >
        <header className={"fl-header"}>
          <a
            aria-label={"4lpha home"}
            href={"/"}
            style={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
            }}
          >
            <img
              alt={"4lpha"}
              src={"/assets/logo-wordmark-transparent.png"}
              style={{ height: "24px", width: "auto", display: "block" }}
            />
          </a>
          <nav
            className={"sol-hide-sm"}
            style={{ display: "flex", alignItems: "center", gap: "2px" }}
          >
            <a
              className={"fl-navlink"}
              href={"/chat"}
              style={{
                display: "flex",
                alignItems: "center",
                height: "28px",
                padding: "0px 10px",
                borderRadius: "6px",
                font: "500 13px/1 var(--font-sans)",
                color: "var(--text-muted)",
                textDecoration: "none",
              }}
            >
              {"Chat"}
            </a>
            <a
              className={"fl-navlink fl-navlink--active"}
              href={"/"}
              style={{
                display: "flex",
                alignItems: "center",
                height: "28px",
                padding: "0px 10px",
                borderRadius: "6px",
                font: "500 13px/1 var(--font-sans)",
                color: "var(--brand)",
                textDecoration: "none",
              }}
            >
              {"Marketplace"}
            </a>
            <a
              className={"fl-navlink"}
              href={"/trade/sol"}
              style={{
                display: "flex",
                alignItems: "center",
                height: "28px",
                padding: "0px 10px",
                borderRadius: "6px",
                font: "500 13px/1 var(--font-sans)",
                color: "var(--text-muted)",
                textDecoration: "none",
              }}
            >
              {"Trade"}
            </a>
            <a
              className={"fl-navlink"}
              href={"/agent"}
              style={{
                display: "flex",
                alignItems: "center",
                height: "28px",
                padding: "0px 10px",
                borderRadius: "6px",
                font: "500 13px/1 var(--font-sans)",
                color: "var(--text-muted)",
                textDecoration: "none",
              }}
            >
              {"My agent"}
            </a>
            <a
              className={"fl-navlink"}
              href={"https://docs.phoenix.trade"}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                height: "28px",
                padding: "0px 10px",
                borderRadius: "6px",
                font: "500 13px/1 var(--font-sans)",
                color: "var(--text-muted)",
                textDecoration: "none",
              }}
            >
              {"Docs"}
              <svg
                aria-hidden={"true"}
                fill={"none"}
                height={"12"}
                stroke={"currentColor"}
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
                strokeWidth={"1.75"}
                viewBox={"0 0 24 24"}
                width={"12"}
              >
                <path d={"M13.6 4.6h5.8v5.8M19.4 4.6 11 13"} />
                <path
                  d={
                    "M18 13.6v4.4a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V7.5A1.5 1.5 0 0 1 6 6h4.4"
                  }
                />
              </svg>
            </a>
          </nav>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginLeft: "auto",
            }}
          >
            <button
              aria-label={"Network: Solana"}
              className={"fl-netbtn"}
              type={"button"}
            >
              <img
                src={"/assets/solana.png"}
                alt={""}
                width={"12"}
                height={"12"}
                style={{ objectFit: "contain", flexShrink: "0" }}
              />
              <span>{"SOLANA"}</span>
              <svg
                aria-hidden={"true"}
                fill={"none"}
                height={"14"}
                stroke={"currentColor"}
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
                strokeWidth={"1.75"}
                viewBox={"0 0 24 24"}
                width={"14"}
              >
                <path d={"M7 10l5 5 5-5"} />
              </svg>
            </button>
            <a
              className={"fl-btn fl-btn--primary"}
              href={"/hire/fund"}
              style={{ textDecoration: "none" }}
            >
              <img
                src={"/assets/solflare.svg"}
                alt={""}
                width={"15"}
                height={"15"}
                style={{ objectFit: "contain", flexShrink: "0" }}
              />
              {"Connect wallet"}
            </a>
          </div>
        </header>
        <main className={"sol-wrap"}>
          <nav
            aria-label={"Breadcrumb"}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "13px",
              color: "var(--ink-3)",
            }}
          >
            <a
              href={"/"}
              style={{ color: "var(--ink-2)", textDecoration: "none" }}
            >
              {"Marketplace"}
            </a>
            <svg
              aria-hidden={"true"}
              fill={"none"}
              height={"12"}
              stroke={"currentColor"}
              strokeLinecap={"round"}
              strokeLinejoin={"round"}
              strokeWidth={"1.75"}
              viewBox={"0 0 24 24"}
              width={"12"}
            >
              <path d={"M10 7l5 5-5 5"} />
            </svg>
            <span style={{ color: "var(--ink-1)" }}>{"Neutral Carry"}</span>
          </nav>
          <section
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "20px",
              marginTop: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "16px",
                minWidth: "0px",
                flex: "1 1 520px",
              }}
            >
              <span
                className={"fl-card__glyph"}
                style={{
                  width: "48px",
                  height: "48px",
                  color: "var(--cat-lp)",
                  borderColor: "var(--cat-lp)",
                  background: "var(--cat-lp-tint)",
                }}
              >
                <svg
                  aria-hidden={"true"}
                  fill={"none"}
                  height={"26"}
                  stroke={"currentColor"}
                  strokeLinecap={"round"}
                  strokeLinejoin={"round"}
                  strokeWidth={"1.75"}
                  viewBox={"0 0 24 24"}
                  width={"26"}
                >
                  <path
                    d={
                      "M12 8.4c-1.9 2.2-3.1 3.7-3.1 5.1a3.1 3.1 0 0 0 6.2 0c0-1.4-1.2-2.9-3.1-5.1z"
                    }
                  />
                  <path d={"M5.76 8.4A7.2 7.2 0 0 1 19.2 12"} />
                  <path d={"M7.84 7.2 5.76 8.4 5.76 6"} />
                  <path d={"M4.8 12a7.2 7.2 0 0 0 13.44 3.6"} />
                  <path d={"M16.16 16.8 18.24 15.6 18.24 18"} />
                </svg>
              </span>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  minWidth: "0px",
                }}
              >
                <h1
                  style={{
                    margin: "0px",
                    font: "600 28px/1.15 var(--font-sans)",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {"Neutral Carry"}
                </h1>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <span className={"fl-cat"}>{"Arbitrage Agent"}</span>
                  <span
                    style={{
                      width: "3px",
                      height: "3px",
                      borderRadius: "999px",
                      background: "var(--ink-4)",
                    }}
                  />
                  <span style={{ fontSize: "12px", color: "var(--ink-2)" }}>
                    {"Phoenix perpetuals"}
                  </span>
                  <span
                    style={{
                      width: "3px",
                      height: "3px",
                      borderRadius: "999px",
                      background: "var(--ink-4)",
                    }}
                  />
                  <span className={"fl-status fl-status--live"}>
                    <span className={"fl-status__dot"} />
                    {"Accepting deposits"}
                  </span>
                </div>
                <p
                  style={{
                    margin: "6px 0px 0px",
                    maxWidth: "64ch",
                    fontSize: "14px",
                    lineHeight: "1.5",
                    color: "var(--ink-2)",
                  }}
                >
                  {
                    "Holds spot and an equal short on Phoenix, and collects funding while staying neutral to price."
                  }
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <a
                className={"fl-btn fl-btn--secondary fl-btn--lg"}
                href={"/copilot"}
                style={{ textDecoration: "none" }}
              >
                <svg
                  aria-hidden={"true"}
                  height={"15"}
                  style={{ color: "var(--brand)" }}
                  viewBox={"0 0 24 24"}
                  width={"15"}
                >
                  <path
                    d={
                      "M12 3c.4 3.2 1.4 5.6 3 7.2 1.6 1.6 4 2.6 7.2 3-3.2.4-5.6 1.4-7.2 3-1.6 1.6-2.6 4-3 7.2-.4-3.2-1.4-5.6-3-7.2-1.6-1.6-4-2.6-7.2-3 3.2-.4 5.6-1.4 7.2-3 1.6-1.6 2.6-4 3-7.2z"
                    }
                    fill={"currentColor"}
                  />
                </svg>
                {"Ask Copilot"}
              </a>
              <a
                className={"fl-btn fl-btn--primary fl-btn--lg"}
                href={"/hire/fund"}
                style={{ textDecoration: "none" }}
              >
                {"Hire Now"}
              </a>
            </div>
          </section>
          <div className={"sol-tiles"} style={{ marginTop: "28px" }}>
            <div className={"fl-metric"}>
              <div className={"fl-metric__label"}>{"Min deposit"}</div>
              <div className={"fl-metric__value"}>
                {"50 "}
                <span style={{ fontSize: "14px", color: "var(--ink-3)" }}>
                  {"USDC"}
                </span>
              </div>
              <div className={"fl-metric__foot"}>
                {"Max 2,000 USDC per wallet"}
              </div>
            </div>
            <div className={"fl-metric"}>
              <div className={"fl-metric__label"}>{"To start"}</div>
              <div className={"fl-metric__value"}>
                {"1 "}
                <span style={{ fontSize: "14px", color: "var(--ink-3)" }}>
                  {"signature"}
                </span>
              </div>
              <div className={"fl-metric__foot"}>
                {"Plus a sign-in message that moves nothing"}
              </div>
            </div>
            <div className={"fl-metric"}>
              <div className={"fl-metric__label"}>{"Withdrawals"}</div>
              <div
                className={"fl-metric__value"}
                style={{ fontFamily: "var(--font-sans)", fontSize: "20px" }}
              >
                {"Owner only"}
              </div>
              <div className={"fl-metric__foot"}>
                {"Per Phoenix's SDK and docs"}
              </div>
            </div>
            <div className={"fl-metric"}>
              <div className={"fl-metric__label"}>{"Phoenix fees"}</div>
              <div className={"fl-metric__value"}>
                {"3.5 "}
                <span style={{ fontSize: "14px", color: "var(--ink-3)" }}>
                  {"bps"}
                </span>
              </div>
              <div className={"fl-metric__foot"}>
                {"Taker. Maker 0.5 bps. 4lpha fee: [NOT SET]"}
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "12px",
              marginTop: "32px",
            }}
          >
            <span className={"fl-eyebrow"}>{"Market"}</span>
            <div aria-label={"Market"} className={"fl-seg"} role={"radiogroup"}>
              <button
                aria-checked={"true"}
                className={"fl-seg__opt fl-seg__opt--active"}
                role={"radio"}
                style={{ fontFamily: "var(--font-mono)" }}
                type={"button"}
              >
                <span>{"SOL"}</span>
              </button>
              <button
                aria-checked={"false"}
                className={"fl-seg__opt"}
                role={"radio"}
                style={{ fontFamily: "var(--font-mono)" }}
                type={"button"}
              >
                <span>{"BTC"}</span>
              </button>
              <button
                aria-checked={"false"}
                className={"fl-seg__opt"}
                role={"radio"}
                style={{ fontFamily: "var(--font-mono)" }}
                type={"button"}
              >
                <span>{"ETH"}</span>
              </button>
              <button
                aria-checked={"false"}
                className={"fl-seg__opt"}
                role={"radio"}
                style={{ fontFamily: "var(--font-mono)" }}
                type={"button"}
              >
                <span>{"HYPE"}</span>
              </button>
            </div>
            <span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
              {"Collateral "}
              <span>{"SOL"}</span>
              {", margin discount "}
              <span>{"20%"}</span>
              {", max leverage "}
              <span>{"25x"}</span>
            </span>
          </div>
          <div className={"sol-cols"} style={{ marginTop: "16px" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "24px",
                minWidth: "0px",
              }}
            >
              <section
                aria-label={"How this agent works"}
                className={"sol-panel"}
              >
                <div className={"sol-panel__head"}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                    }}
                  >
                    <span className={"fl-chart__title"}>
                      {"How this agent works"}
                    </span>
                    <span
                      style={{
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-3)",
                      }}
                    >
                      <span>{"SOL"}</span>
                      {"-PERP · PHOENIX"}
                    </span>
                  </div>
                  <button
                    className={"fl-btn fl-btn--secondary fl-btn--sm"}
                    style={{ borderRadius: "999px" }}
                    type={"button"}
                  >
                    <span>{"Play"}</span>
                  </button>
                </div>
                <div style={{ padding: "20px" }}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0px, 1fr))",
                      gap: "12px",
                      alignItems: "stretch",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        padding: "14px",
                        borderRadius: "10px",
                        border: "1px solid var(--cat-lp)",
                        background: "var(--raised-2)",
                        opacity: "1",
                        transition:
                          "opacity 200ms cubic-bezier(0.2, 0, 0, 1), border-color 200ms cubic-bezier(0.2, 0, 0, 1)",
                      }}
                    >
                      <span className={"fl-eyebrow"}>
                        {"Spot "}
                        <span>{"SOL"}</span>
                      </span>
                      <span style={{ font: "600 20px/1 var(--font-mono)" }}>
                        <span>{"1.12 SOL"}</span>
                      </span>
                      <span style={{ fontSize: "12px", color: "var(--ink-2)" }}>
                        {"Long, held as collateral"}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        padding: "14px",
                        borderRadius: "10px",
                        border: "1px solid var(--line-1)",
                        background: "var(--surface-sunken)",
                        opacity: "0.45",
                        transition:
                          "opacity 200ms cubic-bezier(0.2, 0, 0, 1), border-color 200ms cubic-bezier(0.2, 0, 0, 1)",
                      }}
                    >
                      <span className={"fl-eyebrow"}>{"USDC buffer"}</span>
                      <span style={{ font: "600 20px/1 var(--font-mono)" }}>
                        <span>{"20.00"}</span>
                      </span>
                      <span style={{ fontSize: "12px", color: "var(--ink-2)" }}>
                        {"Pays margin if price rises"}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        padding: "14px",
                        borderRadius: "10px",
                        border: "1px solid var(--warn)",
                        background: "var(--raised-2)",
                        opacity: "1",
                        transition:
                          "opacity 200ms cubic-bezier(0.2, 0, 0, 1), border-color 200ms cubic-bezier(0.2, 0, 0, 1)",
                      }}
                    >
                      <span className={"fl-eyebrow"}>
                        <span>{"SOL"}</span>
                        {" perp"}
                      </span>
                      <span style={{ font: "600 20px/1 var(--font-mono)" }}>
                        <span>{"-1.12"}</span>
                      </span>
                      <span style={{ fontSize: "12px", color: "var(--ink-2)" }}>
                        {"Short, same size as spot"}
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginTop: "12px",
                      minHeight: "30px",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "6px 10px",
                        border: "1px solid var(--line-2)",
                        borderRadius: "6px",
                        background: "var(--surface-sunken)",
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-2)",
                      }}
                    >
                      <span>
                        {"Swapped 80.00 USDC to 1.12 SOL · shorted 1.12 SOL"}
                      </span>
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: "16px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <span
                      style={{
                        font: "400 11px/1 var(--font-mono)",
                        color: "var(--ink-3)",
                      }}
                    >
                      {"STEP "}
                      <span>{"2"}</span>
                      {" / 4"}
                    </span>
                    <span style={{ font: "600 14px/1.35 var(--font-sans)" }}>
                      <span>{"Buy spot, short the same size"}</span>
                    </span>
                    <p
                      style={{
                        margin: "0px",
                        maxWidth: "70ch",
                        fontSize: "14px",
                        lineHeight: "1.5",
                        color: "var(--ink-2)",
                      }}
                    >
                      <span>
                        {
                          "Most of your USDC, all but the buffer, is swapped into SOL inside Phoenix, and the agent opens an equal short on the SOL perpetual. Price moves on the two legs cancel out."
                        }
                      </span>
                    </p>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, minmax(0px, 1fr))",
                      gap: "6px",
                      marginTop: "16px",
                    }}
                  >
                    <button
                      aria-label={"Go to step 1"}
                      style={{
                        height: "3px",
                        padding: "0px",
                        borderWidth: "medium",
                        borderStyle: "none",
                        borderColor: "currentcolor",
                        borderImage: "none",
                        borderRadius: "999px",
                        cursor: "pointer",
                        background: "var(--line-2)",
                      }}
                      type={"button"}
                    />
                    <button
                      aria-label={"Go to step 2"}
                      style={{
                        height: "3px",
                        padding: "0px",
                        borderWidth: "medium",
                        borderStyle: "none",
                        borderColor: "currentcolor",
                        borderImage: "none",
                        borderRadius: "999px",
                        cursor: "pointer",
                        background: "var(--brand)",
                      }}
                      type={"button"}
                    />
                    <button
                      aria-label={"Go to step 3"}
                      style={{
                        height: "3px",
                        padding: "0px",
                        borderWidth: "medium",
                        borderStyle: "none",
                        borderColor: "currentcolor",
                        borderImage: "none",
                        borderRadius: "999px",
                        cursor: "pointer",
                        background: "var(--line-2)",
                      }}
                      type={"button"}
                    />
                    <button
                      aria-label={"Go to step 4"}
                      style={{
                        height: "3px",
                        padding: "0px",
                        borderWidth: "medium",
                        borderStyle: "none",
                        borderColor: "currentcolor",
                        borderImage: "none",
                        borderRadius: "999px",
                        cursor: "pointer",
                        background: "var(--line-2)",
                      }}
                      type={"button"}
                    />
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "18px",
                    padding: "12px 20px",
                    borderTop: "1px solid var(--line-1)",
                    font: "400 11px/1.3 var(--font-mono)",
                    color: "var(--ink-3)",
                  }}
                >
                  <span>{"EXAMPLE 100 USDC"}</span>
                  <span>{"BUFFER 20 USDC"}</span>
                  <span>{"FUNDING SETTLES HOURLY"}</span>
                  <span>{"EXITS WHEN FUNDING TURNS NEGATIVE"}</span>
                </div>
              </section>
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <h2
                    style={{
                      margin: "0px",
                      font: "600 18px/1.3 var(--font-sans)",
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {"History, labelled"}
                  </h2>
                  <p
                    style={{
                      margin: "0px",
                      fontSize: "13px",
                      color: "var(--ink-2)",
                    }}
                  >
                    {
                      "Past funding, not a forecast. Phoenix's own history is short, so a longer backtest on Hyperliquid funding sits next to it."
                    }
                  </p>
                </div>
                <div className={"fl-chart"}>
                  <div className={"fl-chart__head"}>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                      }}
                    >
                      <span className={"fl-chart__title"}>
                        {"Backtest on Hyperliquid funding"}
                      </span>
                      <span
                        style={{
                          font: "400 11px/1.3 var(--font-mono)",
                          color: "var(--ink-3)",
                        }}
                      >
                        <span>{"SOL"}</span>
                        {" · RULES MODE · "}
                        <span>{"MAY 2023 TO DEC 2026"}</span>
                        {" · 10,000 USDC START"}
                      </span>
                    </div>
                    <span className={"fl-tier fl-tier--registry"}>
                      {"Backtest"}
                    </span>
                  </div>
                  <div className={"fl-chart__body"}>
                    <svg
                      aria-label={"Backtest equity curve for SOL Neutral Carry"}
                      preserveAspectRatio={"none"}
                      role={"img"}
                      style={{
                        display: "block",
                        width: "100%",
                        height: "150px",
                      }}
                      viewBox={"0 0 640 150"}
                    >
                      <line
                        stroke={"rgb(255 255 255 / 0.05)"}
                        strokeWidth={"1"}
                        x1={"0"}
                        x2={"640"}
                        y1={"8"}
                        y2={"8"}
                      />
                      <line
                        stroke={"rgb(255 255 255 / 0.05)"}
                        strokeWidth={"1"}
                        x1={"0"}
                        x2={"640"}
                        y1={"75"}
                        y2={"75"}
                      />
                      <line
                        stroke={"rgb(255 255 255 / 0.05)"}
                        strokeWidth={"1"}
                        x1={"0"}
                        x2={"640"}
                        y1={"142"}
                        y2={"142"}
                      />
                      <polyline
                        fill={"none"}
                        points={
                          "0,142 7,142 14,142 21,142 28,140 36,137 43,136 50,136 57,136 64,136 71,137 78,137 85,141 92,136 100,131 107,125 114,117 121,109 128,106 135,103 142,98 149,84 156,76 164,70 171,67 178,65 185,65 192,60 199,58 206,58 213,56 220,53 228,54 235,55 242,56 249,54 256,52 263,49 270,46 277,38 284,31 292,28 299,27 306,25 313,25 320,26 327,27 334,28 341,29 348,29 356,29 363,27 370,27 377,27 384,26 391,24 398,20 405,19 412,17 420,15 427,13 434,12 441,13 448,14 455,14 462,14 469,15 476,14 484,13 491,13 498,13 505,13 512,13 519,13 526,13 533,13 540,13 548,14 555,14 562,15 569,15 576,14 583,15 590,13 597,12 604,12 612,10 619,9 626,8 633,8 640,9"
                        }
                        stroke={"#86dc57"}
                        strokeLinejoin={"round"}
                        strokeWidth={"1.5"}
                        vectorEffect={"non-scaling-stroke"}
                      />
                    </svg>
                    <div className={"fl-chart__axis"}>
                      <span>
                        <span>{"May 2023"}</span>
                      </span>
                      <span>{"Dec 2026"}</span>
                    </div>
                  </div>
                  <div style={{ borderTop: "1px solid var(--line-1)" }}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(4, minmax(0px, 1fr))",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                          padding: "14px 20px",
                          borderRight: "1px solid var(--line-1)",
                        }}
                      >
                        <span className={"fl-eyebrow"}>
                          <span>{"2023"}</span>
                        </span>
                        <span
                          className={"fl-num"}
                          style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            color: "var(--profit)",
                          }}
                        >
                          <span>{"+9.6%"}</span>
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                          padding: "14px 20px",
                          borderRight: "1px solid var(--line-1)",
                        }}
                      >
                        <span className={"fl-eyebrow"}>
                          <span>{"2024"}</span>
                        </span>
                        <span
                          className={"fl-num"}
                          style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            color: "var(--profit)",
                          }}
                        >
                          <span>{"+27.6%"}</span>
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                          padding: "14px 20px",
                          borderRight: "1px solid var(--line-1)",
                        }}
                      >
                        <span className={"fl-eyebrow"}>
                          <span>{"2025"}</span>
                        </span>
                        <span
                          className={"fl-num"}
                          style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            color: "var(--profit)",
                          }}
                        >
                          <span>{"+3.4%"}</span>
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                          padding: "14px 20px",
                          borderRight: "1px solid var(--line-1)",
                        }}
                      >
                        <span className={"fl-eyebrow"}>
                          <span>{"2026 YTD"}</span>
                        </span>
                        <span
                          className={"fl-num"}
                          style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            color: "var(--profit)",
                          }}
                        >
                          <span>{"+1.3%"}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "20px",
                      padding: "12px 20px",
                      borderTop: "1px solid var(--line-1)",
                      font: "400 11px/1.3 var(--font-mono)",
                      color: "var(--ink-3)",
                    }}
                  >
                    <span>
                      {"MAX DRAWDOWN "}
                      <span>{"1.9%"}</span>
                    </span>
                    <span>
                      {"TIME IN MARKET "}
                      <span>{"69%"}</span>
                    </span>
                    <span>{"FEES AND SLIPPAGE INCLUDED"}</span>
                  </div>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0px, 1fr))",
                    gap: "16px",
                  }}
                >
                  <div className={"fl-metric"}>
                    <div className={"fl-metric__label"}>
                      {"Phoenix funding, same rules"}
                    </div>
                    <div
                      className={"fl-metric__value fl-num"}
                      style={{ color: "var(--profit)" }}
                    >
                      <span>{"+1.3%"}</span>{" "}
                      <span style={{ fontSize: "13px", color: "var(--ink-3)" }}>
                        {"a year"}
                      </span>
                    </div>
                    <div className={"fl-metric__foot"}>
                      <span>{"Nov 2025 to Nov 2026"}</span>
                      {". Phoenix's own history, shorter."}
                    </div>
                  </div>
                  <div className={"fl-metric"}>
                    <div className={"fl-metric__label"}>
                      {"Funding now "}
                      <span
                        className={"fl-tier fl-tier--registry"}
                        style={{ height: "16px", fontSize: "10px" }}
                      >
                        {"Now"}
                      </span>
                    </div>
                    <div className={"fl-metric__value fl-num"}>
                      {"10.9% "}
                      <span style={{ fontSize: "13px", color: "var(--ink-3)" }}>
                        {"a year"}
                      </span>
                    </div>
                    <div className={"fl-metric__foot"}>
                      {"Phoenix base rate at 08:00 UTC. It can turn negative."}
                    </div>
                  </div>
                </div>
              </section>
            </div>
            <aside
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                minWidth: "0px",
              }}
            >
              <section className={"sol-panel"}>
                <div className={"sol-panel__head"}>
                  <span className={"fl-chart__title"}>{"Safety level"}</span>
                  <span className={"fl-eyebrow"}>{"Locked while running"}</span>
                </div>
                <div
                  className={"sol-panel__body"}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <div className={"sol-option"}>
                    <span aria-hidden={"true"} className={"sol-radio"} />
                    <span
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "3px",
                        flex: "1 1 0%",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "8px",
                        }}
                      >
                        <span style={{ font: "500 14px/1.3 var(--font-sans)" }}>
                          <span>{"Conservative"}</span>
                        </span>
                        <span
                          className={"fl-num"}
                          style={{ fontSize: "13px", color: "var(--ink-2)" }}
                        >
                          <span>{"30%"}</span>
                          {" buffer"}
                        </span>
                      </span>
                      <span
                        style={{
                          fontSize: "12px",
                          lineHeight: "1.45",
                          color: "var(--ink-3)",
                        }}
                      >
                        {"Covers a "}
                        <span>{"SOL"}</span>
                        {" rise of "}
                        <b
                          className={"fl-num"}
                          style={{ color: "var(--ink-1)", fontWeight: "500" }}
                        >
                          <span>{"+43%"}</span>
                        </b>
                        {" before a rebalance"}
                      </span>
                    </span>
                  </div>
                  <div className={"sol-option sol-option--on"}>
                    <span aria-hidden={"true"} className={"sol-radio"} />
                    <span
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "3px",
                        flex: "1 1 0%",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "8px",
                        }}
                      >
                        <span style={{ font: "500 14px/1.3 var(--font-sans)" }}>
                          <span>{"Standard"}</span>
                        </span>
                        <span
                          className={"fl-num"}
                          style={{ fontSize: "13px", color: "var(--ink-2)" }}
                        >
                          <span>{"20%"}</span>
                          {" buffer"}
                        </span>
                      </span>
                      <span
                        style={{
                          fontSize: "12px",
                          lineHeight: "1.45",
                          color: "var(--ink-3)",
                        }}
                      >
                        {"Covers a "}
                        <span>{"SOL"}</span>
                        {" rise of "}
                        <b
                          className={"fl-num"}
                          style={{ color: "var(--ink-1)", fontWeight: "500" }}
                        >
                          <span>{"+25%"}</span>
                        </b>
                        {" before a rebalance"}
                      </span>
                    </span>
                  </div>
                  <div className={"sol-option"}>
                    <span aria-hidden={"true"} className={"sol-radio"} />
                    <span
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "3px",
                        flex: "1 1 0%",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "8px",
                        }}
                      >
                        <span style={{ font: "500 14px/1.3 var(--font-sans)" }}>
                          <span>{"Efficient"}</span>
                        </span>
                        <span
                          className={"fl-num"}
                          style={{ fontSize: "13px", color: "var(--ink-2)" }}
                        >
                          <span>{"12%"}</span>
                          {" buffer"}
                        </span>
                      </span>
                      <span
                        style={{
                          fontSize: "12px",
                          lineHeight: "1.45",
                          color: "var(--ink-3)",
                        }}
                      >
                        {"Covers a "}
                        <span>{"SOL"}</span>
                        {" rise of "}
                        <b
                          className={"fl-num"}
                          style={{ color: "var(--ink-1)", fontWeight: "500" }}
                        >
                          <span>{"+14%"}</span>
                        </b>
                        {" before a rebalance"}
                      </span>
                    </span>
                  </div>
                  <p
                    style={{
                      margin: "4px 0px 0px",
                      fontSize: "12px",
                      lineHeight: "1.45",
                      color: "var(--ink-3)",
                    }}
                  >
                    {
                      "A bigger buffer means less of your deposit earns funding. To change level, stop and deploy again."
                    }
                  </p>
                </div>
              </section>
              <section className={"sol-panel"}>
                <div className={"sol-panel__head"}>
                  <span className={"fl-chart__title"}>{"What you allow"}</span>
                </div>
                <div
                  className={"sol-panel__body"}
                  style={{ paddingTop: "4px", paddingBottom: "4px" }}
                >
                  <div className={"fl-perm"}>
                    <span className={"fl-perm__mark fl-perm__mark--allow"}>
                      <svg
                        aria-hidden={"true"}
                        fill={"none"}
                        height={"14"}
                        stroke={"currentColor"}
                        strokeLinecap={"round"}
                        strokeLinejoin={"round"}
                        strokeWidth={"2"}
                        viewBox={"0 0 24 24"}
                        width={"14"}
                      >
                        <path d={"M6.5 12.5l3.5 3.5 7.5-8"} />
                      </svg>
                    </span>
                    <div className={"fl-perm__text"}>
                      {
                        "Trade one perpetual market you choose on Phoenix from your account."
                      }
                    </div>
                  </div>
                  <div className={"fl-perm"}>
                    <span className={"fl-perm__mark fl-perm__mark--allow"}>
                      <svg
                        aria-hidden={"true"}
                        fill={"none"}
                        height={"14"}
                        stroke={"currentColor"}
                        strokeLinecap={"round"}
                        strokeLinejoin={"round"}
                        strokeWidth={"2"}
                        viewBox={"0 0 24 24"}
                        width={"14"}
                      >
                        <path d={"M6.5 12.5l3.5 3.5 7.5-8"} />
                      </svg>
                    </span>
                    <div>
                      <div className={"fl-perm__text"}>
                        {
                          "Swap between USDC and that coin inside your Phoenix account."
                        }
                      </div>
                      <div className={"fl-perm__note"}>
                        {
                          "4lpha sets a slippage limit on every swap; the chain does not enforce it."
                        }
                      </div>
                    </div>
                  </div>
                  <div className={"fl-perm"}>
                    <span className={"fl-perm__mark fl-perm__mark--deny"}>
                      <svg
                        aria-hidden={"true"}
                        fill={"none"}
                        height={"14"}
                        stroke={"currentColor"}
                        strokeLinecap={"round"}
                        strokeLinejoin={"round"}
                        strokeWidth={"2"}
                        viewBox={"0 0 24 24"}
                        width={"14"}
                      >
                        <path d={"M7 7l10 10M17 7 7 17"} />
                      </svg>
                    </span>
                    <div className={"fl-perm__text"}>
                      {
                        "Withdraw funds from your Phoenix account. Only your wallet can."
                      }
                    </div>
                  </div>
                  <div className={"fl-perm"}>
                    <span className={"fl-perm__mark fl-perm__mark--info"}>
                      <svg
                        aria-hidden={"true"}
                        fill={"none"}
                        height={"14"}
                        stroke={"currentColor"}
                        strokeLinecap={"round"}
                        strokeLinejoin={"round"}
                        strokeWidth={"1.75"}
                        viewBox={"0 0 24 24"}
                        width={"14"}
                      >
                        <path d={"M12 11.2v5.4"} />
                        <circle
                          cx={"12"}
                          cy={"7.6"}
                          fill={"currentColor"}
                          r={"1.1"}
                          stroke={"none"}
                        />
                      </svg>
                    </span>
                    <div className={"fl-perm__text"}>
                      {
                        "You can revoke this at any time, on-chain, from your wallet."
                      }
                    </div>
                  </div>
                </div>
              </section>
              <section className={"sol-panel"}>
                <div className={"sol-panel__head"}>
                  <span className={"fl-chart__title"}>{"Risks"}</span>
                </div>
                <ul
                  className={"sol-panel__body"}
                  style={{
                    margin: "0px",
                    paddingLeft: "36px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    fontSize: "13px",
                    lineHeight: "1.5",
                    color: "var(--ink-2)",
                  }}
                >
                  <li>
                    {
                      "Funding can fall or turn negative. In 2026 it has been low on every market."
                    }
                  </li>
                  <li>
                    {"If "}
                    <span>{"SOL"}</span>
                    {
                      " rises fast, the agent sells some collateral to keep margin. If that is not enough, it exits to USDC."
                    }
                  </li>
                  <li>
                    {
                      "Swaps carry slippage. 4lpha limits it in code; a stolen agent key could swap at a bad price."
                    }
                  </li>
                  <li>
                    {
                      "If Phoenix pauses, the agent holds and waits. Your funds stay in your Phoenix account."
                    }
                  </li>
                </ul>
              </section>
              <section className={"sol-panel"}>
                <div className={"sol-panel__head"}>
                  <span className={"fl-chart__title"}>
                    {"If 4lpha disappears"}
                  </span>
                </div>
                <p
                  className={"sol-panel__body"}
                  style={{
                    margin: "0px",
                    fontSize: "13px",
                    lineHeight: "1.5",
                    color: "var(--ink-2)",
                  }}
                >
                  {"Open "}
                  <a href={"https://phoenix.trade"}>{"phoenix.trade"}</a>
                  {
                    " with the same wallet. The account is yours, with full control."
                  }
                </p>
              </section>
            </aside>
          </div>
        </main>
        <AskSigmaButton
          context={{ page: "strategy", strategyId: "neutral-carry", market: "SOL" }}
          className="fl-btn fl-btn--secondary fl-btn--lg"
          label="Ask Sigma"
          style={{
            position: "fixed",
            right: "24px",
            bottom: "56px",
            zIndex: 50,
            gap: "8px",
            borderRadius: "999px",
            boxShadow: "var(--shadow-pop)",
          }}
        />
        <PriceTicker />
      </div>
    </>
  );
}
