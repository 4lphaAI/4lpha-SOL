import { PriceTicker } from "../../../components/PriceTicker";
export const metadata = { title: "4lpha SOL: Configure Grid" };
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
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                height: "34px",
                padding: "0px 12px",
                border: "1px solid var(--line-2)",
                borderRadius: "6px",
                background: "var(--raised)",
                font: "var(--type-metric-sm)",
              }}
            >
              <img
                src={"/assets/solflare.svg"}
                alt={""}
                width={"14"}
                height={"14"}
                style={{ objectFit: "contain", flexShrink: "0" }}
              />
              {"7xKX…gAsU"}
            </span>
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
            <span style={{ color: "var(--ink-1)" }}>{"Configure Grid"}</span>
          </nav>
          <section style={{ display: "flex", gap: "16px", marginTop: "20px" }}>
            <span
              className={"fl-card__glyph"}
              style={{
                width: "48px",
                height: "48px",
                color: "var(--cat-grid)",
                borderColor: "var(--cat-grid)",
                background: "var(--cat-grid-tint)",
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
                <path d={"M4.9 6.6h14.2"} />
                <path d={"M4.9 17.4h14.2"} />
                <path d={"M6.1 13.6 10.1 9.6 13.8 13.3 17.7 9.6"} />
              </svg>
            </span>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "6px" }}
            >
              <h1
                style={{
                  margin: "0px",
                  font: "600 28px/1.15 var(--font-sans)",
                  letterSpacing: "-0.02em",
                }}
              >
                {"Configure Grid"}
              </h1>
              <p
                style={{
                  margin: "0px",
                  maxWidth: "64ch",
                  fontSize: "14px",
                  lineHeight: "1.5",
                  color: "var(--ink-2)",
                }}
              >
                {
                  "You set the range. The agent places buy and sell orders inside it, refills them on every fill, and stops if price leaves it."
                }
              </p>
            </div>
          </section>
          <div className={"sol-cols"} style={{ marginTop: "28px" }}>
            <section className={"sol-panel"}>
              <div className={"sol-panel__head"}>
                <span className={"fl-chart__title"}>{"Settings"}</span>
                <span className={"fl-eyebrow"}>{"Locked while running"}</span>
              </div>
              <div
                className={"sol-panel__body"}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "22px",
                }}
              >
                <div style={{ display: "flex", flexWrap: "wrap", gap: "22px" }}>
                  <div className={"fl-field"}>
                    <span className={"fl-field__label"}>{"Market"}</span>
                    <div
                      aria-label={"Market"}
                      className={"fl-seg"}
                      role={"radiogroup"}
                    >
                      <button
                        aria-checked={"true"}
                        className={"fl-seg__opt fl-seg__opt--active"}
                        role={"radio"}
                        style={{ fontFamily: "var(--font-mono)" }}
                        type={"button"}
                      >
                        {"SOL"}
                      </button>
                      <button
                        aria-checked={"false"}
                        className={"fl-seg__opt"}
                        role={"radio"}
                        style={{ fontFamily: "var(--font-mono)" }}
                        type={"button"}
                      >
                        {"BTC"}
                      </button>
                      <button
                        aria-checked={"false"}
                        className={"fl-seg__opt"}
                        role={"radio"}
                        style={{ fontFamily: "var(--font-mono)" }}
                        type={"button"}
                      >
                        {"ETH"}
                      </button>
                      <button
                        aria-checked={"false"}
                        className={"fl-seg__opt"}
                        role={"radio"}
                        style={{ fontFamily: "var(--font-mono)" }}
                        type={"button"}
                      >
                        {"HYPE"}
                      </button>
                    </div>
                  </div>
                  <div className={"fl-field"}>
                    <span className={"fl-field__label"}>{"Range preset"}</span>
                    <div
                      aria-label={"Range preset"}
                      className={"fl-seg"}
                      role={"radiogroup"}
                    >
                      <button
                        aria-checked={"false"}
                        className={"fl-seg__opt"}
                        role={"radio"}
                        type={"button"}
                      >
                        <span>{"14 days, ±8%"}</span>
                      </button>
                      <button
                        aria-checked={"true"}
                        className={"fl-seg__opt fl-seg__opt--active"}
                        role={"radio"}
                        type={"button"}
                      >
                        <span>{"45 days, ±25%"}</span>
                      </button>
                      <button
                        aria-checked={"false"}
                        className={"fl-seg__opt"}
                        role={"radio"}
                        type={"button"}
                      >
                        <span>{"120 days, ±37%"}</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    padding: "16px",
                    border: "1px solid var(--line-1)",
                    borderRadius: "10px",
                    background: "var(--surface-sunken)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      font: "400 11px/1 var(--font-mono)",
                      color: "var(--ink-3)",
                    }}
                  >
                    <span>
                      {"STOP "}
                      <span>{"52.10"}</span>
                    </span>
                    <span>{"MARK 71.06"}</span>
                    <span>
                      {"STOP "}
                      <span>{"90.03"}</span>
                    </span>
                  </div>
                  <div style={{ position: "relative", height: "34px" }}>
                    <div
                      style={{
                        position: "absolute",
                        left: "0px",
                        right: "0px",
                        top: "16px",
                        height: "1px",
                        background: "var(--line-2)",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "8px",
                        height: "18px",
                        left: "29%",
                        width: "42%",
                        borderRadius: "4px",
                        background: "oklch(0.72 0.09 205 / 0.16)",
                        border: "1px solid oklch(0.72 0.09 205 / 0.6)",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: "50%",
                        top: "4px",
                        width: "2px",
                        height: "26px",
                        marginLeft: "-1px",
                        borderRadius: "2px",
                        background: "var(--brand)",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "6px",
                        width: "2px",
                        height: "22px",
                        borderRadius: "2px",
                        background: "var(--danger)",
                        left: "26%",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "6px",
                        width: "2px",
                        height: "22px",
                        borderRadius: "2px",
                        background: "var(--danger)",
                        left: "74%",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "12px",
                      color: "var(--ink-3)",
                    }}
                  >
                    <span>{"Buys below the price"}</span>
                    <span>{"Sells above the price"}</span>
                  </div>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0px, 1fr))",
                    gap: "16px",
                  }}
                >
                  <div className={"fl-field"}>
                    <label className={"fl-field__label"} htmlFor={"lo"}>
                      {"Lower price"}
                    </label>
                    <div className={"fl-input-wrap"}>
                      <input
                        className={
                          "fl-input fl-input--mono fl-input--with-suffix"
                        }
                        id={"lo"}
                        defaultValue={"53.30"}
                      />
                      <span
                        className={"fl-input__affix fl-input__affix--suffix"}
                      >
                        {"USDC"}
                      </span>
                    </div>
                  </div>
                  <div className={"fl-field"}>
                    <label className={"fl-field__label"} htmlFor={"hi"}>
                      {"Upper price"}
                    </label>
                    <div className={"fl-input-wrap"}>
                      <input
                        className={
                          "fl-input fl-input--mono fl-input--with-suffix"
                        }
                        id={"hi"}
                        defaultValue={"88.83"}
                      />
                      <span
                        className={"fl-input__affix fl-input__affix--suffix"}
                      >
                        {"USDC"}
                      </span>
                    </div>
                  </div>
                  <div className={"fl-field"}>
                    <label className={"fl-field__label"} htmlFor={"lv"}>
                      {"Levels"}
                    </label>
                    <input
                      className={"fl-input fl-input--mono"}
                      id={"lv"}
                      defaultValue={"59"}
                    />
                    <span className={"fl-field__hint"}>
                      {"One step is about "}
                      <span>{"0.60 USDC (0.8%)"}</span>
                      {"."}
                    </span>
                  </div>
                  <div className={"fl-field"}>
                    <label className={"fl-field__label"} htmlFor={"am"}>
                      {"Amount"}
                    </label>
                    <div className={"fl-input-wrap"}>
                      <input
                        className={
                          "fl-input fl-input--mono fl-input--with-suffix"
                        }
                        id={"am"}
                        defaultValue={"100"}
                      />
                      <span
                        className={"fl-input__affix fl-input__affix--suffix"}
                      >
                        {"USDC"}
                      </span>
                    </div>
                    <span className={"fl-field__hint"}>
                      {"In your wallet: 250.00 USDC. Min 50."}
                    </span>
                  </div>
                </div>
                <div className={"fl-field"}>
                  <span className={"fl-field__label"}>{"Leverage cap"}</span>
                  <div
                    aria-label={"Leverage cap"}
                    className={"fl-seg"}
                    role={"radiogroup"}
                    style={{ alignSelf: "flex-start" }}
                  >
                    <button
                      aria-checked={"true"}
                      className={"fl-seg__opt fl-seg__opt--active"}
                      role={"radio"}
                      style={{ fontFamily: "var(--font-mono)" }}
                      type={"button"}
                    >
                      <span>{"1x"}</span>
                    </button>
                    <button
                      aria-checked={"false"}
                      className={"fl-seg__opt"}
                      role={"radio"}
                      style={{ fontFamily: "var(--font-mono)" }}
                      type={"button"}
                    >
                      <span>{"2x"}</span>
                    </button>
                    <button
                      aria-checked={"false"}
                      className={"fl-seg__opt"}
                      role={"radio"}
                      style={{ fontFamily: "var(--font-mono)" }}
                      type={"button"}
                    >
                      <span>{"3x"}</span>
                    </button>
                  </div>
                  <span className={"fl-field__hint"}>
                    <span>
                      {
                        "No borrowing beyond your deposit. The backtest above uses 1x."
                      }
                    </span>
                  </span>
                </div>
                <div className={"fl-check fl-check--locked"}>
                  <span className={"fl-check__box"}>
                    <svg
                      aria-hidden={"true"}
                      fill={"none"}
                      height={"12"}
                      stroke={"currentColor"}
                      strokeLinecap={"round"}
                      strokeLinejoin={"round"}
                      strokeWidth={"2.4"}
                      viewBox={"0 0 24 24"}
                      width={"12"}
                    >
                      <path d={"M6.5 12.5l3.5 3.5 7.5-8"} />
                    </svg>
                  </span>
                  <span
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "3px",
                    }}
                  >
                    <span>
                      {"Stop 2 steps outside the range, below "}
                      <span
                        className={"fl-num"}
                        style={{ color: "var(--ink-1)" }}
                      >
                        <span>{"52.10"}</span>
                      </span>
                      {" or above "}
                      <span
                        className={"fl-num"}
                        style={{ color: "var(--ink-1)" }}
                      >
                        <span>{"90.03"}</span>
                      </span>
                    </span>
                    <span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
                      {
                        "Always on. Stops sit on-chain on Phoenix and trigger on the mark price."
                      }
                    </span>
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "12px",
                  padding: "16px 20px",
                  borderTop: "1px solid var(--line-1)",
                }}
              >
                <span
                  style={{
                    flex: "1 1 0%",
                    minWidth: "200px",
                    fontSize: "12px",
                    lineHeight: "1.45",
                    color: "var(--ink-3)",
                  }}
                >
                  {
                    "Phoenix maker fee 0.5 bps per fill. 4lpha fee: [NOT SET]. One agent per wallet: stop any running agent before you deploy Grid."
                  }
                </span>
                <a
                  className={"fl-btn fl-btn--primary fl-btn--lg"}
                  href={"/hire/permissions"}
                  style={{ textDecoration: "none" }}
                >
                  {"Continue to permissions"}
                </a>
              </div>
            </section>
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
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                    }}
                  >
                    <span className={"fl-chart__title"}>{"Past outcomes"}</span>
                    <span
                      style={{
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-3)",
                      }}
                    >
                      {"SOL · "}
                      <span>
                        {"45 DAYS, ABOUT 25% EACH SIDE · STOP 2 STEPS OUT"}
                      </span>
                    </span>
                  </div>
                  <span className={"fl-tier fl-tier--registry"}>
                    {"Backtest"}
                  </span>
                </div>
                <div
                  className={"sol-panel__body"}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, minmax(0px, 1fr))",
                      gap: "16px",
                    }}
                  >
                    <div className={"fl-metric fl-metric--plain fl-metric--sm"}>
                      <div className={"fl-metric__label"}>
                        {"Windows tested"}
                      </div>
                      <div className={"fl-metric__value"}>{"160"}</div>
                    </div>
                    <div className={"fl-metric fl-metric--plain fl-metric--sm"}>
                      <div className={"fl-metric__label"}>
                        {"Ended in profit"}
                      </div>
                      <div className={"fl-metric__value"}>{"51%"}</div>
                    </div>
                    <div className={"fl-metric fl-metric--plain fl-metric--sm"}>
                      <div className={"fl-metric__label"}>{"Median"}</div>
                      <div className={"fl-metric__value fl-num--profit"}>
                        {"+0.4%"}
                      </div>
                    </div>
                    <div className={"fl-metric fl-metric--plain fl-metric--sm"}>
                      <div className={"fl-metric__label"}>{"Worst 10%"}</div>
                      <div className={"fl-metric__value fl-num--loss"}>
                        {"-18.0%"}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    <div style={{ position: "relative", height: "22px" }}>
                      <div
                        style={{
                          position: "absolute",
                          left: "0px",
                          right: "0px",
                          top: "10px",
                          height: "2px",
                          borderRadius: "2px",
                          background: "var(--line-2)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "0px",
                          width: "64%",
                          top: "10px",
                          height: "2px",
                          background: "rgba(229, 72, 77, 0.5)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "0px",
                          top: "5px",
                          width: "12px",
                          height: "12px",
                          marginLeft: "-6px",
                          borderRadius: "999px",
                          background: "var(--loss)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "36%",
                          top: "5px",
                          width: "12px",
                          height: "12px",
                          marginLeft: "-6px",
                          borderRadius: "999px",
                          border: "2px solid var(--loss)",
                          background: "var(--raised)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "81%",
                          top: "5px",
                          width: "12px",
                          height: "12px",
                          marginLeft: "-6px",
                          borderRadius: "999px",
                          background: "var(--ink-1)",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        font: "400 11px/1.3 var(--font-mono)",
                        color: "var(--ink-3)",
                      }}
                    >
                      <span>{"WORST -41.0%"}</span>
                      <span>{"WORST 10% -18.0%"}</span>
                      <span>{"MEDIAN +0.4%"}</span>
                    </div>
                  </div>
                  <p
                    style={{
                      margin: "0px",
                      fontSize: "13px",
                      lineHeight: "1.5",
                      color: "var(--ink-2)",
                    }}
                  >
                    {
                      "A spread of past runs started every week, each closed at the end of its term. About half lost money. This is not a forecast."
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
                      {"Place and cancel "}
                      <b>{"SOL"}</b>
                      {" perpetual orders between "}
                      <b>
                        <span>{"53.30"}</span>
                      </b>
                      {" and "}
                      <b>
                        <span>{"88.83"}</span>
                      </b>
                      {"."}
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
                        "Swap your collateral. Grid accounts keep swaps switched off."
                      }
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
                </div>
              </section>
            </aside>
          </div>
        </main>
        <PriceTicker />
      </div>
    </>
  );
}
