import "@fontsource-variable/inter";
import "@fontsource-variable/source-serif-4";
import "./globals.css";

import { getSettings } from "@/lib/content";
import { asset } from "@/lib/asset";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://imranmollabubt.github.io/imran").replace(/\/$/, "");

export function generateMetadata() {
  const s = getSettings();
  const title = s.seo.title || s.profile.name;
  const description = s.seo.description || s.profile.tagline;
  const og = s.seo.ogImage || s.profile.photo;
  return {
    metadataBase: new URL(SITE_URL + "/"),
    title: { default: title, template: `%s | ${s.profile.name}` },
    description,
    icons: { icon: asset("/favicon.svg") },
    alternates: { types: { "application/rss+xml": asset("/rss.xml") } },
    openGraph: { title, description, type: "website", siteName: s.profile.name, images: og ? [asset(og)] : [] },
    twitter: { card: "summary_large_image", title, description },
  };
}

const safeColor = (c, d) => (/^#[0-9a-fA-F]{3,8}$/.test(c || "") ? c : d);

export default function RootLayout({ children }) {
  const s = getSettings();
  const accent = safeColor(s.theme.accent, "#0f5fa6");
  const mode = s.theme.defaultMode === "dark" ? "dark" : "light";
  const vars = `:root{--accent:${accent};}`;
  // Apply the visitor's saved light/dark choice before the page paints.
  const modeScript = `try{var m=localStorage.getItem('mode')||'${mode}';document.documentElement.dataset.theme=m;}catch(e){}`;
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: s.profile.name,
    jobTitle: s.profile.title,
    description: s.profile.tagline,
    url: SITE_URL + "/",
    image: s.profile.photo ? SITE_URL + s.profile.photo : undefined,
    address: s.profile.location ? { "@type": "PostalAddress", addressLocality: s.profile.location } : undefined,
    sameAs: s.socials.map((x) => x.url).filter((u) => /^https?:/.test(u)),
  };
  const gc = (s.analytics.goatcounter || "").trim().replace(/[^a-z0-9-]/gi, "");

  return (
    <html lang="en" data-theme={mode} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: vars }} />
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        {gc ? <script data-goatcounter={`https://${gc}.goatcounter.com/count`} async src="https://gc.zgo.at/count.js" /> : null}
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <Header name={s.profile.name} nav={s.nav} cv={s.profile.cv ? asset(s.profile.cv) : ""} />
        <main id="main">{children}</main>
        <Footer settings={s} />
      </body>
    </html>
  );
}
