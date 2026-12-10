import Link from "next/link";
import Icon from "@/components/Icon";
import { PageHeader, CtaBand, Empty } from "@/components/ui";
import { getServices } from "@/lib/content";

export const metadata = { title: "Services", description: "IT infrastructure, networking, MIS dashboards and training." };

export default async function Services() {
  const services = await getServices();
  return (
    <>
      <PageHeader eyebrow="Services" title="How I can help" intro="Practical, well-documented IT for growing organisations, from the network up to the management dashboard." />
      <section className="section pt-0">
        <div className="container">
          {services.length ? (
            <div className="grid grid-2">
              {services.map((s) => (
                <div key={s.title} className="card pad service">
                  <span className="service-icon">
                    <Icon name={s.icon || "server"} />
                  </span>
                  <h3>{s.title}</h3>
                  {s.summary ? <p className="muted">{s.summary}</p> : null}
                  {s.includes?.length ? (
                    <ul className="check-list mt-2">
                      {s.includes.map((x) => (
                        <li key={x}>
                          <Icon name="check" className="icon icon-accent" />
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <Link href="/contact/" className="text-link mt-3">
                    Ask about this <Icon name="arrow" className="icon icon-inline" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <Empty>Services will be listed here soon.</Empty>
          )}
        </div>
      </section>
      <CtaBand title="Not sure where to start?" text="Describe your situation and I'll suggest the right next step." />
    </>
  );
}
