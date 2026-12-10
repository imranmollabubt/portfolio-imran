import { ImageResponse } from "next/og";
import { getPost, getSettings } from "@/lib/content";

export const alt = "Article";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }) {
  const { slug } = await params;
  const [post, s] = await Promise.all([getPost(slug), getSettings()]);
  const accent = /^#[0-9a-f]{6}$/i.test(s.theme.accent) ? s.theme.accent : "#0f5fa6";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#fbfaf7", borderTop: `16px solid ${accent}` }}>
        <div style={{ display: "flex", fontSize: 28, color: accent, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>{post?.category || "Insights"}</div>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700, color: "#17191d", lineHeight: 1.15 }}>{post?.title || s.profile.name}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#5b6270" }}>
          <span>{s.profile.name}</span>
          <span>{post?.readingTime ? `${post.readingTime} min read` : ""}</span>
        </div>
      </div>
    ),
    size
  );
}
