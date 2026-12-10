import Link from "next/link";
import Icon from "@/components/Icon";
import { PageHeader, SectionHead, Prose, CtaBand } from "@/components/ui";
import { Testimonials } from "@/components/Testimonials";
import { asset } from "@/lib/asset";
import { renderMarkdown } from "@/lib/markdown";
import { getSettings, getExperience, getSkills, getAchievements, getTestimonials } from "@/lib/content";

export const metadata = { title: "About", description: "Career, skills, education and certifications." };

function Entry({ e }) {
  const lines = (e.description || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const intro = lines.filter((l) => !l.startsWith("•"));
  const bullets = lines.filter((l) => l.startsWith("•")).map((l) => l.replace(/^•\s*/, ""));
  return (
    <li className="timeline-item">
      <p className="timeline-date">
        {e.start}
        {e.end ? ` – ${e.end}` : ""}
      </p>
      <div>
        <h3>{e.title}</h3>
        <p className="muted">{[e.organization, e.location].filter(Boolean).join(" · ")}</p>
        {intro.map((l, i) => (
          <p key={i} className="mt-2">
            {l}
          </p>
        ))}
        {bullets.length ? (
          <ul className="bullets">
            {bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

export default async function About() {
  const { profile } = await getSettings();
  const exp = await getExperience();
  const work = exp.filter((e) => e.type !== "education");
  const edu = exp.filter((e) => e.type === "education");
  const skills = await getSkills();
  const groups = [...new Set(skills.map((s) => s.category || "Other"))].map((c) => ({ c, items: skills.filter((s) => (s.category || "Other") === c) }));
  const certs = await getAchievements();
  const testimonials = await getTestimonials();

  return (
    <>
      <PageHeader eyebrow="About" title={`Hi, I'm ${profile.name.split(" ")[0]}.`} intro={profile.tagline}>
        <div className="btn-row">
          {profile.cv ? (
            <a href={asset(profile.cv)} className="btn btn-primary" target="_blank" rel="noopener">
              <Icon name="download" /> Download CV
            </a>
          ) : null}
          <Link href="/contact/" className="btn btn-outline">
            Contact me
          </Link>
        </div>
      </PageHeader>

      <section className="section pt-0">
        <div className="container about-grid">
          <div>
            <Prose html={renderMarkdown(profile.bio)} />
          </div>
          {profile.photo ? (
            <aside className="about-aside">
              <img src={asset(profile.photo)} alt={`Portrait of ${profile.name}`} className="rounded-img" />
              <dl className="facts">
                {profile.title ? (
                  <>
                    <dt>Role</dt>
                    <dd>{profile.title}</dd>
                  </>
                ) : null}
                {profile.location ? (
                  <>
                    <dt>Based in</dt>
                    <dd>{profile.location}</dd>
                  </>
                ) : null}
                {profile.availability ? (
                  <>
                    <dt>Status</dt>
                    <dd>{profile.availability}</dd>
                  </>
                ) : null}
              </dl>
            </aside>
          ) : null}
        </div>
      </section>

      {work.length ? (
        <section className="section alt" id="experience">
          <div className="container">
            <SectionHead eyebrow="Career" title="Experience" />
            <ol className="timeline">
              {work.map((e, i) => (
                <Entry key={i} e={e} />
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {groups.length ? (
        <section className="section" id="skills">
          <div className="container">
            <SectionHead eyebrow="Expertise" title="Skills" />
            <div className="grid grid-3">
              {groups.map((g) => (
                <div key={g.c} className="card pad">
                  <h3>{g.c}</h3>
                  <ul className="chips mt-2">
                    {g.items.map((s) => (
                      <li key={s.name}>{s.name}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {certs.length ? (
        <section className="section alt" id="certifications">
          <div className="container">
            <SectionHead eyebrow="Proof" title="Certifications & achievements" />
            <div className="grid grid-2">
              {certs.map((c) => (
                <div key={c.title} className="card pad cert">
                  {c.image ? <img src={asset(c.image)} alt="" className="cert-img" loading="lazy" /> : <Icon name="award" className="icon icon-lg icon-accent" />}
                  <div>
                    <h3>{c.title}</h3>
                    <p className="muted small">{[c.issuer, c.date].filter(Boolean).join(" · ")}</p>
                    {c.description ? <p className="mt-1">{c.description}</p> : null}
                    {c.link ? (
                      <a href={c.link} target="_blank" rel="noopener" className="text-link small">
                        View credential <Icon name="external" className="icon icon-inline" />
                      </a>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {edu.length ? (
        <section className="section" id="education">
          <div className="container">
            <SectionHead eyebrow="Education" title="Education" />
            <ol className="timeline">
              {edu.map((e, i) => (
                <Entry key={i} e={e} />
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {testimonials.length ? (
        <section className="section alt">
          <div className="container">
            <SectionHead eyebrow="Kind words" title="Testimonials" />
            <Testimonials items={testimonials} />
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  );
}
