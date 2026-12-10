import { getPosts, getProjects, getSettings } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap() {
  const site = siteUrl();
  const [s, projects, posts] = await Promise.all([getSettings(), getProjects(), getPosts()]);
  return [
    ...s.nav.map((n) => ({ url: site + n.href })),
    { url: `${site}/privacy/` },
    ...projects.map((p) => ({ url: `${site}/projects/${p.slug}/`, lastModified: p.updatedAt })),
    ...posts.map((p) => ({ url: `${site}/insights/${p.slug}/`, lastModified: p.updatedAt || p.date })),
  ];
}
