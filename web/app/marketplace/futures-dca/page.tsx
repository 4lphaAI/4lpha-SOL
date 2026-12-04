import { BtcFuturesDcaDipsCard } from "../../../components/BtcFuturesDcaDipsCard";
import { EthFuturesDcaShortCard } from "../../../components/EthFuturesDcaShortCard";
import { MarketplaceHeader } from "../../../components/MarketplaceHeader";
import { PriceTicker } from "../../../components/PriceTicker";
import { ScreenButton } from "../../../components/ScreenButton";
import { SolFuturesDcaCard } from "../../../components/SolFuturesDcaCard";
export const metadata = {
  title: "4lpha SOL: Marketplace, filtered to Futures DCA",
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
                <ScreenButton
                  className={"fl-chip"}
                  destination={"/"}
                  type={"button"}
                >
                  <span>
                    <span>{"All"}</span>
                  </span>
                  <span className={"fl-chip__count"}>
                    <span>{"9"}</span>
                  </span>
                </ScreenButton>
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
                <button className={"fl-chip fl-chip--active"} type={"button"}>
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
                </button>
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
        <PriceTicker />
      </div>
    </>
  );
}
