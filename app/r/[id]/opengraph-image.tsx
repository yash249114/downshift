import { ImageResponse } from "next/og";
import { usd } from "@/lib/engine";
import { getModel } from "@/lib/pricing";
import { APP_NAME } from "@/lib/site";
import { getStore } from "@/lib/store";

export const alt = "LLM API savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = /^[a-z0-9]{10}$/.test(id) ? await getStore().getReport(id) : null;
  const res = r?.result;
  const headline = !res ? "Check your LLM API bill" : res.verdict === "low" ? "Already efficient" : `${usd(res.annualSavings)} / year`;
  const sub = res ? `${usd(res.current)}/mo today → ${usd(res.optimized)}/mo optimised` : "Free, no login";
  const swap = res?.lines[0] ? `${getModel(res.lines[0].current.modelId).name} → ${getModel(res.lines[0].recommended.modelId).name}` : "";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#f6f5f1", color: "#15171a" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 600 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "#15171a", color: "#f6f5f1", display: "flex", alignItems: "center", justifyContent: "center" }}>↓</div>
          {APP_NAME}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 34, color: "#5d636b" }}>LLM API savings found</div>
          <div style={{ fontSize: 112, fontWeight: 700, color: "#0b7a55", letterSpacing: -3 }}>{headline}</div>
          <div style={{ fontSize: 36, marginTop: 8 }}>{sub}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#5d636b" }}>
          <span>{swap}</span>
          <span>Check your own bill, free</span>
        </div>
      </div>
    ),
    size,
  );
}
