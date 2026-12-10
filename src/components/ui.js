import Link from "next/link";
import Icon from "./Icon";
import { asset } from "@/lib/asset";
import { formatDate } from "@/lib/format";

export function PageHeader({ eyebrow, title, intro, children }) {
  return (
    <section className="page-header">
      <div className="container narrow-left">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {intro ? <p className="lead">{intro}</p> : null}
        {children}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, intro, link }) {
  return (
    <div className="section-head">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2>{title}</h2>
        {intro ? <p className="muted section-intro">{intro}</p> : null}
      </div>
      {link ? (
        <Link href={link.href} className="text-link">
          {link.label} <Icon name="arrow" className="icon icon-inline" />
        </Link>
      ) : null}
    </div>
  );
}

function Placeholder({ title }) {
  const letters = String(title || "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="placeholder" aria-hidden>
      <span>{letters}</span>
    </div>
  );
}

export function ProjectCard({ project }) {
  const p = project;
  return (
    <article className="card card-link">
      <div className="card-media">{p.cover ? <img src={asset(p.cover)} alt="" loading="lazy" /> : <Placeholder title={p.title} />}</div>
      <div className="card-body">
        <div className="meta-row">
          {p.type ? <span className="tag">{p.type}</span> : null}
          {p.status ? <span className="muted small">{p.status}</span> : null}
        </div>
        <h3>
          <Link href={`/projects/${p.slug}/`} className="stretched">
            {p.title}
          </Link>
        </h3>
        <p className="muted">{p.summary}</p>
        {p.stack?.length ? (
          <ul className="chips">
            {p.stack.slice(0, 5).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

export function PostCard({ post, compact = false }) {
  return (
    <article className={`post-card card-link ${compact ? "compact" : ""}`}>
      {post.cover && !compact ? (
        <div className="post-thumb">
          <img src={asset(post.cover)} alt="" loading="lazy" />
        </div>
      ) : null}
      <div>
        <div className="meta-row">
          <span className="tag">{post.category}</span>
          <span className="muted small">
            {formatDate(post.date)} · {post.readingTime} min read
          </span>
        </div>
        <h3>
          <Link href={`/insights/${post.slug}/`} className="stretched">
            {post.title}
          </Link>
        </h3>
        {post.summary ? <p className="muted">{post.summary}</p> : null}
      </div>
    </article>
  );
}

export function CtaBand({ title = "Let's work together", text, primary = { href: "/contact/", label: "Get in touch" }, secondary }) {
  return (
    <section className="section">
      <div className="container">
        <div className="cta-band">
          <div>
            <h2>{title}</h2>
            {text ? <p>{text}</p> : null}
          </div>
          <div className="btn-row">
            <Link href={primary.href} className="btn btn-light">
              {primary.label}
            </Link>
            {secondary ? (
              <Link href={secondary.href} className="btn btn-ghost-light">
                {secondary.label}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Prose({ html }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>;
}
