import { BtcFuturesDcaDipsCard } from "../components/BtcFuturesDcaDipsCard";
import { EthFuturesDcaShortCard } from "../components/EthFuturesDcaShortCard";
import { MarketplaceHeader } from "../components/MarketplaceHeader";
import { PriceTicker } from "../components/PriceTicker";
import { ScreenButton } from "../components/ScreenButton";
import { SolFuturesDcaCard } from "../components/SolFuturesDcaCard";
import { AskSigmaButton } from "../components/copilot/AskSigmaButton";
export const metadata = { title: "4lpha SOL: Marketplace" };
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
          display: "flex",
          flexDirection: "column",
          background: "var(--void)",
          color: "var(--ink-1)",
          fontFamily: "var(--font-sans)",
        }}
      >
        <MarketplaceHeader />
        <div className={"sol-app"} style={{ flex: "1 1 0%" }}>
          <main className={"sol-app__main"}>
            <div
              style={{
                maxWidth: "1200px",
                margin: "0px auto",
                padding: "32px 24px 56px",
              }}
            >
              <section
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  gap: "16px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <h1
                    style={{
                      margin: "0px",
                      font: "600 28px/1.15 var(--font-sans)",
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {"Marketplace"}
                  </h1>
                  <p
                    style={{
                      margin: "0px",
                      fontSize: "14px",
                      color: "var(--ink-2)",
                    }}
                  >
                    {
                      "Agents that trade Phoenix perpetuals from your own account. Your wallet stays the owner."
                    }
                  </p>
                </div>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "12px",
                    color: "var(--ink-3)",
                  }}
                >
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
                    <circle cx={"12"} cy={"12"} r={"8.6"} />
                    <path d={"M12 11.2v5.4"} />
                    <circle
                      cx={"12"}
                      cy={"8.2"}
                      fill={"currentColor"}
                      r={"1.1"}
                      stroke={"none"}
                    />
                  </svg>
                  {"One agent per wallet"}
                </span>
              </section>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  flexWrap: "wrap",
                  margin: "24px 0px 20px",
                }}
              >
                <button className={"fl-chip fl-chip--active"} type={"button"}>
                  <span>
                    <span>{"All"}</span>
                  </span>
                  <span className={"fl-chip__count"}>
                    <span>{"9"}</span>
                  </span>
                </button>
                <button className={"fl-chip"} type={"button"}>
                  <span
                    className={"fl-chip__dot"}
                    style={{ background: "var(--cat-lp)" }}
                  />
                  <span>
                    <span>{"Arbitrage"}</span>
                  </span>
                  <span className={"fl-chip__count"}>
                    <span>{"4"}</span>
                  </span>
                </button>
                <button className={"fl-chip"} type={"button"}>
                  <span
                    className={"fl-chip__dot"}
                    style={{ background: "var(--cat-grid)" }}
                  />
                  <span>
                    <span>{"Grid"}</span>
                  </span>
                  <span className={"fl-chip__count"}>
                    <span>{"1"}</span>
                  </span>
                </button>
                <button className={"fl-chip"} type={"button"}>
                  <span
                    className={"fl-chip__dot"}
                    style={{ background: "var(--cat-health)" }}
                  />
                  <span>
                    <span>{"Regime"}</span>
                  </span>
                  <span className={"fl-chip__count"}>
                    <span>{"1"}</span>
                  </span>
                </button>
                <ScreenButton
                  className={"fl-chip"}
                  destination={"/marketplace/futures-dca"}
                  type={"button"}
                >
                  <span
                    className={"fl-chip__dot"}
                    style={{ background: "var(--cat-yield)" }}
                  />
                  <span>
                    <span>{"Futures DCA"}</span>
                  </span>
                  <span className={"fl-chip__count"}>
                    <span>{"3"}</span>
                  </span>
                </ScreenButton>
                <div
                  className={"fl-select-wrap"}
                  style={{ marginLeft: "auto", width: "180px" }}
                >
                  <select
                    aria-label={"Market"}
                    className={"fl-select"}
                    style={{ height: "34px" }}
                    defaultValue={"All markets"}
                  >
                    <option>{"All markets"}</option>
                    <option>{"SOL"}</option>
                    <option>{"BTC"}</option>
                    <option>{"ETH"}</option>
                    <option>{"HYPE"}</option>
                  </select>
                  <svg
                    aria-hidden={"true"}
                    className={"fl-select__chev"}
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
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                  gap: "16px",
                }}
              >
                <article className={"sol-mcard"}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{ display: "flex", gap: "12px", minWidth: "0px" }}
                    >
                      <span
                        className={"fl-card__glyph"}
                        style={{
                          width: "36px",
                          height: "36px",
                          color: "var(--cat-lp)",
                          borderColor: "var(--cat-lp)",
                          background: "var(--cat-lp-tint)",
                        }}
                      >
                        <svg
                          aria-hidden={"true"}
                          fill={"none"}
                          height={"20"}
                          stroke={"currentColor"}
                          strokeLinecap={"round"}
                          strokeLinejoin={"round"}
                          strokeWidth={"1.75"}
                          viewBox={"0 0 24 24"}
                          width={"20"}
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
                          gap: "7px",
                          minWidth: "0px",
                        }}
                      >
                        <span
                          style={{
                            font: "600 15px/1.2 var(--font-sans)",
                            letterSpacing: "-0.01em",
                          }}
                        >
                          <span>{"SOL Neutral Carry"}</span>
                        </span>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "5px",
                          }}
                        >
                          <span
                            className={"sol-tag"}
                            style={{
                              color: "var(--cat-lp)",
                              background: "var(--cat-lp-tint)",
                            }}
                          >
                            <span>{"Arbitrage"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ color: "var(--ink-2)" }}
                          >
                            <span>{"Delta-neutral"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            <span>{"1x"}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-3)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <span>{"SOL"}</span>
                      {"-PERP"}
                    </span>
                  </div>
                  <div style={{ height: "1px", background: "var(--line-1)" }} />
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(0px, 1fr) 132px",
                      gap: "12px",
                      alignItems: "end",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "7px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "12px",
                          color: "var(--ink-3)",
                        }}
                      >
                        <span>{"Backtest 2026 so far"}</span>
                      </span>
                      <span
                        style={{
                          font: "600 26px/1 var(--font-mono)",
                          letterSpacing: "-0.01em",
                          color: "var(--profit)",
                        }}
                      >
                        <span>{"+1.3%"}</span>
                      </span>
                      <span
                        style={{
                          font: "400 12px/1.35 var(--font-mono)",
                          color: "var(--ink-2)",
                        }}
                      >
                        <span>{"2025 +3.4% · 2024 +27.6%"}</span>
                      </span>
                    </div>
                    <div style={{ position: "relative", height: "60px" }}>
                      <svg
                        aria-hidden={"true"}
                        preserveAspectRatio={"none"}
                        style={{
                          display: "block",
                          width: "100%",
                          height: "60px",
                        }}
                        viewBox={"0 0 640 150"}
                      >
                        <polygon
                          fill={"rgb(134 220 87 / 0.10)"}
                          points={
                            "0,142 7,142 14,142 21,142 28,140 36,137 43,136 50,136 57,136 64,136 71,137 78,137 85,141 92,136 100,131 107,125 114,117 121,109 128,106 135,103 142,98 149,84 156,76 164,70 171,67 178,65 185,65 192,60 199,58 206,58 213,56 220,53 228,54 235,55 242,56 249,54 256,52 263,49 270,46 277,38 284,31 292,28 299,27 306,25 313,25 320,26 327,27 334,28 341,29 348,29 356,29 363,27 370,27 377,27 384,26 391,24 398,20 405,19 412,17 420,15 427,13 434,12 441,13 448,14 455,14 462,14 469,15 476,14 484,13 491,13 498,13 505,13 512,13 519,13 526,13 533,13 540,13 548,14 555,14 562,15 569,15 576,14 583,15 590,13 597,12 604,12 612,10 619,9 626,8 633,8 640,9 640,150 0,150"
                          }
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
                    </div>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0px, 1fr))",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Max drawdown"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"1.9%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Time in market"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"69%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Standard"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"20% buffer"}</span>
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      fontSize: "12px",
                      color: "var(--ink-3)",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "999px",
                          background: "var(--live)",
                        }}
                      />
                      {"Phoenix · owner is your wallet"}
                    </span>
                    <span className={"fl-num"}>{"Min 50 USDC"}</span>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <a
                      className={"fl-btn fl-btn--secondary fl-btn--lg"}
                      href={"/strategies/neutral-carry"}
                      style={{ textDecoration: "none" }}
                    >
                      {"Details"}
                    </a>
                    <a
                      className={"fl-btn fl-btn--primary fl-btn--lg"}
                      href={"/hire/fund"}
                      style={{ flex: "1 1 0%", textDecoration: "none" }}
                    >
                      {"Hire Now"}
                    </a>
                  </div>
                </article>
                <article className={"sol-mcard"}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{ display: "flex", gap: "12px", minWidth: "0px" }}
                    >
                      <span
                        className={"fl-card__glyph"}
                        style={{
                          width: "36px",
                          height: "36px",
                          color: "var(--cat-lp)",
                          borderColor: "var(--cat-lp)",
                          background: "var(--cat-lp-tint)",
                        }}
                      >
                        <svg
                          aria-hidden={"true"}
                          fill={"none"}
                          height={"20"}
                          stroke={"currentColor"}
                          strokeLinecap={"round"}
                          strokeLinejoin={"round"}
                          strokeWidth={"1.75"}
                          viewBox={"0 0 24 24"}
                          width={"20"}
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
                          gap: "7px",
                          minWidth: "0px",
                        }}
                      >
                        <span
                          style={{
                            font: "600 15px/1.2 var(--font-sans)",
                            letterSpacing: "-0.01em",
                          }}
                        >
                          <span>{"BTC Neutral Carry"}</span>
                        </span>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "5px",
                          }}
                        >
                          <span
                            className={"sol-tag"}
                            style={{
                              color: "var(--cat-lp)",
                              background: "var(--cat-lp-tint)",
                            }}
                          >
                            <span>{"Arbitrage"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ color: "var(--ink-2)" }}
                          >
                            <span>{"Delta-neutral"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            <span>{"1x"}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-3)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <span>{"BTC"}</span>
                      {"-PERP"}
                    </span>
                  </div>
                  <div style={{ height: "1px", background: "var(--line-1)" }} />
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(0px, 1fr) 132px",
                      gap: "12px",
                      alignItems: "end",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "7px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "12px",
                          color: "var(--ink-3)",
                        }}
                      >
                        <span>{"Backtest 2026 so far"}</span>
                      </span>
                      <span
                        style={{
                          font: "600 26px/1 var(--font-mono)",
                          letterSpacing: "-0.01em",
                          color: "var(--profit)",
                        }}
                      >
                        <span>{"+0.5%"}</span>
                      </span>
                      <span
                        style={{
                          font: "400 12px/1.35 var(--font-mono)",
                          color: "var(--ink-2)",
                        }}
                      >
                        <span>{"2025 +8.3% · 2024 +22.9%"}</span>
                      </span>
                    </div>
                    <div style={{ position: "relative", height: "60px" }}>
                      <svg
                        aria-hidden={"true"}
                        preserveAspectRatio={"none"}
                        style={{
                          display: "block",
                          width: "100%",
                          height: "60px",
                        }}
                        viewBox={"0 0 640 150"}
                      >
                        <polygon
                          fill={"rgb(134 220 87 / 0.10)"}
                          points={
                            "0,142 7,142 14,142 21,142 28,138 36,135 43,136 50,136 57,136 64,136 71,137 78,136 85,133 92,128 100,127 107,123 114,118 121,111 128,110 135,111 142,108 149,97 156,92 164,86 171,83 178,82 185,81 192,78 199,75 206,74 213,73 220,70 228,69 235,67 242,66 249,64 256,62 263,61 270,58 277,53 284,47 292,44 299,42 306,39 313,37 320,36 327,35 334,36 341,37 348,36 356,38 363,36 370,34 377,32 384,31 391,29 398,25 405,24 412,21 420,20 427,18 434,17 441,15 448,14 455,12 462,12 469,11 476,10 484,8 491,10 498,12 505,13 512,14 519,15 526,18 533,20 540,21 548,22 555,22 562,21 569,20 576,19 583,18 590,17 597,15 604,14 612,12 619,11 626,10 633,9 640,8 640,150 0,150"
                          }
                        />
                        <polyline
                          fill={"none"}
                          points={
                            "0,142 7,142 14,142 21,142 28,138 36,135 43,136 50,136 57,136 64,136 71,137 78,136 85,133 92,128 100,127 107,123 114,118 121,111 128,110 135,111 142,108 149,97 156,92 164,86 171,83 178,82 185,81 192,78 199,75 206,74 213,73 220,70 228,69 235,67 242,66 249,64 256,62 263,61 270,58 277,53 284,47 292,44 299,42 306,39 313,37 320,36 327,35 334,36 341,37 348,36 356,38 363,36 370,34 377,32 384,31 391,29 398,25 405,24 412,21 420,20 427,18 434,17 441,15 448,14 455,12 462,12 469,11 476,10 484,8 491,10 498,12 505,13 512,14 519,15 526,18 533,20 540,21 548,22 555,22 562,21 569,20 576,19 583,18 590,17 597,15 604,14 612,12 619,11 626,10 633,9 640,8"
                          }
                          stroke={"#86dc57"}
                          strokeLinejoin={"round"}
                          strokeWidth={"1.5"}
                          vectorEffect={"non-scaling-stroke"}
                        />
                      </svg>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0px, 1fr))",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Max drawdown"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"3.4%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Time in market"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"88%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Standard"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"20% buffer"}</span>
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      fontSize: "12px",
                      color: "var(--ink-3)",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "999px",
                          background: "var(--live)",
                        }}
                      />
                      {"Phoenix · owner is your wallet"}
                    </span>
                    <span className={"fl-num"}>{"Min 50 USDC"}</span>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <a
                      className={"fl-btn fl-btn--secondary fl-btn--lg"}
                      href={"/strategies/neutral-carry"}
                      style={{ textDecoration: "none" }}
                    >
                      {"Details"}
                    </a>
                    <a
                      className={"fl-btn fl-btn--primary fl-btn--lg"}
                      href={"/hire/fund"}
                      style={{ flex: "1 1 0%", textDecoration: "none" }}
                    >
                      {"Hire Now"}
                    </a>
                  </div>
                </article>
                <article className={"sol-mcard"}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{ display: "flex", gap: "12px", minWidth: "0px" }}
                    >
                      <span
                        className={"fl-card__glyph"}
                        style={{
                          width: "36px",
                          height: "36px",
                          color: "var(--cat-lp)",
                          borderColor: "var(--cat-lp)",
                          background: "var(--cat-lp-tint)",
                        }}
                      >
                        <svg
                          aria-hidden={"true"}
                          fill={"none"}
                          height={"20"}
                          stroke={"currentColor"}
                          strokeLinecap={"round"}
                          strokeLinejoin={"round"}
                          strokeWidth={"1.75"}
                          viewBox={"0 0 24 24"}
                          width={"20"}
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
                          gap: "7px",
                          minWidth: "0px",
                        }}
                      >
                        <span
                          style={{
                            font: "600 15px/1.2 var(--font-sans)",
                            letterSpacing: "-0.01em",
                          }}
                        >
                          <span>{"ETH Neutral Carry"}</span>
                        </span>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "5px",
                          }}
                        >
                          <span
                            className={"sol-tag"}
                            style={{
                              color: "var(--cat-lp)",
                              background: "var(--cat-lp-tint)",
                            }}
                          >
                            <span>{"Arbitrage"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ color: "var(--ink-2)" }}
                          >
                            <span>{"Delta-neutral"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            <span>{"1x"}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-3)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <span>{"ETH"}</span>
                      {"-PERP"}
                    </span>
                  </div>
                  <div style={{ height: "1px", background: "var(--line-1)" }} />
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(0px, 1fr) 132px",
                      gap: "12px",
                      alignItems: "end",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "7px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "12px",
                          color: "var(--ink-3)",
                        }}
                      >
                        <span>{"Backtest 2026 so far"}</span>
                      </span>
                      <span
                        style={{
                          font: "600 26px/1 var(--font-mono)",
                          letterSpacing: "-0.01em",
                          color: "var(--profit)",
                        }}
                      >
                        <span>{"+2.9%"}</span>
                      </span>
                      <span
                        style={{
                          font: "400 12px/1.35 var(--font-mono)",
                          color: "var(--ink-2)",
                        }}
                      >
                        <span>{"2025 +5.3% · 2024 +21.0%"}</span>
                      </span>
                    </div>
                    <div style={{ position: "relative", height: "60px" }}>
                      <svg
                        aria-hidden={"true"}
                        preserveAspectRatio={"none"}
                        style={{
                          display: "block",
                          width: "100%",
                          height: "60px",
                        }}
                        viewBox={"0 0 640 150"}
                      >
                        <polygon
                          fill={"rgb(134 220 87 / 0.10)"}
                          points={
                            "0,142 7,142 14,142 21,140 28,135 36,133 43,133 50,133 57,133 64,132 71,131 78,130 85,130 92,124 100,121 107,115 114,109 121,105 128,102 135,101 142,98 149,90 156,85 164,80 171,79 178,78 185,76 192,72 199,68 206,66 213,65 220,63 228,64 235,63 242,64 249,63 256,62 263,60 270,58 277,52 284,45 292,42 299,40 306,38 313,37 320,36 327,36 334,36 341,37 348,37 356,37 363,36 370,34 377,33 384,33 391,32 398,27 405,26 412,24 420,23 427,22 434,20 441,26 448,25 455,24 462,23 469,21 476,20 484,19 491,18 498,19 505,18 512,19 519,19 526,19 533,20 540,19 548,18 555,18 562,18 569,19 576,17 583,16 590,15 597,14 604,12 612,10 619,10 626,9 633,8 640,9 640,150 0,150"
                          }
                        />
                        <polyline
                          fill={"none"}
                          points={
                            "0,142 7,142 14,142 21,140 28,135 36,133 43,133 50,133 57,133 64,132 71,131 78,130 85,130 92,124 100,121 107,115 114,109 121,105 128,102 135,101 142,98 149,90 156,85 164,80 171,79 178,78 185,76 192,72 199,68 206,66 213,65 220,63 228,64 235,63 242,64 249,63 256,62 263,60 270,58 277,52 284,45 292,42 299,40 306,38 313,37 320,36 327,36 334,36 341,37 348,37 356,37 363,36 370,34 377,33 384,33 391,32 398,27 405,26 412,24 420,23 427,22 434,20 441,26 448,25 455,24 462,23 469,21 476,20 484,19 491,18 498,19 505,18 512,19 519,19 526,19 533,20 540,19 548,18 555,18 562,18 569,19 576,17 583,16 590,15 597,14 604,12 612,10 619,10 626,9 633,8 640,9"
                          }
                          stroke={"#86dc57"}
                          strokeLinejoin={"round"}
                          strokeWidth={"1.5"}
                          vectorEffect={"non-scaling-stroke"}
                        />
                      </svg>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0px, 1fr))",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Max drawdown"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"1.5%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Time in market"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"85%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Conservative"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"30% buffer"}</span>
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      fontSize: "12px",
                      color: "var(--ink-3)",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "999px",
                          background: "var(--live)",
                        }}
                      />
                      {"Phoenix · owner is your wallet"}
                    </span>
                    <span className={"fl-num"}>{"Min 50 USDC"}</span>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <a
                      className={"fl-btn fl-btn--secondary fl-btn--lg"}
                      href={"/strategies/neutral-carry"}
                      style={{ textDecoration: "none" }}
                    >
                      {"Details"}
                    </a>
                    <a
                      className={"fl-btn fl-btn--primary fl-btn--lg"}
                      href={"/hire/fund"}
                      style={{ flex: "1 1 0%", textDecoration: "none" }}
                    >
                      {"Hire Now"}
                    </a>
                  </div>
                </article>
                <article className={"sol-mcard"}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{ display: "flex", gap: "12px", minWidth: "0px" }}
                    >
                      <span
                        className={"fl-card__glyph"}
                        style={{
                          width: "36px",
                          height: "36px",
                          color: "var(--cat-lp)",
                          borderColor: "var(--cat-lp)",
                          background: "var(--cat-lp-tint)",
                        }}
                      >
                        <svg
                          aria-hidden={"true"}
                          fill={"none"}
                          height={"20"}
                          stroke={"currentColor"}
                          strokeLinecap={"round"}
                          strokeLinejoin={"round"}
                          strokeWidth={"1.75"}
                          viewBox={"0 0 24 24"}
                          width={"20"}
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
                          gap: "7px",
                          minWidth: "0px",
                        }}
                      >
                        <span
                          style={{
                            font: "600 15px/1.2 var(--font-sans)",
                            letterSpacing: "-0.01em",
                          }}
                        >
                          <span>{"HYPE Neutral Carry"}</span>
                        </span>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "5px",
                          }}
                        >
                          <span
                            className={"sol-tag"}
                            style={{
                              color: "var(--cat-lp)",
                              background: "var(--cat-lp-tint)",
                            }}
                          >
                            <span>{"Arbitrage"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ color: "var(--ink-2)" }}
                          >
                            <span>{"Delta-neutral"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            <span>{"1x"}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-3)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <span>{"HYPE"}</span>
                      {"-PERP"}
                    </span>
                  </div>
                  <div style={{ height: "1px", background: "var(--line-1)" }} />
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(0px, 1fr) 132px",
                      gap: "12px",
                      alignItems: "end",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "7px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "12px",
                          color: "var(--ink-3)",
                        }}
                      >
                        <span>{"Backtest 2026 so far"}</span>
                      </span>
                      <span
                        style={{
                          font: "600 26px/1 var(--font-mono)",
                          letterSpacing: "-0.01em",
                          color: "var(--profit)",
                        }}
                      >
                        <span>{"+4.0%"}</span>
                      </span>
                      <span
                        style={{
                          font: "400 12px/1.35 var(--font-mono)",
                          color: "var(--ink-2)",
                        }}
                      >
                        <span>{"2025 +8.2% · 2024 +4.4%"}</span>
                      </span>
                    </div>
                    <div style={{ position: "relative", height: "60px" }}>
                      <svg
                        aria-hidden={"true"}
                        preserveAspectRatio={"none"}
                        style={{
                          display: "block",
                          width: "100%",
                          height: "60px",
                        }}
                        viewBox={"0 0 640 150"}
                      >
                        <polygon
                          fill={"rgb(134 220 87 / 0.10)"}
                          points={
                            "0,141 7,142 14,128 21,116 28,108 36,103 43,93 50,87 57,84 64,81 71,78 78,74 85,71 92,70 100,68 107,64 114,64 121,64 128,62 135,61 142,56 149,53 156,47 164,44 171,40 178,39 185,37 192,36 199,30 206,27 213,24 220,23 228,21 235,19 242,17 249,17 256,15 263,11 270,8 277,75 284,74 292,72 299,71 306,70 313,68 320,67 327,66 334,65 341,64 348,62 356,61 363,60 370,60 377,59 384,58 391,57 398,61 405,63 412,69 420,68 427,67 434,66 441,66 448,66 455,64 462,64 469,64 476,63 484,61 491,61 498,60 505,59 512,57 519,56 526,55 533,54 540,53 548,52 555,50 562,48 569,48 576,47 583,46 590,44 597,44 604,43 612,41 619,39 626,38 633,37 640,36 640,150 0,150"
                          }
                        />
                        <polyline
                          fill={"none"}
                          points={
                            "0,141 7,142 14,128 21,116 28,108 36,103 43,93 50,87 57,84 64,81 71,78 78,74 85,71 92,70 100,68 107,64 114,64 121,64 128,62 135,61 142,56 149,53 156,47 164,44 171,40 178,39 185,37 192,36 199,30 206,27 213,24 220,23 228,21 235,19 242,17 249,17 256,15 263,11 270,8 277,75 284,74 292,72 299,71 306,70 313,68 320,67 327,66 334,65 341,64 348,62 356,61 363,60 370,60 377,59 384,58 391,57 398,61 405,63 412,69 420,68 427,67 434,66 441,66 448,66 455,64 462,64 469,64 476,63 484,61 491,61 498,60 505,59 512,57 519,56 526,55 533,54 540,53 548,52 555,50 562,48 569,48 576,47 583,46 590,44 597,44 604,43 612,41 619,39 626,38 633,37 640,36"
                          }
                          stroke={"#86dc57"}
                          strokeLinejoin={"round"}
                          strokeWidth={"1.5"}
                          vectorEffect={"non-scaling-stroke"}
                        />
                      </svg>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0px, 1fr))",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Max drawdown"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"9.2%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Time in market"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"98%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Conservative"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"35% buffer"}</span>
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      fontSize: "12px",
                      color: "var(--ink-3)",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "999px",
                          background: "var(--live)",
                        }}
                      />
                      {"Phoenix · owner is your wallet"}
                    </span>
                    <span className={"fl-num"}>{"Min 50 USDC"}</span>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <a
                      className={"fl-btn fl-btn--secondary fl-btn--lg"}
                      href={"/strategies/neutral-carry"}
                      style={{ textDecoration: "none" }}
                    >
                      {"Details"}
                    </a>
                    <a
                      className={"fl-btn fl-btn--primary fl-btn--lg"}
                      href={"/hire/fund"}
                      style={{ flex: "1 1 0%", textDecoration: "none" }}
                    >
                      {"Hire Now"}
                    </a>
                  </div>
                </article>
                <article className={"sol-mcard"}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{ display: "flex", gap: "12px", minWidth: "0px" }}
                    >
                      <span
                        className={"fl-card__glyph"}
                        style={{
                          width: "36px",
                          height: "36px",
                          color: "var(--cat-grid)",
                          borderColor: "var(--cat-grid)",
                          background: "var(--cat-grid-tint)",
                        }}
                      >
                        <svg
                          aria-hidden={"true"}
                          fill={"none"}
                          height={"20"}
                          stroke={"currentColor"}
                          strokeLinecap={"round"}
                          strokeLinejoin={"round"}
                          strokeWidth={"1.75"}
                          viewBox={"0 0 24 24"}
                          width={"20"}
                        >
                          <path d={"M4.9 6.6h14.2"} />
                          <path d={"M4.9 17.4h14.2"} />
                          <path d={"M6.1 13.6 10.1 9.6 13.8 13.3 17.7 9.6"} />
                        </svg>
                      </span>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "7px",
                          minWidth: "0px",
                        }}
                      >
                        <span
                          style={{
                            font: "600 15px/1.2 var(--font-sans)",
                            letterSpacing: "-0.01em",
                          }}
                        >
                          <span>{"SOL Grid, 45 days"}</span>
                        </span>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "5px",
                          }}
                        >
                          <span
                            className={"sol-tag"}
                            style={{
                              color: "var(--cat-grid)",
                              background: "var(--cat-grid-tint)",
                            }}
                          >
                            <span>{"Grid"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ color: "var(--ink-2)" }}
                          >
                            <span>{"Neutral"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            <span>{"1x"}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-3)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <span>{"SOL"}</span>
                      {"-PERP"}
                    </span>
                  </div>
                  <div style={{ height: "1px", background: "var(--line-1)" }} />
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(0px, 1fr) 132px",
                      gap: "12px",
                      alignItems: "end",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "7px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "12px",
                          color: "var(--ink-3)",
                        }}
                      >
                        <span>{"Runs that ended in profit"}</span>
                      </span>
                      <span
                        style={{
                          font: "600 26px/1 var(--font-mono)",
                          letterSpacing: "-0.01em",
                          color: "var(--ink-1)",
                        }}
                      >
                        <span>{"51%"}</span>
                      </span>
                      <span
                        style={{
                          font: "400 12px/1.35 var(--font-mono)",
                          color: "var(--ink-2)",
                        }}
                      >
                        <span>{"Median +0.4% · worst 10% -18.0%"}</span>
                      </span>
                    </div>
                    <div style={{ position: "relative", height: "60px" }}>
                      <div
                        style={{
                          position: "absolute",
                          left: "6px",
                          right: "6px",
                          top: "28px",
                          height: "2px",
                          borderRadius: "2px",
                          background: "var(--line-2)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "6px",
                          width: "60%",
                          top: "28px",
                          height: "2px",
                          background: "rgba(229, 72, 77, 0.5)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "0px",
                          top: "23px",
                          width: "12px",
                          height: "12px",
                          borderRadius: "999px",
                          background: "var(--loss)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "34%",
                          top: "23px",
                          width: "12px",
                          height: "12px",
                          borderRadius: "999px",
                          border: "2px solid var(--loss)",
                          background: "var(--raised)",
                          boxSizing: "border-box",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "78%",
                          top: "23px",
                          width: "12px",
                          height: "12px",
                          borderRadius: "999px",
                          background: "var(--ink-1)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "0px",
                          right: "0px",
                          bottom: "0px",
                          display: "flex",
                          justifyContent: "space-between",
                          font: "400 10px/1 var(--font-mono)",
                          color: "var(--ink-3)",
                        }}
                      >
                        <span>{"WORST"}</span>
                        <span>{"MEDIAN"}</span>
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0px, 1fr))",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Range"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"±25%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Levels"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"59"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Stop"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"2 steps out"}</span>
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      fontSize: "12px",
                      color: "var(--ink-3)",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "999px",
                          background: "var(--live)",
                        }}
                      />
                      {"Phoenix · owner is your wallet"}
                    </span>
                    <span className={"fl-num"}>{"Min 50 USDC"}</span>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <a
                      className={"fl-btn fl-btn--secondary fl-btn--lg"}
                      href={"/deploy/grid"}
                      style={{ textDecoration: "none" }}
                    >
                      {"Details"}
                    </a>
                    <a
                      className={"fl-btn fl-btn--primary fl-btn--lg"}
                      href={"/deploy/grid"}
                      style={{ flex: "1 1 0%", textDecoration: "none" }}
                    >
                      {"Hire Now"}
                    </a>
                  </div>
                </article>
                <article className={"sol-mcard"}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{ display: "flex", gap: "12px", minWidth: "0px" }}
                    >
                      <span
                        className={"fl-card__glyph"}
                        style={{
                          width: "36px",
                          height: "36px",
                          color: "var(--cat-health)",
                          borderColor: "var(--cat-health)",
                          background: "var(--cat-health-tint)",
                        }}
                      >
                        <svg
                          aria-hidden={"true"}
                          fill={"none"}
                          height={"20"}
                          stroke={"currentColor"}
                          strokeLinecap={"round"}
                          strokeLinejoin={"round"}
                          strokeWidth={"1.75"}
                          viewBox={"0 0 24 24"}
                          width={"20"}
                        >
                          <path d={"M20 12a8 8 0 1 1-2.6-5.9"} />
                          <path d={"M20 4.2V9h-4.8"} />
                        </svg>
                      </span>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "7px",
                          minWidth: "0px",
                        }}
                      >
                        <span
                          style={{
                            font: "600 15px/1.2 var(--font-sans)",
                            letterSpacing: "-0.01em",
                          }}
                        >
                          <span>{"SOL Regime Switch"}</span>
                        </span>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "5px",
                          }}
                        >
                          <span
                            className={"sol-tag"}
                            style={{
                              color: "var(--cat-health)",
                              background: "var(--cat-health-tint)",
                            }}
                          >
                            <span>{"Regime"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ color: "var(--ink-2)" }}
                          >
                            <span>{"Auto switch"}</span>
                          </span>
                          <span
                            className={"sol-tag"}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            <span>{"1x"}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-3)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <span>{"SOL"}</span>
                      {"-PERP"}
                    </span>
                  </div>
                  <div style={{ height: "1px", background: "var(--line-1)" }} />
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(0px, 1fr) 132px",
                      gap: "12px",
                      alignItems: "end",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "7px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "12px",
                          color: "var(--ink-3)",
                        }}
                      >
                        <span>{"Backtest 2026 so far"}</span>
                      </span>
                      <span
                        style={{
                          font: "600 26px/1 var(--font-mono)",
                          letterSpacing: "-0.01em",
                          color: "var(--profit)",
                        }}
                      >
                        <span>{"+3.2%"}</span>
                      </span>
                      <span
                        style={{
                          font: "400 12px/1.35 var(--font-mono)",
                          color: "var(--ink-2)",
                        }}
                      >
                        <span>{"2025 -2.6% · below carry alone"}</span>
                      </span>
                    </div>
                    <div style={{ position: "relative", height: "60px" }}>
                      <div
                        style={{
                          position: "absolute",
                          inset: "0px",
                          display: "flex",
                          gap: "4px",
                        }}
                      >
                        <div style={{ position: "relative", flex: "1 1 0%" }}>
                          <div
                            style={{
                              position: "absolute",
                              left: "2px",
                              right: "2px",
                              borderRadius: "2px",
                              bottom: "18px",
                              background: "rgba(47, 212, 140, 0.7)",
                              height: "20px",
                            }}
                          />
                        </div>
                        <div style={{ position: "relative", flex: "1 1 0%" }}>
                          <div
                            style={{
                              position: "absolute",
                              left: "2px",
                              right: "2px",
                              borderRadius: "2px",
                              bottom: "18px",
                              background: "rgba(47, 212, 140, 0.7)",
                              height: "38px",
                            }}
                          />
                        </div>
                        <div style={{ position: "relative", flex: "1 1 0%" }}>
                          <div
                            style={{
                              position: "absolute",
                              left: "2px",
                              right: "2px",
                              borderRadius: "2px",
                              top: "42px",
                              background: "rgba(229, 72, 77, 0.7)",
                              height: "6px",
                            }}
                          />
                        </div>
                        <div style={{ position: "relative", flex: "1 1 0%" }}>
                          <div
                            style={{
                              position: "absolute",
                              left: "2px",
                              right: "2px",
                              borderRadius: "2px",
                              bottom: "18px",
                              background: "rgba(47, 212, 140, 0.7)",
                              height: "7px",
                            }}
                          />
                        </div>
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          left: "0px",
                          right: "0px",
                          top: "41px",
                          height: "1px",
                          background: "var(--line-2)",
                        }}
                      />
                    </div>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0px, 1fr))",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Grid / carry / flat"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"31/47/22%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Max drawdown"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"6.9%"}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "5px",
                        minWidth: "0px",
                      }}
                    >
                      <span
                        className={"sol-dotted"}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: "11px",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"Switch rule"}</span>
                      </span>
                      <span
                        style={{
                          font: "500 13px/1.2 var(--font-mono)",
                          color: "var(--ink-1)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span>{"ADX 4h"}</span>
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      fontSize: "12px",
                      color: "var(--ink-3)",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "999px",
                          background: "var(--live)",
                        }}
                      />
                      {"Phoenix · owner is your wallet"}
                    </span>
                    <span className={"fl-num"}>{"Min 50 USDC"}</span>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <a
                      className={"fl-btn fl-btn--secondary fl-btn--lg"}
                      href={"/strategies/neutral-carry"}
                      style={{ textDecoration: "none" }}
                    >
                      {"Details"}
                    </a>
                    <a
                      className={"fl-btn fl-btn--primary fl-btn--lg"}
                      href={"/hire/fund"}
                      style={{ flex: "1 1 0%", textDecoration: "none" }}
                    >
                      {"Hire Now"}
                    </a>
                  </div>
                </article>
                <SolFuturesDcaCard />
                <BtcFuturesDcaDipsCard />
                <EthFuturesDcaShortCard />
              </div>
              <p
                style={{
                  margin: "28px 0px 0px",
                  fontSize: "12px",
                  lineHeight: "1.5",
                  color: "var(--ink-3)",
                  maxWidth: "80ch",
                }}
              >
                {
                  "Backtest figures use Hyperliquid funding as a long-history proxy and are shown by year; they are not expected returns. Grid shows a spread of past outcomes with its stop rule. Futures DCA has no backtest yet. Funding can fall or turn negative."
                }
              </p>
            </div>
          </main>
        </div>
        <AskSigmaButton
          context={{ page: "home" }}
          className="fl-btn fl-btn--secondary fl-btn--lg"
          label="Ask Sigma"
          style={{
            position: "fixed",
            right: "24px",
            bottom: "56px",
            zIndex: "50",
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
