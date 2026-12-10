import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import { Prose, ProjectCard, SectionHead, CtaBand } from "@/components/ui";
import Lightbox from "@/components/Lightbox";
import { asset } from "@/lib/asset";
import { renderMarkdown } from "@/lib/markdown";
import { getProjects, getProject } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  const all = getProjects();
  return all.length ? all.map((p) => ({ slug: p.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return { title: p.title, description: p.summary, openGraph: { images: p.cover ? [asset(p.cover)] : [] } };
}

function youtubeEmbed(url) {
  const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const others = getProjects().filter((x) => x.slug !== p.slug).slice(0, 3);
  const embed = youtubeEmbed(p.videoUrl);
  const gallery = (p.gallery || []).filter((g) => g && g.image);

  return (
    <>
      <section className="page-header">
        <div className="container narrow-left">
          <p className="breadcrumbs">
            <Link href="/projects/">Projects</Link> / <span>{p.title}</span>
          </p>
          <div className="meta-row">
            {p.type ? <span className="tag">{p.type}</span> : null}
            {p.status ? <span className="muted small">{p.status}</span> : null}
          </div>
          <h1>{p.title}</h1>
          {p.summary ? <p className="lead">{p.summary}</p> : null}
          <div className="btn-row">
            {p.liveUrl ? (
              <a href={p.liveUrl} className="btn btn-primary" target="_blank" rel="noopener">
                Live demo <Icon name="external" />
              </a>
            ) : null}
            {p.githubUrl ? (
              <a href={p.githubUrl} className="btn btn-outline" target="_blank" rel="noopener">
                <Icon name="github" /> Source code
              </a>
            ) : null}
            {p.videoUrl && !embed ? (
              <a href={p.videoUrl} className="btn btn-outline" target="_blank" rel="noopener">
                <Icon name="play" /> Watch video
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {p.cover ? (
        <div className="container">
          <img src={asset(p.cover)} alt="" className="cover-img" />
        </div>
      ) : null}

      <section className="section">
        <div className="container case-grid">
          <div className="case-main">
            {p.problem ? (
              <>
                <h2>The challenge</h2>
                <p>{p.problem}</p>
              </>
            ) : null}
            {p.body ? <Prose html={renderMarkdown(p.body)} /> : null}
            {p.results ? (
              <>
                <h2>Results</h2>
                <p>{p.results}</p>
              </>
            ) : null}
            {embed ? (
              <div className="video">
                <iframe src={embed} title={`${p.title} video`} allowFullScreen loading="lazy" />
              </div>
            ) : null}
          </div>
          <aside className="case-aside card pad">
            {p.role ? (
              <>
                <p className="eyebrow small">My role</p>
                <p>{p.role}</p>
              </>
            ) : null}
            {p.stack?.length ? (
              <>
                <p className="eyebrow small mt-3">Tools & technology</p>
                <ul className="chips">
                  {p.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </>
            ) : null}
            {p.metrics?.length ? (
              <dl className="metrics mt-3">
                {p.metrics.map((m) => (
                  <div key={m.label}>
                    <dd>{m.value}</dd>
                    <dt>{m.label}</dt>
                  </div>
                ))}
              </dl>
            ) : null}
          </aside>
        </div>
      </section>

      {gallery.length ? (
        <section className="section pt-0">
          <div className="container">
            <h2 className="mb-3">Screenshots</h2>
            <Lightbox photos={gallery} />
          </div>
        </section>
      ) : null}

      {others.length ? (
        <section className="section alt">
          <div className="container">
            <SectionHead title="More projects" link={{ href: "/projects/", label: "All projects" }} />
            <div className="grid grid-3">
              {others.map((o) => (
                <ProjectCard key={o.slug} project={o} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <CtaBand title="Want something like this?" text="Let's talk about what your organisation needs." />
    </>
  );
}
