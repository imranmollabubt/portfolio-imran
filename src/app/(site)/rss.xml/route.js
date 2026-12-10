import { getPosts, getSettings } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;

const esc = (s) => String(s || "").replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);

export async function GET() {
  const site = siteUrl();
  const s = await getSettings();
  const items = (await getPosts())
    .slice(0, 30)
    .map(
      (p) => `<item><title>${esc(p.title)}</title><link>${site}/insights/${p.slug}/</link><guid>${site}/insights/${p.slug}/</guid><pubDate>${new Date(p.date + "T00:00:00Z").toUTCString()}</pubDate><category>${esc(p.category)}</category><description>${esc(p.summary)}</description></item>`
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(s.profile.name)}: Insights</title><link>${site}/insights/</link><description>${esc(s.seo.description)}</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
