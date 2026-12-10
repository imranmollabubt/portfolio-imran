import { getSettings } from "@/lib/content";
import { asset } from "@/lib/asset";
import { siteUrl } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Enhancements from "@/components/Enhancements";
import ViewTracker from "@/components/ViewTracker";

// Pages are cached and refreshed at least hourly; saving in /admin refreshes them at once.
export const revalidate = 3600;

export default async function SiteLayout({ children }) {
  const s = await getSettings();
  const site = siteUrl();
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: s.profile.name,
    jobTitle: s.profile.title,
    description: s.profile.tagline,
    url: site + "/",
    image: s.profile.photo ? (s.profile.photo.startsWith("http") ? s.profile.photo : site + s.profile.photo) : undefined,
    address: s.profile.location ? { "@type": "PostalAddress", addressLocality: s.profile.location } : undefined,
    sameAs: s.socials.map((x) => x.url).filter((u) => /^https?:/.test(u)),
  };
  const gc = (s.analytics.goatcounter || "").trim().replace(/[^a-z0-9-]/gi, "");
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header name={s.profile.name} nav={s.nav} cv={s.profile.cv ? asset(s.profile.cv) : ""} />
      <main id="main">{children}</main>
      <Footer settings={s} />
      <Enhancements />
      <ViewTracker />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      {gc ? <script data-goatcounter={`https://${gc}.goatcounter.com/count`} async src="https://gc.zgo.at/count.js" /> : null}
    </>
  );
}
