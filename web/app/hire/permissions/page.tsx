export const metadata = { title: "4lpha SOL: Hire step 2: Permissions" };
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
          aria-labelledby={"perm-title"}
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
                <div className={"fl-modal__title"} id={"perm-title"}>
                  {"Hire Neutral Carry"}
                </div>
                <div
                  style={{
                    marginTop: "2px",
                    fontSize: "12px",
                    color: "var(--ink-3)",
                  }}
                >
                  <span className={"fl-num"}>{"SOL"}</span>
                  {" · "}
                  <span className={"fl-num"}>{"100 USDC"}</span>
                  {" · Standard"}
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
            <div aria-label={"Step 2 of 3"} className={"fl-steps"}>
              <div className={"fl-steps__item"}>
                <span className={"fl-steps__dot fl-steps__dot--done"}>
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
                <span className={"fl-steps__label"}>{"Fund"}</span>
              </div>
              <span className={"fl-steps__bar"} />
              <div className={"fl-steps__item"}>
                <span className={"fl-steps__dot fl-steps__dot--active"}>
                  {"2"}
                </span>
                <span className={"fl-steps__label fl-steps__label--active"}>
                  {"Permissions"}
                </span>
              </div>
              <span className={"fl-steps__bar"} />
              <div className={"fl-steps__item"}>
                <span className={"fl-steps__dot"}>{"3"}</span>
                <span className={"fl-steps__label"}>{"Confirm"}</span>
              </div>
            </div>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "4px" }}
            >
              <span
                style={{
                  font: "600 16px/1.35 var(--font-sans)",
                  letterSpacing: "-0.02em",
                }}
              >
                {"The agent's key will be able to"}
              </span>
              <span style={{ fontSize: "13px", color: "var(--ink-2)" }}>
                {
                  "These rights sit on-chain in your Phoenix account, not in an app setting."
                }
              </span>
            </div>
            <div>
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
                  {"Trade the "}
                  <b>{"SOL"}</b>
                  {" perpetual on Phoenix from your main Phoenix account."}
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
                    {"Swap between "}
                    <b>{"USDC"}</b>
                    {" and "}
                    <b>{"SOL"}</b>
                    {" inside your Phoenix account."}
                  </div>
                  <div className={"fl-perm__note"}>
                    {
                      "4lpha sets a slippage limit on every swap; the chain does not enforce it."
                    }
                  </div>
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
                <div className={"fl-perm__text"}>
                  {"Keep at least "}
                  <b>{"20 USDC"}</b>
                  {" of your deposit as a safety buffer."}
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
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                padding: "14px",
                border: "1px solid var(--line-1)",
                borderRadius: "6px",
                background: "var(--surface-sunken)",
              }}
            >
              <span className={"fl-eyebrow"}>{"Your one signature will"}</span>
              <span
                style={{
                  display: "flex",
                  gap: "10px",
                  fontSize: "13px",
                  lineHeight: "1.45",
                  color: "var(--ink-2)",
                }}
              >
                <span className={"fl-num"} style={{ color: "var(--ink-3)" }}>
                  {"1"}
                </span>
                {
                  "Deposit 100 USDC into your main Phoenix account, registering it first if you are new to Phoenix."
                }
              </span>
              <span
                style={{
                  display: "flex",
                  gap: "10px",
                  fontSize: "13px",
                  lineHeight: "1.45",
                  color: "var(--ink-2)",
                }}
              >
                <span className={"fl-num"} style={{ color: "var(--ink-3)" }}>
                  {"2"}
                </span>
                <span>
                  {"Let 4lpha's agent key "}
                  <span className={"fl-num"} style={{ color: "var(--ink-1)" }}>
                    {"4dfE…9pQ2"}
                  </span>
                  {
                    " trade and swap collateral in that account. It cannot withdraw."
                  }
                </span>
              </span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                padding: "12px 14px",
                borderRadius: "6px",
                background: "var(--warn-tint)",
                color: "var(--warn)",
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
                style={{ marginTop: "1px" }}
                viewBox={"0 0 24 24"}
                width={"16"}
              >
                <path d={"M12 4.2 21 19.3H3z"} />
                <path d={"M12 9.6v4.2"} />
                <circle
                  cx={"12"}
                  cy={"16.7"}
                  fill={"currentColor"}
                  r={"1.1"}
                  stroke={"none"}
                />
              </svg>
              <span
                style={{
                  fontSize: "13px",
                  lineHeight: "1.45",
                  color: "var(--ink-1)",
                }}
              >
                {
                  "Do not trade by hand in this Phoenix account while the agent runs, including Solflare's in-wallet perps. The agent would pause and leave those positions alone."
                }
              </span>
            </div>
          </div>
          <div className={"fl-modal__foot"}>
            <a
              className={"fl-btn fl-btn--ghost fl-btn--lg"}
              href={"/hire/fund"}
              style={{ textDecoration: "none" }}
            >
              {"Back"}
            </a>
            <a
              className={"fl-btn fl-btn--primary fl-btn--lg"}
              href={"/hire/confirm"}
              style={{ flex: "1 1 0%", textDecoration: "none" }}
            >
              {"Grant and continue"}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
