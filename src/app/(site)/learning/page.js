import Icon from "@/components/Icon";
import { PageHeader, CtaBand, Empty } from "@/components/ui";
import { asset } from "@/lib/asset";
import { getLearning } from "@/lib/content";

export const metadata = { title: "Learning", description: "Trainings, workshops, videos and guides." };

export default async function Learning() {
  const items = await getLearning();
  return (
    <>
      <PageHeader eyebrow="Learning" title="Teaching and training" intro="I enjoy making technology understandable. Here are the courses, workshops and resources I've created or delivered." />
      <section className="section pt-0">
        <div className="container">
          {items.length ? (
            <div className="grid grid-3">
              {items.map((x) => (
                <article key={x.title} className="card">
                  {x.image ? (
                    <div className="card-media">
                      <img src={asset(x.image)} alt="" loading="lazy" />
                    </div>
                  ) : null}
                  <div className="card-body">
                    <div className="meta-row">
                      {x.type ? <span className="tag">{x.type}</span> : null}
                      {x.date ? <span className="muted small">{x.date}</span> : null}
                    </div>
                    <h3>{x.title}</h3>
                    {x.description ? <p className="muted">{x.description}</p> : null}
                    {x.link ? (
                      <a href={asset(x.link)} className="text-link mt-2" target="_blank" rel="noopener">
                        Open <Icon name="external" className="icon icon-inline" />
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <Empty>Learning resources are coming soon.</Empty>
          )}
        </div>
      </section>
      <CtaBand title="Training for your team?" text="I run hands-on sessions on networking, Microsoft 365, security and practical AI." primary={{ href: "/contact/", label: "Request a workshop" }} />
    </>
  );
}
