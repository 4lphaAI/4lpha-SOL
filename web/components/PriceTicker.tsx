export function PriceTicker() {
  return (
    <div className={"sol-ticker"}>
      <div>
        <footer
          aria-label={"Market prices"}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            height: "36px",
            padding: "0px 24px",
            borderTop: "1px solid var(--line-1)",
            background: "rgba(21, 25, 29, 0.94)",
            backdropFilter: "saturate(1.1) blur(12px)",
            fontFamily: "var(--font-mono)",
            color: "var(--ink-1)",
            overflowX: "auto",
            whiteSpace: "nowrap",
          }}
        >
          <a
            href={"/trade/sol"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "12px",
              color: "var(--ink-1)",
              textDecoration: "none",
            }}
          >
            <img
              src={"/assets/bitcoin.png"}
              alt={""}
              width={"12"}
              height={"12"}
              style={{ objectFit: "contain", flexShrink: "0" }}
            />
            <span style={{ fontWeight: "500" }}>
              <span>{"BTC"}</span>
            </span>
            <span>
              <span>{"51,935"}</span>
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "2px",
                color: "var(--loss)",
              }}
            >
              <svg
                aria-hidden={"true"}
                fill={"none"}
                height={"12"}
                stroke={"currentColor"}
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
                strokeWidth={"2"}
                viewBox={"0 0 24 24"}
                width={"12"}
              >
                <path d={"M7 10l5 5 5-5"} />
              </svg>
              <span>{"-13.29%"}</span>
            </span>
            <span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
              {"fund "}
              <span>{"+0.0013%"}</span>
            </span>
          </a>
          <a
            href={"/trade/sol"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "12px",
              color: "var(--ink-1)",
              textDecoration: "none",
            }}
          >
            <img
              src={"/assets/solana.png"}
              alt={""}
              width={"12"}
              height={"12"}
              style={{ objectFit: "contain", flexShrink: "0" }}
            />
            <span style={{ fontWeight: "500" }}>
              <span>{"SOL"}</span>
            </span>
            <span>
              <span>{"71.06"}</span>
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "2px",
                color: "var(--loss)",
              }}
            >
              <svg
                aria-hidden={"true"}
                fill={"none"}
                height={"12"}
                stroke={"currentColor"}
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
                strokeWidth={"2"}
                viewBox={"0 0 24 24"}
                width={"12"}
              >
                <path d={"M7 10l5 5 5-5"} />
              </svg>
              <span>{"-10.42%"}</span>
            </span>
            <span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
              {"fund "}
              <span>{"+0.0013%"}</span>
            </span>
          </a>
          <a
            href={"/trade/sol"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "12px",
              color: "var(--ink-1)",
              textDecoration: "none",
            }}
          >
            <img
              src={"/assets/ethereum.png"}
              alt={""}
              width={"12"}
              height={"12"}
              style={{ objectFit: "contain", flexShrink: "0" }}
            />
            <span style={{ fontWeight: "500" }}>
              <span>{"ETH"}</span>
            </span>
            <span>
              <span>{"1,529.0"}</span>
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "2px",
                color: "var(--loss)",
              }}
            >
              <svg
                aria-hidden={"true"}
                fill={"none"}
                height={"12"}
                stroke={"currentColor"}
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
                strokeWidth={"2"}
                viewBox={"0 0 24 24"}
                width={"12"}
              >
                <path d={"M7 10l5 5 5-5"} />
              </svg>
              <span>{"-8.99%"}</span>
            </span>
            <span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
              {"fund "}
              <span>{"+0.0012%"}</span>
            </span>
          </a>
          <a
            href={"/trade/sol"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "12px",
              color: "var(--ink-1)",
              textDecoration: "none",
            }}
          >
            <img
              src={"/assets/hype.svg"}
              alt={""}
              width={"12"}
              height={"12"}
              style={{ objectFit: "contain", flexShrink: "0" }}
            />
            <span style={{ fontWeight: "500" }}>
              <span>{"HYPE"}</span>
            </span>
            <span>
              <span>{"59.44"}</span>
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "2px",
                color: "var(--loss)",
              }}
            >
              <svg
                aria-hidden={"true"}
                fill={"none"}
                height={"12"}
                stroke={"currentColor"}
                strokeLinecap={"round"}
                strokeLinejoin={"round"}
                strokeWidth={"2"}
                viewBox={"0 0 24 24"}
                width={"12"}
              >
                <path d={"M7 10l5 5 5-5"} />
              </svg>
              <span>{"-11.13%"}</span>
            </span>
            <span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
              {"fund "}
              <span>{"-0.0004%"}</span>
            </span>
          </a>
          <span style={{ flex: "1 1 0%" }} />
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "11px",
              color: "var(--ink-3)",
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
            {"PHOENIX MAINNET · 13:32 UTC"}
          </span>
        </footer>
      </div>
    </div>
  );
}
