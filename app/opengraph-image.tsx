import { ImageResponse } from "next/og";
import { APP_NAME, TAGLINE } from "@/lib/site";

export const alt = `${APP_NAME}: LLM API cost check`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#f6f5f1", color: "#15171a" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 600 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "#15171a", color: "#f6f5f1", display: "flex", alignItems: "center", justifyContent: "center" }}>↓</div>
          {APP_NAME}
        </div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>{TAGLINE}</div>
        <div style={{ display: "flex", fontSize: 30, color: "#0b7a55" }}>Free. No login. Prices from official sources.</div>
      </div>
    ),
    size,
  );
}
