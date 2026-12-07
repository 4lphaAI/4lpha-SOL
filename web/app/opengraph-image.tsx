// The link preview image for social posts and chats (Open Graph; X falls back to it for the large card).
// Rendered once at build time: no request data, only the logo file and fixed text.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "4lpha SOL: AI agents that trade Phoenix perps while your Solflare wallet stays the owner";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "app", "icon.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#15191d",
          backgroundImage: "radial-gradient(circle at 85% 15%, rgba(134, 220, 87, 0.18), rgba(21, 25, 29, 0) 55%)",
          color: "#f6f8f9",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "28px" }}>
          <img src={logo} width={112} height={112} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: "-1px" }}>4lpha SOL</div>
            <div style={{ fontSize: 28, color: "#86dc57" }}>AI perp agents on Phoenix</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.2, maxWidth: "980px" }}>
            Agents trade around the clock. Your Solflare wallet stays the owner.
          </div>
          <div style={{ fontSize: 28, color: "#9aa4ad" }}>Only your wallet can withdraw. Revoke any time.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#9aa4ad" }}>
          <div>sol.4lpha.tech</div>
          <div>Built on Solana</div>
        </div>
      </div>
    ),
    size,
  );
}
