import "@fontsource-variable/inter";
import "@fontsource-variable/source-serif-4";
import "./globals.css";

import { getSettings } from "@/lib/content";
import { asset } from "@/lib/asset";
import { siteUrl } from "@/lib/site";

export async function generateMetadata() {
  const s = await getSettings();
  const title = s.seo.title || s.profile.name;
  const description = s.seo.description || s.profile.tagline;
  return {
    metadataBase: new URL(siteUrl() + "/"),
    title: { default: title, template: `%s | ${s.profile.name}` },
    description,
    icons: { icon: asset("/favicon.svg") },
    alternates: { types: { "application/rss+xml": "/rss.xml" } },
    openGraph: { title, description, type: "website", siteName: s.profile.name },
    twitter: { card: "summary_large_image", title, description },
  };
}

const safeColor = (c, d) => (/^#[0-9a-fA-F]{3,8}$/.test(c || "") ? c : d);

export default async function RootLayout({ children }) {
  const s = await getSettings();
  const accent = safeColor(s.theme.accent, "#0f5fa6");
  const mode = s.theme.defaultMode === "dark" ? "dark" : "light";
  // Apply the visitor's saved light/dark choice before the page paints.
  const modeScript = `try{var m=localStorage.getItem('mode')||'${mode}';document.documentElement.dataset.theme=m;document.documentElement.classList.add('js');}catch(e){}`;
  return (
    <html lang="en" data-theme={mode} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: `:root{--accent:${accent};}` }} />
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
