import { getPosts, getProjects, getServices, getLearning, getSettings } from "@/lib/content";

export const revalidate = 3600;

// A small search index for the Ctrl+K search box, built with the site.
export async function GET() {
  const s = await getSettings();
  const PAGE_TEXT = {
    "/": "Home",
    "/about/": "Story, experience, skills, certifications, education",
    "/projects/": "Projects and tools catalogue",
    "/insights/": "Blog articles",
    "/services/": "What I offer",
    "/learning/": "Courses, workshops, videos",
    "/gallery/": "Photo albums",
    "/contact/": "Send a message",
  };
  const items = [
    ...s.nav.map((n) => ({ t: n.label, d: PAGE_TEXT[n.href] || "", u: n.href, k: "Page" })),
    ...(await getPosts()).map((p) => ({ t: p.title, d: p.summary || "", u: `/insights/${p.slug}/`, k: "Article", x: [p.category, ...(p.tags || []), (p.body || "").slice(0, 1500)].join(" ") })),
    ...(await getProjects()).map((p) => ({ t: p.title, d: p.summary || "", u: `/projects/${p.slug}/`, k: "Project", x: [p.type, p.role, ...(p.stack || [])].join(" ") })),
    ...(await getServices()).map((x) => ({ t: x.title, d: x.summary || "", u: "/services/", k: "Service", x: (x.includes || []).join(" ") })),
    ...(await getLearning()).map((x) => ({ t: x.title, d: x.description || "", u: "/learning/", k: "Learning", x: x.type || "" })),
  ];
  return Response.json(items);
}
