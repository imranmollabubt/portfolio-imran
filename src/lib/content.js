// All site content comes through here.
// With a Supabase database connected, content is read live from the database
// (edited in /admin). Without one, it falls back to the starter files in /content.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { publicClient } from "./supabase/public";

export { formatDate } from "./format";

const CONTENT_DIR = path.join(process.cwd(), "content");

/* ------------------------------------------------------------ helpers */
function readJSON(rel, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, rel), "utf8"));
  } catch {
    return fallback;
  }
}
function listFiles(dir, ext) {
  const full = path.join(CONTENT_DIR, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((f) => f.endsWith(ext));
}
export const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const toDate = (d) => (!d ? "" : d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10));
const readingTime = (body) => Math.max(1, Math.round(String(body || "").split(/\s+/).filter(Boolean).length / 220));

async function db(fn) {
  const sb = publicClient();
  if (!sb) return { ok: false };
  try {
    const { data, error } = await fn(sb);
    if (error) {
      console.error("[content]", error.message);
      return { ok: false };
    }
    return { ok: true, data };
  } catch (e) {
    console.error("[content]", e.message);
    return { ok: false };
  }
}

/* ------------------------------------------------------------ documents */
const FILE_DOCS = {
  site: () => readJSON("settings.json", {}),
  experience: () => readJSON("experience.json", []),
  skills: () => readJSON("skills.json", []),
  achievements: () => readJSON("achievements.json", []),
  testimonials: () => readJSON("testimonials.json", []),
  services: () => readJSON("services.json", []),
  learning: () => readJSON("learning.json", []),
  privacy: () => {
    try {
      const { data, content } = matter(fs.readFileSync(path.join(CONTENT_DIR, "privacy.md"), "utf8"));
      return { title: data.title, updated: toDate(data.updated), body: content };
    } catch {
      return null;
    }
  },
};

export async function getDocument(key) {
  const r = await db((sb) => sb.from("documents").select("data").eq("key", key).maybeSingle());
  if (r.ok && r.data) return r.data.data;
  return FILE_DOCS[key] ? FILE_DOCS[key]() : null;
}

const list = async (key) => {
  const d = await getDocument(key);
  return Array.isArray(d) ? d : [];
};

const DEFAULT_NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  { label: "Projects", href: "/projects/" },
  { label: "Insights", href: "/insights/" },
  { label: "Contact", href: "/contact/" },
];

export function normalizeSettings(s = {}) {
  return {
    ...s,
    profile: { name: "Your Name", ...s.profile },
    stats: (s.stats || []).filter((x) => x && x.value),
    expertise: (s.expertise || []).filter((x) => x && x.title),
    socials: (s.socials || []).filter((x) => x && x.url),
    nav: (s.nav || DEFAULT_NAV).filter((n) => n && n.label && n.href && n.enabled !== false),
    contact: { enquiryTypes: ["General"], ...s.contact },
    theme: { accent: "#0f5fa6", defaultMode: "light", ...s.theme },
    seo: s.seo || {},
    analytics: s.analytics || {},
    footer: s.footer || {},
    features: { comments: true, likes: true, newsletter: true, viewCounts: true, ...s.features },
  };
}

export async function getSettings() {
  return normalizeSettings((await getDocument("site")) || {});
}

export const getSkills = async () => (await list("skills")).filter((x) => x && x.name);
export const getExperience = async () => (await list("experience")).filter((x) => x && x.title);
export const getAchievements = async () => (await list("achievements")).filter((x) => x && x.title);
export const getServices = async () => (await list("services")).filter((x) => x && x.title);
export const getTestimonials = async () => (await list("testimonials")).filter((x) => x && x.quote);
export const getLearning = async () => (await list("learning")).filter((x) => x && x.title);
export const getPage = async (key) => getDocument(key);

/* ------------------------------------------------------------ projects */
export const projectFromRow = (r) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  type: r.type,
  status: r.status,
  featured: r.featured,
  order: r.sort_order,
  published: r.published,
  summary: r.summary,
  cover: r.cover,
  problem: r.problem,
  body: r.body,
  results: r.results,
  role: r.role,
  stack: r.stack || [],
  metrics: r.metrics || [],
  gallery: r.gallery || [],
  liveUrl: r.live_url,
  githubUrl: r.github_url,
  videoUrl: r.video_url,
  updatedAt: r.updated_at,
});

export async function getProjects() {
  const r = await db((sb) => sb.from("projects").select("*").eq("published", true).order("sort_order").order("title"));
  if (r.ok) return r.data.map(projectFromRow);
  return listFiles("projects", ".json")
    .map((f) => ({ ...readJSON(path.join("projects", f), {}), slug: f.replace(/\.json$/, "") }))
    .filter((p) => p.title && p.draft !== true)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

export async function getProject(slug) {
  return (await getProjects()).find((p) => p.slug === slug);
}

/* ------------------------------------------------------------ posts */
export const postFromRow = (r) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  summary: r.summary,
  body: r.body,
  cover: r.cover,
  category: r.category || "General",
  tags: r.tags || [],
  featured: r.featured,
  status: r.status,
  date: toDate(r.published_at),
  seoTitle: r.seo_title,
  seoDescription: r.seo_description,
  views: r.views || 0,
  likes: r.likes || 0,
  updatedAt: r.updated_at,
  readingTime: readingTime(r.body),
});

function filePosts() {
  return listFiles("posts", ".md")
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(CONTENT_DIR, "posts", f), "utf8"));
      const base = f.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "");
      return {
        ...data,
        body: content,
        slug: data.slug ? slugify(data.slug) : slugify(base),
        date: toDate(data.date),
        category: data.category || "General",
        tags: data.tags || [],
        views: 0,
        likes: 0,
        readingTime: readingTime(content),
      };
    })
    .filter((p) => p.title && p.draft !== true)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export async function getPosts() {
  const r = await db((sb) =>
    sb.from("posts").select("*").eq("status", "published").lte("published_at", new Date().toISOString().slice(0, 10)).order("published_at", { ascending: false }).order("created_at", { ascending: false })
  );
  if (r.ok) return r.data.map(postFromRow);
  return filePosts();
}

export async function getPost(slug) {
  return (await getPosts()).find((p) => p.slug === slug);
}

export async function getComments(postId) {
  if (!postId) return [];
  const r = await db((sb) => sb.from("public_comments").select("id, name, body, created_at").eq("post_id", postId).order("created_at"));
  return r.ok ? r.data : [];
}

/* ------------------------------------------------------------ gallery */
export const albumFromRow = (r) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  description: r.description,
  date: toDate(r.album_date),
  photos: (r.photos || []).filter((p) => p && p.image),
  published: r.published,
});

export async function getAlbums() {
  const r = await db((sb) => sb.from("albums").select("*").eq("published", true).order("album_date", { ascending: false, nullsFirst: false }));
  if (r.ok) return r.data.map(albumFromRow);
  return listFiles("gallery", ".json")
    .map((f) => ({ ...readJSON(path.join("gallery", f), {}), slug: f.replace(/\.json$/, "") }))
    .filter((a) => a.title && a.draft !== true)
    .map((a) => ({ ...a, date: toDate(a.date), photos: (a.photos || []).filter((p) => p && p.image) }))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
