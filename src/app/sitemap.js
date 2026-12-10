import { getPosts, getProjects, getSettings } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const pages = getSettings().nav.map((n) => ({ url: site + n.href }));
  return [
    ...pages,
    { url: `${site}/privacy/` },
    ...getProjects().map((p) => ({ url: `${site}/projects/${p.slug}/` })),
    ...getPosts().map((p) => ({ url: `${site}/insights/${p.slug}/`, lastModified: p.date })),
  ];
}
