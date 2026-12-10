// Reads the editable content files in /content at build time.
// Everything shown on the site comes from these files, which the admin panel
// (Pages CMS) edits by committing to the repo.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const CONTENT_DIR = path.join(process.cwd(), "content");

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

const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const toDate = (d) => {
  if (!d) return "";
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
};

const DEFAULT_NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  { label: "Projects", href: "/projects/" },
  { label: "Insights", href: "/insights/" },
  { label: "Contact", href: "/contact/" },
];

export function getSettings() {
  const s = readJSON("settings.json", {});
  const nav = (s.nav || DEFAULT_NAV).filter((n) => n && n.label && n.href && n.enabled !== false);
  return {
    ...s,
    profile: { name: "Your Name", ...s.profile },
    stats: (s.stats || []).filter((x) => x && x.value),
    expertise: (s.expertise || []).filter((x) => x && x.title),
    socials: (s.socials || []).filter((x) => x && x.url),
    nav,
    contact: { enquiryTypes: ["General"], ...s.contact },
    theme: { accent: "#0f5fa6", defaultMode: "light", ...s.theme },
    seo: s.seo || {},
    analytics: s.analytics || {},
    footer: s.footer || {},
  };
}

export const getSkills = () => readJSON("skills.json", []).filter((x) => x && x.name);
export const getExperience = () => readJSON("experience.json", []).filter((x) => x && x.title);
export const getAchievements = () => readJSON("achievements.json", []).filter((x) => x && x.title);
export const getServices = () => readJSON("services.json", []).filter((x) => x && x.title);
export const getTestimonials = () => readJSON("testimonials.json", []).filter((x) => x && x.quote);
export const getLearning = () => readJSON("learning.json", []).filter((x) => x && x.title);

export function getProjects() {
  return listFiles("projects", ".json")
    .map((f) => ({ ...readJSON(path.join("projects", f), {}), slug: f.replace(/\.json$/, "") }))
    .filter((p) => p.title && p.draft !== true)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

export const getProject = (slug) => getProjects().find((p) => p.slug === slug);

export function getAlbums() {
  return listFiles("gallery", ".json")
    .map((f) => ({ ...readJSON(path.join("gallery", f), {}), slug: f.replace(/\.json$/, "") }))
    .filter((a) => a.title && a.draft !== true)
    .map((a) => ({ ...a, date: toDate(a.date), photos: (a.photos || []).filter((p) => p && p.image) }))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

function readMarkdown(rel) {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, rel), "utf8");
  const { data, content } = matter(raw);
  return { ...data, body: content };
}

export function getPosts() {
  return listFiles("posts", ".md")
    .map((f) => {
      const p = readMarkdown(path.join("posts", f));
      const base = f.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "");
      const words = (p.body || "").split(/\s+/).filter(Boolean).length;
      return {
        ...p,
        slug: p.slug ? slugify(p.slug) : slugify(base),
        date: toDate(p.date),
        category: p.category || "General",
        readingTime: Math.max(1, Math.round(words / 220)),
      };
    })
    .filter((p) => p.title && p.draft !== true)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export const getPost = (slug) => getPosts().find((p) => p.slug === slug);

export function getPage(name) {
  try {
    const p = readMarkdown(`${name}.md`);
    return { ...p, updated: toDate(p.updated) };
  } catch {
    return null;
  }
}

export { formatDate } from "./format";
