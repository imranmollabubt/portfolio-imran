import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/content";

export const alt = "Profile";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const s = await getSettings();
  const accent = /^#[0-9a-f]{6}$/i.test(s.theme.accent) ? s.theme.accent : "#0f5fa6";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: `linear-gradient(135deg, ${accent}, #0b1320)`, color: "white" }}>
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 3, textTransform: "uppercase", opacity: 0.85 }}>{s.profile.eyebrow || ""}</div>
        <div style={{ display: "flex", fontSize: 96, fontWeight: 700, marginTop: 20 }}>{s.profile.name}</div>
        <div style={{ display: "flex", fontSize: 38, marginTop: 24, maxWidth: 950, lineHeight: 1.3, opacity: 0.92 }}>{s.profile.tagline || ""}</div>
      </div>
    ),
    size
  );
}
