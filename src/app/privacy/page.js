import { PageHeader, Prose } from "@/components/ui";
import { renderMarkdown } from "@/lib/markdown";
import { getPage, formatDate } from "@/lib/content";

export const metadata = { title: "Privacy policy" };

export default function Privacy() {
  const p = getPage("privacy") || { title: "Privacy policy", body: "" };
  return (
    <>
      <PageHeader title={p.title} intro={p.updated ? `Last updated ${formatDate(p.updated)}` : null} />
      <section className="section pt-0">
        <div className="container narrow">
          <Prose html={renderMarkdown(p.body)} />
        </div>
      </section>
    </>
  );
}
