import { MarketStrip } from "../../../components/MarketStrip";
import { OrderBook } from "../../../components/OrderBook";
import { PriceChart } from "../../../components/PriceChart";
import { PriceTicker } from "../../../components/PriceTicker";
import { ScreenButton } from "../../../components/ScreenButton";
import { TradeHeader } from "../../../components/TradeHeader";
export const metadata = { title: "4lpha SOL: Trade: AI Copilot, Fast mode" };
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
        <TradeHeader />
        <MarketStrip />
        <div className={"sol-term"} style={{ flex: "1 1 0%" }}>
          <PriceChart />
          <OrderBook />
          <aside
            aria-label={"Copilot and order entry"}
            className={"sol-term__side"}
            style={{
              display: "flex",
              flexDirection: "column",
              minWidth: "0px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "8px",
                padding: "12px 16px",
                borderBottom: "1px solid var(--line-1)",
              }}
            >
              <div
                style={{ display: "flex", flexDirection: "column", gap: "4px" }}
              >
                <span style={{ font: "500 13px/1 var(--font-sans)" }}>
                  {"Your Phoenix account"}
                </span>
                <span
                  style={{
                    font: "400 11px/1 var(--font-mono)",
                    color: "var(--ink-3)",
                  }}
                >
                  {"EQUITY "}
                  <span>{"120.00"}</span>
                  {" · AVAILABLE "}
                  <span>{"120.00"}</span>
                </span>
              </div>
              <button
                className={"fl-btn fl-btn--secondary fl-btn--sm"}
                type={"button"}
              >
                {"Deposit"}
              </button>
            </div>
            <div
              style={{
                display: "flex",
                gap: "20px",
                padding: "0px 16px",
                borderBottom: "1px solid var(--line-1)",
              }}
            >
              <button className={"sol-tab sol-tab--on"} type={"button"}>
                {"AI Copilot"}
              </button>
              <ScreenButton
                className={"sol-tab"}
                destination={"/trade/sol/manual"}
                type={"button"}
              >
                {"Manual"}
              </ScreenButton>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                padding: "16px",
                flex: "1 1 0%",
              }}
            >
              <div
                aria-label={"Copilot mode"}
                className={"fl-seg"}
                role={"radiogroup"}
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}
              >
                <button
                  aria-checked={"true"}
                  className={"fl-seg__opt fl-seg__opt--active"}
                  role={"radio"}
                  style={{ justifyContent: "center" }}
                  type={"button"}
                >
                  {"Fast mode"}
                </button>
                <ScreenButton
                  aria-checked={"false"}
                  className={"fl-seg__opt"}
                  destination={"/chat"}
                  role={"radio"}
                  style={{ justifyContent: "center" }}
                  type={"button"}
                >
                  {"Chat mode"}
                </ScreenButton>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  border: "1px solid var(--line-2)",
                  borderRadius: "10px",
                  background: "var(--surface-sunken)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 14px",
                    borderBottom: "1px solid var(--line-1)",
                  }}
                >
                  <span
                    className={"sol-tag"}
                    style={{
                      color: "var(--profit)",
                      background: "var(--live-tint)",
                    }}
                  >
                    {"LONG"}
                  </span>
                  <span style={{ font: "600 13px/1 var(--font-mono)" }}>
                    {"SOL"}
                  </span>
                  <span
                    style={{
                      marginLeft: "auto",
                      fontSize: "12px",
                      color: "var(--ink-3)",
                    }}
                  >
                    {"Low confidence"}
                  </span>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, minmax(0px, 1fr))",
                    gap: "8px",
                    padding: "12px 14px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                    }}
                  >
                    <span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
                      {"Entry"}
                    </span>
                    <span style={{ font: "600 15px/1 var(--font-mono)" }}>
                      {"70.80"}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                    }}
                  >
                    <span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
                      {"Take profit"}
                    </span>
                    <span
                      style={{
                        font: "600 15px/1 var(--font-mono)",
                        color: "var(--profit)",
                      }}
                    >
                      {"73.40"}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                    }}
                  >
                    <span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
                      {"Stop loss"}
                    </span>
                    <span
                      style={{
                        font: "600 15px/1 var(--font-mono)",
                        color: "var(--loss)",
                      }}
                    >
                      {"69.60"}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px",
                    padding: "0px 14px 12px",
                    font: "400 11px/1.3 var(--font-mono)",
                    color: "var(--ink-3)",
                  }}
                >
                  <span>{"R:R 2.2"}</span>
                  <span>{"INTRADAY"}</span>
                  <span>{"LEVELS: CODE, ATR(14, 1H)"}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    padding: "12px 14px",
                    borderTop: "1px solid var(--line-1)",
                  }}
                >
                  <span className={"fl-eyebrow"}>{"Thesis"}</span>
                  <span style={{ fontSize: "13px", lineHeight: "1.5" }}>
                    {
                      "Price is holding the 70.5 area after a 10% drop and funding is close to flat. A bounce toward 73 is possible; a close below 69.6 cancels the idea."
                    }
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    padding: "12px 14px",
                    borderTop: "1px solid var(--line-1)",
                  }}
                >
                  <span className={"fl-eyebrow"}>{"Risks"}</span>
                  <ul
                    style={{
                      margin: "0px",
                      paddingLeft: "18px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                      fontSize: "13px",
                      lineHeight: "1.45",
                      color: "var(--ink-2)",
                    }}
                  >
                    <li>{"The 4h trend is still down."}</li>
                    <li>{"Asks are heavier than bids near 71.2."}</li>
                    <li>{"A fast drop can skip past the stop price."}</li>
                  </ul>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 14px",
                    borderTop: "1px solid var(--line-1)",
                  }}
                >
                  <ScreenButton
                    className={"fl-btn fl-btn--primary fl-btn--sm"}
                    destination={"/trade/sol/manual"}
                    type={"button"}
                  >
                    {"Use in Manual"}
                  </ScreenButton>
                  <button
                    className={"fl-btn fl-btn--ghost fl-btn--sm"}
                    type={"button"}
                  >
                    {"Dismiss"}
                  </button>
                  <span
                    style={{
                      marginLeft: "auto",
                      fontSize: "11px",
                      color: "var(--ink-3)",
                    }}
                  >
                    {"Not financial advice"}
                  </span>
                </div>
              </div>
              <div style={{ flex: "1 1 0%" }} />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "8px",
                }}
              >
                <div className={"fl-field"}>
                  <label
                    className={"fl-field__label"}
                    htmlFor={"cm"}
                    style={{ fontSize: "11px" }}
                  >
                    {"Margin"}
                  </label>
                  <div className={"fl-input-wrap"}>
                    <input
                      className={"fl-input fl-input--mono"}
                      id={"cm"}
                      style={{ height: "34px", padding: "0px 10px" }}
                      defaultValue={"100"}
                    />
                  </div>
                </div>
                <div className={"fl-field"}>
                  <label
                    className={"fl-field__label"}
                    htmlFor={"cs"}
                    style={{ fontSize: "11px" }}
                  >
                    {"Style"}
                  </label>
                  <div className={"fl-select-wrap"}>
                    <select
                      className={"fl-select"}
                      id={"cs"}
                      style={{ height: "34px", paddingLeft: "10px" }}
                      defaultValue={"Day"}
                    >
                      <option>{"Day"}</option>
                      <option>{"Scalp"}</option>
                      <option>{"Swing"}</option>
                    </select>
                    <svg
                      aria-hidden={"true"}
                      className={"fl-select__chev"}
                      fill={"none"}
                      height={"12"}
                      stroke={"currentColor"}
                      strokeLinecap={"round"}
                      strokeLinejoin={"round"}
                      strokeWidth={"1.75"}
                      viewBox={"0 0 24 24"}
                      width={"12"}
                    >
                      <path d={"M7 10l5 5 5-5"} />
                    </svg>
                  </div>
                </div>
                <div className={"fl-field"}>
                  <label
                    className={"fl-field__label"}
                    htmlFor={"cr"}
                    style={{ fontSize: "11px" }}
                  >
                    {"Risk"}
                  </label>
                  <div className={"fl-select-wrap"}>
                    <select
                      className={"fl-select"}
                      id={"cr"}
                      style={{ height: "34px", paddingLeft: "10px" }}
                      defaultValue={"Careful"}
                    >
                      <option>{"Careful"}</option>
                      <option>{"Balanced"}</option>
                      <option>{"Bold"}</option>
                    </select>
                    <svg
                      aria-hidden={"true"}
                      className={"fl-select__chev"}
                      fill={"none"}
                      height={"12"}
                      stroke={"currentColor"}
                      strokeLinecap={"round"}
                      strokeLinejoin={"round"}
                      strokeWidth={"1.75"}
                      viewBox={"0 0 24 24"}
                      width={"12"}
                    >
                      <path d={"M7 10l5 5 5-5"} />
                    </svg>
                  </div>
                </div>
              </div>
              <button
                className={"fl-btn fl-btn--secondary fl-btn--lg fl-btn--block"}
                type={"button"}
              >
                <span>{"Analyze SOL"}</span>
              </button>
              <span
                style={{
                  textAlign: "center",
                  fontSize: "11px",
                  color: "var(--ink-3)",
                }}
              >
                {"Generates an analysis only. No order will be placed."}
              </span>
            </div>
          </aside>
        </div>
        <section
          aria-label={"Account activity"}
          style={{ borderTop: "1px solid var(--line-1)" }}
        >
          <div
            style={{
              display: "flex",
              gap: "22px",
              padding: "0px 20px",
              borderBottom: "1px solid var(--line-1)",
              overflowX: "auto",
            }}
          >
            <button className={"sol-tab sol-tab--on"} type={"button"}>
              <span>{"Positions"}</span>
            </button>
            <button className={"sol-tab"} type={"button"}>
              <span>{"Open orders"}</span>
            </button>
            <button className={"sol-tab"} type={"button"}>
              <span>{"Trade history"}</span>
            </button>
            <button className={"sol-tab"} type={"button"}>
              <span>{"Funding history"}</span>
            </button>
            <button className={"sol-tab"} type={"button"}>
              <span>{"Order history"}</span>
            </button>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              height: "110px",
              fontSize: "13px",
              color: "var(--ink-3)",
            }}
          >
            <svg
              aria-hidden={"true"}
              fill={"none"}
              height={"16"}
              stroke={"currentColor"}
              strokeLinecap={"round"}
              strokeLinejoin={"round"}
              strokeWidth={"1.75"}
              viewBox={"0 0 24 24"}
              width={"16"}
            >
              <circle
                cx={"4.6"}
                cy={"7"}
                fill={"currentColor"}
                r={"1.2"}
                stroke={"none"}
              />
              <circle
                cx={"4.6"}
                cy={"12"}
                fill={"currentColor"}
                r={"1.2"}
                stroke={"none"}
              />
              <circle
                cx={"4.6"}
                cy={"17"}
                fill={"currentColor"}
                r={"1.2"}
                stroke={"none"}
              />
              <path d={"M8.2 7h12M8.2 12h9M8.2 17h11"} />
            </svg>
            <span>{"No open positions in your Phoenix account."}</span>
          </div>
        </section>
        <PriceTicker />
      </div>
    </>
  );
}
