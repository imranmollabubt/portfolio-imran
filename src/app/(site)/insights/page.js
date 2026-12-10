import { PageHeader } from "@/components/ui";
import PostBrowser from "@/components/PostBrowser";
import { getPosts } from "@/lib/content";

export const metadata = { title: "Insights", description: "Practical articles on networking, systems, MIS and AI at work." };

export default async function Insights() {
  const posts = (await getPosts()).map(({ body, ...p }) => p);
  return (
    <>
      <PageHeader eyebrow="Insights" title="Notes from the field" intro="Practical write-ups on networking, MikroTik, Windows Server, cloud, ERP and MIS reporting, AI tools and IT careers." />
      <section className="section pt-0">
        <div className="container">
          <PostBrowser posts={posts} />
        </div>
      </section>
    </>
  );
}
