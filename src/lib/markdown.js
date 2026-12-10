// Turns Markdown (from blog posts, project write-ups and pages) into HTML.
import { Marked } from "marked";
import { asset } from "./asset";

const marked = new Marked({
  gfm: true,
  walkTokens(token) {
    // Site-relative links and images (e.g. /uploads/x.jpg) need the GitHub Pages base path.
    if ((token.type === "link" || token.type === "image") && token.href) token.href = asset(token.href);
  },
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const id = text
        .replace(/<[^>]+>/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      return `<h${depth} id="${id}">${text}</h${depth}>\n`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href);
      const t = title ? ` title="${title}"` : "";
      return `<a href="${href}"${t}${external ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
    },
    image({ href, title, text }) {
      const t = title ? ` title="${title}"` : "";
      return `<img src="${href}" alt="${text || ""}"${t} loading="lazy" />`;
    },
  },
});

export function renderMarkdown(md) {
  if (!md) return "";
  return marked.parse(String(md));
}
