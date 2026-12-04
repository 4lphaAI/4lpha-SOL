import { Hire3ConfirmHeading } from "../../../components/Hire3ConfirmHeading";
import { ScreenButton } from "../../../components/ScreenButton";
export const metadata = { title: "4lpha SOL: Hire step 3: Check and sign" };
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
          aria-labelledby={"conf-title"}
          className={"fl-modal"}
          role={"dialog"}
        >
          <Hire3ConfirmHeading />
          <div className={"fl-modal__body"}>
            <div aria-label={"Step 3 of 3"} className={"fl-steps"}>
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
                <span className={"fl-steps__label"}>{"Permissions"}</span>
              </div>
              <span className={"fl-steps__bar"} />
              <div className={"fl-steps__item"}>
                <span className={"fl-steps__dot fl-steps__dot--active"}>
                  {"3"}
                </span>
                <span className={"fl-steps__label fl-steps__label--active"}>
                  {"Confirm"}
                </span>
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
                {"Checked before you sign"}
              </span>
              <span style={{ fontSize: "13px", color: "var(--ink-2)" }}>
                {
                  "We simulated the transaction on our own read-only connection."
                }
              </span>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                border: "1px solid var(--line-1)",
                borderRadius: "10px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  padding: "12px 14px",
                  borderTop: "1px solid var(--line-1)",
                }}
              >
                <span style={{ color: "var(--live)", marginTop: "1px" }}>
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
                    <circle cx={"12"} cy={"12"} r={"8.6"} />
                    <path d={"M8.3 12.2l2.7 2.7 4.9-5.6"} />
                  </svg>
                </span>
                <span style={{ fontSize: "13px", lineHeight: "1.45" }}>
                  <span>
                    {
                      "Calls only Phoenix, its deposit proxy and standard Solana programs."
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
                  borderTop: "1px solid var(--line-1)",
                }}
              >
                <span style={{ color: "var(--live)", marginTop: "1px" }}>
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
                    <circle cx={"12"} cy={"12"} r={"8.6"} />
                    <path d={"M8.3 12.2l2.7 2.7 4.9-5.6"} />
                  </svg>
                </span>
                <span style={{ fontSize: "13px", lineHeight: "1.45" }}>
                  <span>
                    {
                      "Your wallet sends exactly 100.00 USDC, into your own Phoenix account."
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
                  borderTop: "1px solid var(--line-1)",
                }}
              >
                <span style={{ color: "var(--live)", marginTop: "1px" }}>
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
                    <circle cx={"12"} cy={"12"} r={"8.6"} />
                    <path d={"M8.3 12.2l2.7 2.7 4.9-5.6"} />
                  </svg>
                </span>
                <span style={{ fontSize: "13px", lineHeight: "1.45" }}>
                  <span>
                    {
                      "Trading rights go to agent key 4dfE…9pQ2. Withdrawal rights stay with you."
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
                  borderTop: "1px solid var(--line-1)",
                }}
              >
                <span style={{ color: "var(--live)", marginTop: "1px" }}>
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
                    <circle cx={"12"} cy={"12"} r={"8.6"} />
                    <path d={"M8.3 12.2l2.7 2.7 4.9-5.6"} />
                  </svg>
                </span>
                <span style={{ fontSize: "13px", lineHeight: "1.45" }}>
                  <span>
                    {"Your wallet is the only signer and pays the network fee."}
                  </span>
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                fontSize: "12px",
                color: "var(--ink-3)",
              }}
            >
              <span
                style={{ display: "flex", alignItems: "center", gap: "6px" }}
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
                  <path d={"M12 7.4V12l3.3 2"} />
                </svg>
                {"Expires in "}
                <span className={"fl-num"} style={{ color: "var(--ink-1)" }}>
                  {"4:12"}
                </span>
              </span>
              <span>
                {"1 transaction · fee about "}
                <span className={"fl-num"} style={{ color: "var(--ink-1)" }}>
                  {"0.000015 SOL"}
                </span>
              </span>
            </div>
          </div>
          <div className={"fl-modal__foot"}>
            <a
              className={"fl-btn fl-btn--ghost fl-btn--lg"}
              href={"/hire/permissions"}
              style={{ textDecoration: "none" }}
            >
              {"Back"}
            </a>
            <ScreenButton
              className={"fl-btn fl-btn--primary fl-btn--lg"}
              destination={"/hire/success"}
              style={{ flex: "1 1 0%" }}
              type={"button"}
            >
              {"Approve in Solflare"}
            </ScreenButton>
          </div>
        </div>
      </div>
    </>
  );
}
