// Prefix site-relative paths (e.g. /uploads/me.jpg) with the GitHub Pages base path.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function asset(url) {
  if (!url) return "";
  if (url.startsWith("/") && !url.startsWith("//")) return BASE + url;
  return url;
}
