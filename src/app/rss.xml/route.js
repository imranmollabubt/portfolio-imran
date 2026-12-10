import { getPosts, getSettings } from "@/lib/content";

export const dynamic = "force-static";

const esc = (s) => String(s || "").replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);

export function GET() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const s = getSettings();
  const items = getPosts()
    .slice(0, 30)
    .map(
      (p) => `<item><title>${esc(p.title)}</title><link>${site}/insights/${p.slug}/</link><guid>${site}/insights/${p.slug}/</guid><pubDate>${new Date(p.date + "T00:00:00Z").toUTCString()}</pubDate><category>${esc(p.category)}</category><description>${esc(p.summary)}</description></item>`
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(s.profile.name)}: Insights</title><link>${site}/insights/</link><description>${esc(s.seo.description)}</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
