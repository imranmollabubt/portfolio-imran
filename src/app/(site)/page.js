import Link from "next/link";
import Icon from "@/components/Icon";
import SocialIcon from "@/components/SocialIcon";
import { SectionHead, ProjectCard, PostCard, CtaBand } from "@/components/ui";
import { Testimonials } from "@/components/Testimonials";
import { asset } from "@/lib/asset";
import { getSettings, getProjects, getPosts, getExperience, getAchievements, getTestimonials } from "@/lib/content";

const EXPLORE = {
  "/about/": "My story, career timeline, skills and certifications.",
  "/projects/": "Infrastructure work I've delivered and the tools I'm building.",
  "/insights/": "Practical articles on networking, systems, MIS and AI at work.",
  "/services/": "How I can help your organisation with IT, networks and MIS.",
  "/learning/": "Trainings, workshops and learning resources.",
  "/gallery/": "Photos from work, trainings and events.",
  "/contact/": "Jobs, consulting, training or speaking: send a message.",
};

export default async function Home() {
  const s = await getSettings();
  const { profile } = s;
  const projects = await getProjects();
  const featured = [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)].slice(0, 3);
  const posts = (await getPosts()).slice(0, 3);
  const current = (await getExperience()).find((e) => e.type === "work");
  const certs = (await getAchievements()).slice(0, 4);
  const testimonials = await getTestimonials();
  const navHrefs = new Set(s.nav.map((n) => n.href));
  const explore = s.nav.filter((n) => n.href !== "/" && EXPLORE[n.href] && !["/projects/", "/insights/", "/contact/"].includes(n.href)).slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            {profile.eyebrow ? <p className="eyebrow">{profile.eyebrow}</p> : null}
            <h1>{profile.name}</h1>
            {profile.tagline ? <p className="hero-tagline">{profile.tagline}</p> : null}
            {profile.shortBio ? <p className="lead muted">{profile.shortBio}</p> : null}
            <div className="btn-row">
              <Link href="/projects/" className="btn btn-primary">
                View my work <Icon name="arrow" />
              </Link>
              <Link href="/contact/" className="btn btn-outline">
                Contact me
              </Link>
            </div>
            <div className="hero-meta">
              {profile.availability ? (
                <span className="status">
                  <span className="dot" /> {profile.availability}
                </span>
              ) : null}
              {profile.location ? (
                <span className="muted">
                  <Icon name="pin" className="icon icon-inline" /> {profile.location}
                </span>
              ) : null}
              <span className="hero-socials">
                {s.socials.map((x) => (
                  <a key={x.url} href={x.url} target="_blank" rel="noopener" aria-label={x.label || x.platform}>
                    <SocialIcon name={x.platform} className="icon" />
                  </a>
                ))}
              </span>
            </div>
          </div>
          {profile.photo ? (
            <div className="hero-photo">
              <img src={asset(profile.photo)} alt={`Portrait of ${profile.name}`} width="480" height="560" />
              {profile.title ? <p className="photo-caption">{profile.title}</p> : null}
            </div>
          ) : null}
        </div>
        {s.stats.length ? (
          <div className="container">
            <dl className="stats">
              {s.stats.map((x) => (
                <div key={x.label}>
                  <dt>{x.label}</dt>
                  <dd data-count={x.value}>{x.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </section>

      {s.expertise.length ? (
        <section className="section">
          <div className="container">
            <SectionHead eyebrow="What I do" title="Areas of expertise" link={navHrefs.has("/services/") ? { href: "/services/", label: "See services" } : null} />
            <div className="grid grid-4">
              {s.expertise.map((x, i) => (
                <div key={x.title} className="card pad numbered">
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{x.title}</h3>
                  <p className="muted">{x.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {featured.length ? (
        <section className="section alt">
          <div className="container">
            <SectionHead eyebrow="Selected work" title="Featured projects" link={{ href: "/projects/", label: "All projects" }} />
            <div className="grid grid-3">
              {featured.map((p) => (
                <ProjectCard key={p.slug} project={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Experience & credentials" title="Proven in practice" link={{ href: "/about/", label: "Full profile" }} />
          <div className="grid grid-2">
            {current ? (
              <div className="card pad">
                <p className="eyebrow small">Current role</p>
                <h3>{current.title}</h3>
                <p className="muted">
                  {current.organization}
                  {current.start ? ` · since ${current.start}` : ""}
                </p>
                <p className="mt-2">{(current.description || "").split("\n")[0]}</p>
              </div>
            ) : null}
            {certs.length ? (
              <div className="card pad">
                <p className="eyebrow small">Certifications & milestones</p>
                <ul className="check-list">
                  {certs.map((c) => (
                    <li key={c.title}>
                      <Icon name="award" className="icon icon-accent" />
                      <span>
                        <strong>{c.title}</strong>
                        <span className="muted small">
                          {" "}
                          {[c.issuer, c.date].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {posts.length ? (
        <section className="section alt">
          <div className="container">
            <SectionHead eyebrow="Thinking & writing" title="Latest insights" link={{ href: "/insights/", label: "All articles" }} />
            <div className="post-list">
              {posts.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {testimonials.length ? (
        <section className="section">
          <div className="container">
            <SectionHead eyebrow="Kind words" title="What people say" />
            <Testimonials items={testimonials.slice(0, 3)} />
          </div>
        </section>
      ) : null}

      {explore.length ? (
        <section className="section">
          <div className="container">
            <SectionHead eyebrow="Continue exploring" title="Find what you need" />
            <div className="grid grid-4">
              {explore.map((n) => (
                <Link key={n.href} href={n.href} className="card pad explore-card">
                  <h3>{n.label}</h3>
                  <p className="muted">{EXPLORE[n.href]}</p>
                  <span className="text-link">
                    Open <Icon name="arrow" className="icon icon-inline" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand text={s.contact.intro} secondary={profile.cv ? null : { href: "/about/", label: "About me" }} />
    </>
  );
}
