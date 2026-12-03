import { ScreenButton } from "../../../components/ScreenButton";
export const metadata = { title: "4lpha SOL: Stop: closing positions" };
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
          aria-labelledby={"sw-title"}
          className={"fl-modal"}
          role={"dialog"}
        >
          <div className={"fl-modal__head"}>
            <div>
              <div className={"fl-modal__title"} id={"sw-title"}>
                <span>{"Stopping your agent"}</span>
              </div>
              <div
                style={{
                  marginTop: "2px",
                  fontSize: "12px",
                  color: "var(--ink-3)",
                }}
              >
                {"SOL Neutral Carry · your main Phoenix account"}
              </div>
            </div>
            <a aria-label={"Close"} className={"fl-iconbtn"} href={"/agent"}>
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
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                border: "1px solid var(--line-1)",
                borderRadius: "10px",
              }}
            >
              <div
                className={"fl-activity fl-activity--timeline"}
                style={{ padding: "12px 14px" }}
              >
                <span className={"fl-activity__rail"}>
                  <span
                    className={"fl-activity__node fl-activity__node--live"}
                  />
                </span>
                <div style={{ minWidth: "0px" }}>
                  <div
                    className={"fl-activity__title"}
                    style={{ color: "var(--ink-1)" }}
                  >
                    <span>{"Closed the 1.12 SOL short"}</span>
                  </div>
                  <div className={"fl-activity__detail"}>
                    <span>{"Bought back at 71.10 on Phoenix."}</span>
                  </div>
                </div>
                <span className={"fl-activity__aside"}>
                  <span>{"0.028 fee"}</span>
                </span>
              </div>
              <div
                className={"fl-activity fl-activity--timeline"}
                style={{ padding: "12px 14px" }}
              >
                <span className={"fl-activity__rail"}>
                  <span
                    className={"fl-activity__node fl-activity__node--warning"}
                  />
                </span>
                <div style={{ minWidth: "0px" }}>
                  <div
                    className={"fl-activity__title"}
                    style={{ color: "var(--ink-1)" }}
                  >
                    <span>{"Swapped 1.12 SOL back to USDC"}</span>
                  </div>
                  <div className={"fl-activity__detail"}>
                    <span>{"Inside your Phoenix account."}</span>
                  </div>
                </div>
                <span className={"fl-activity__aside"}>
                  <span>{"working"}</span>
                </span>
              </div>
              <div
                className={"fl-activity fl-activity--timeline"}
                style={{ padding: "12px 14px" }}
              >
                <span className={"fl-activity__rail"}>
                  <span className={"fl-activity__node"} />
                </span>
                <div style={{ minWidth: "0px" }}>
                  <div
                    className={"fl-activity__title"}
                    style={{ color: "var(--ink-3)" }}
                  >
                    <span>{"Cancelled open orders and stops"}</span>
                  </div>
                  <div className={"fl-activity__detail"}>
                    <span>{"Nothing is left resting on Phoenix."}</span>
                  </div>
                </div>
                <span className={"fl-activity__aside"}>
                  <span />
                </span>
              </div>
              <div
                className={"fl-activity fl-activity--timeline"}
                style={{ padding: "12px 14px" }}
              >
                <span className={"fl-activity__rail"}>
                  <span className={"fl-activity__node"} />
                </span>
                <div style={{ minWidth: "0px" }}>
                  <div
                    className={"fl-activity__title"}
                    style={{ color: "var(--ink-3)" }}
                  >
                    <span>{"Agent stopped"}</span>
                  </div>
                  <div className={"fl-activity__detail"}>
                    <span>{"Your account holds only USDC now."}</span>
                  </div>
                </div>
                <span className={"fl-activity__aside"}>
                  <span />
                </span>
              </div>
            </div>
            <span
              style={{
                fontSize: "13px",
                lineHeight: "1.45",
                color: "var(--ink-2)",
              }}
            >
              {
                "The agent is closing everything to USDC. This usually takes under a minute. You can close this window; it keeps going."
              }
            </span>
          </div>
          <div className={"fl-modal__foot"}>
            <a
              className={"fl-btn fl-btn--ghost fl-btn--lg"}
              href={"/agent"}
              style={{ textDecoration: "none" }}
            >
              {"Close"}
            </a>
            <ScreenButton
              className={"fl-btn fl-btn--primary fl-btn--lg"}
              destination={"/agent/withdraw"}
              style={{ flex: "1 1 0%" }}
              type={"button"}
            >
              {"Closing positions"}
            </ScreenButton>
          </div>
        </div>
      </div>
    </>
  );
}
