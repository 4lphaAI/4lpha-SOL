export const metadata = { title: "4lpha SOL: Hire step 1: Fund" };
export default function Page() {
  return (
    <>
      <style>
        {
          "body{margin:0;background:rgb(8 10 12);} a{color:#86dc57} a:hover{color:#9ce676}"
        }
      </style>
      <div
        style={{
          width: "100%",
          minHeight: "100vh",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 80px",
          background: "rgba(8, 10, 12, 0.92)",
          fontFamily: "var(--font-sans)",
          color: "var(--ink-1)",
        }}
      >
        <div
          aria-labelledby={"hire-title"}
          className={"fl-modal"}
          role={"dialog"}
        >
          <div className={"fl-modal__head"}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                minWidth: "0px",
              }}
            >
              <span
                className={"fl-card__glyph"}
                style={{
                  width: "32px",
                  height: "32px",
                  color: "var(--cat-lp)",
                  borderColor: "var(--cat-lp)",
                  background: "var(--cat-lp-tint)",
                }}
              >
                <svg
                  aria-hidden={"true"}
                  fill={"none"}
                  height={"18"}
                  stroke={"currentColor"}
                  strokeLinecap={"round"}
                  strokeLinejoin={"round"}
                  strokeWidth={"1.75"}
                  viewBox={"0 0 24 24"}
                  width={"18"}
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
              <div>
                <div className={"fl-modal__title"} id={"hire-title"}>
                  {"Hire Neutral Carry"}
                </div>
                <div
                  style={{
                    marginTop: "2px",
                    fontSize: "12px",
                    color: "var(--ink-3)",
                  }}
                >
                  {"Phoenix perpetuals, from your own account"}
                </div>
              </div>
            </div>
            <a aria-label={"Close"} className={"fl-iconbtn"} href={"/"}>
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
                <path d={"M6.5 6.5l11 11M17.5 6.5l-11 11"} />
              </svg>
            </a>
          </div>
          <div className={"fl-modal__body"}>
            <div aria-label={"Step 1 of 3"} className={"fl-steps"}>
              <div className={"fl-steps__item"}>
                <span className={"fl-steps__dot fl-steps__dot--active"}>
                  {"1"}
                </span>
                <span className={"fl-steps__label fl-steps__label--active"}>
                  {"Fund"}
                </span>
              </div>
              <span className={"fl-steps__bar"} />
              <div className={"fl-steps__item"}>
                <span className={"fl-steps__dot"}>{"2"}</span>
                <span className={"fl-steps__label"}>{"Permissions"}</span>
              </div>
              <span className={"fl-steps__bar"} />
              <div className={"fl-steps__item"}>
                <span className={"fl-steps__dot"}>{"3"}</span>
                <span className={"fl-steps__label"}>{"Confirm"}</span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px 14px",
                border: "1px solid var(--line-1)",
                borderRadius: "6px",
                background: "var(--surface-sunken)",
              }}
            >
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "32px",
                  height: "32px",
                  border: "1px solid var(--line-2)",
                  borderRadius: "6px",
                  color: "var(--ink-2)",
                }}
              >
                <img
                  src={"/assets/solflare.svg"}
                  alt={""}
                  width={"16"}
                  height={"16"}
                  style={{ objectFit: "contain", flexShrink: "0" }}
                />
              </span>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "3px",
                  flex: "1 1 0%",
                  minWidth: "0px",
                }}
              >
                <span
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <span style={{ font: "500 14px/1.2 var(--font-sans)" }}>
                    {"Solflare"}
                  </span>
                  <span
                    className={"fl-num"}
                    style={{ fontSize: "12px", color: "var(--ink-2)" }}
                  >
                    {"7xKX…gAsU"}
                  </span>
                </span>
                <span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
                  {"Signed in with a message. It moved nothing."}
                </span>
              </div>
              <span className={"fl-status fl-status--live"}>
                <span className={"fl-status__dot"} />
                {"Signed in"}
              </span>
            </div>
            <div className={"fl-field"}>
              <span className={"fl-field__label"}>{"Market"}</span>
              <div
                aria-label={"Market"}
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
            </div>
            <div className={"fl-field"}>
              <label className={"fl-field__label"} htmlFor={"amt"}>
                {"Amount"}
              </label>
              <div className={"fl-input-wrap"}>
                <input
                  className={"fl-input fl-input--mono fl-input--with-suffix"}
                  id={"amt"}
                  inputMode={"decimal"}
                  defaultValue={"100"}
                />
                <span className={"fl-input__affix fl-input__affix--suffix"}>
                  {"USDC"}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                }}
              >
                <span className={"fl-field__hint"}>
                  <span>
                    {"In your wallet: 250.00 USDC. Min 50, max 2,000."}
                  </span>
                </span>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    className={"fl-btn fl-btn--secondary fl-btn--sm"}
                    style={{ fontFamily: "var(--font-mono)" }}
                    type={"button"}
                  >
                    {"50"}
                  </button>
                  <button
                    className={"fl-btn fl-btn--secondary fl-btn--sm"}
                    style={{ fontFamily: "var(--font-mono)" }}
                    type={"button"}
                  >
                    {"100"}
                  </button>
                  <button
                    className={"fl-btn fl-btn--secondary fl-btn--sm"}
                    type={"button"}
                  >
                    {"Max"}
                  </button>
                </div>
              </div>
            </div>
            <div className={"fl-field"}>
              <span className={"fl-field__label"}>{"Safety level"}</span>
              <div
                aria-label={"Safety level"}
                role={"radiogroup"}
                style={{ display: "flex", flexDirection: "column", gap: "6px" }}
              >
                <button
                  aria-checked={"false"}
                  className={"sol-option"}
                  role={"radio"}
                  style={{ padding: "10px 14px" }}
                  type={"button"}
                >
                  <span aria-hidden={"true"} className={"sol-radio"} />
                  <span
                    style={{
                      display: "flex",
                      flex: "1 1 0%",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      gap: "8px",
                    }}
                  >
                    <span style={{ font: "500 13px/1.3 var(--font-sans)" }}>
                      <span>{"Conservative"}</span>{" "}
                      <span
                        className={"fl-num"}
                        style={{ color: "var(--ink-3)" }}
                      >
                        <span>{"30%"}</span>
                      </span>
                    </span>
                    <span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
                      {"covers a "}
                      <span
                        className={"fl-num"}
                        style={{ color: "var(--ink-1)" }}
                      >
                        <span>{"+43%"}</span>
                      </span>
                      {" rise"}
                    </span>
                  </span>
                </button>
                <button
                  aria-checked={"true"}
                  className={"sol-option sol-option--on"}
                  role={"radio"}
                  style={{ padding: "10px 14px" }}
                  type={"button"}
                >
                  <span aria-hidden={"true"} className={"sol-radio"} />
                  <span
                    style={{
                      display: "flex",
                      flex: "1 1 0%",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      gap: "8px",
                    }}
                  >
                    <span style={{ font: "500 13px/1.3 var(--font-sans)" }}>
                      <span>{"Standard"}</span>{" "}
                      <span
                        className={"fl-num"}
                        style={{ color: "var(--ink-3)" }}
                      >
                        <span>{"20%"}</span>
                      </span>
                    </span>
                    <span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
                      {"covers a "}
                      <span
                        className={"fl-num"}
                        style={{ color: "var(--ink-1)" }}
                      >
                        <span>{"+25%"}</span>
                      </span>
                      {" rise"}
                    </span>
                  </span>
                </button>
                <button
                  aria-checked={"false"}
                  className={"sol-option"}
                  role={"radio"}
                  style={{ padding: "10px 14px" }}
                  type={"button"}
                >
                  <span aria-hidden={"true"} className={"sol-radio"} />
                  <span
                    style={{
                      display: "flex",
                      flex: "1 1 0%",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      gap: "8px",
                    }}
                  >
                    <span style={{ font: "500 13px/1.3 var(--font-sans)" }}>
                      <span>{"Efficient"}</span>{" "}
                      <span
                        className={"fl-num"}
                        style={{ color: "var(--ink-3)" }}
                      >
                        <span>{"12%"}</span>
                      </span>
                    </span>
                    <span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
                      {"covers a "}
                      <span
                        className={"fl-num"}
                        style={{ color: "var(--ink-1)" }}
                      >
                        <span>{"+14%"}</span>
                      </span>
                      {" rise"}
                    </span>
                  </span>
                </button>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                padding: "12px 14px",
                border: "1px solid var(--line-1)",
                borderRadius: "6px",
              }}
            >
              <span className={"fl-eyebrow"}>{"What the agent will do"}</span>
              <span
                style={{
                  display: "flex",
                  gap: "8px",
                  fontSize: "13px",
                  lineHeight: "1.45",
                  color: "var(--ink-2)",
                }}
              >
                <span
                  style={{
                    width: "4px",
                    height: "4px",
                    marginTop: "8px",
                    borderRadius: "999px",
                    background: "var(--ink-3)",
                    flex: "0 0 auto",
                  }}
                />
                <span>
                  {"Swaps about 80 USDC into SOL inside your Phoenix account."}
                </span>
              </span>
              <span
                style={{
                  display: "flex",
                  gap: "8px",
                  fontSize: "13px",
                  lineHeight: "1.45",
                  color: "var(--ink-2)",
                }}
              >
                <span
                  style={{
                    width: "4px",
                    height: "4px",
                    marginTop: "8px",
                    borderRadius: "999px",
                    background: "var(--ink-3)",
                    flex: "0 0 auto",
                  }}
                />
                <span>{"Shorts the same amount of SOL on the perpetual."}</span>
              </span>
              <span
                style={{
                  display: "flex",
                  gap: "8px",
                  fontSize: "13px",
                  lineHeight: "1.45",
                  color: "var(--ink-2)",
                }}
              >
                <span
                  style={{
                    width: "4px",
                    height: "4px",
                    marginTop: "8px",
                    borderRadius: "999px",
                    background: "var(--ink-3)",
                    flex: "0 0 auto",
                  }}
                />
                <span>{"Keeps 20 USDC as a buffer."}</span>
              </span>
            </div>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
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
              {"The start needs "}
              <span className={"fl-num"} style={{ color: "var(--ink-1)" }}>
                {"0.02 SOL"}
              </span>
              {" for fees and rent. You have "}
              <span className={"fl-num"} style={{ color: "var(--ink-1)" }}>
                {"0.045 SOL"}
              </span>
              {"."}
            </span>
          </div>
          <div className={"fl-modal__foot"}>
            <a
              className={"fl-btn fl-btn--ghost fl-btn--lg"}
              href={"/"}
              style={{ textDecoration: "none" }}
            >
              {"Cancel"}
            </a>
            <a
              className={"fl-btn fl-btn--primary fl-btn--lg"}
              href={"/hire/permissions"}
              style={{ flex: "1 1 0%", textDecoration: "none" }}
            >
              {"Continue"}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
