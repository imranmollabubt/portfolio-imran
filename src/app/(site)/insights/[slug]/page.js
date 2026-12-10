import Link from "next/link";
import { notFound } from "next/navigation";
import { Prose, PostCard, CtaBand } from "@/components/ui";
import ShareButtons from "@/components/ShareButtons";
import LikeButton from "@/components/LikeButton";
import Comments from "@/components/Comments";
import ReadingProgress from "@/components/ReadingProgress";
import { asset } from "@/lib/asset";
import { siteUrl } from "@/lib/site";
import { renderMarkdown } from "@/lib/markdown";
import { getPosts, getPost, getSettings, getComments, formatDate } from "@/lib/content";

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return {};
  const title = p.seoTitle || p.title;
  const description = p.seoDescription || p.summary;
  return {
    title,
    description,
    alternates: { canonical: `/insights/${p.slug}/` },
    openGraph: { type: "article", title, description, publishedTime: p.date, modifiedTime: p.updatedAt, ...(p.cover ? { images: [asset(p.cover)] } : {}) },
  };
}

function toc(html) {
  const out = [];
  const re = /<h([23]) id="([^"]+)">(.*?)<\/h\1>/g;
  let m;
  while ((m = re.exec(html))) out.push({ level: Number(m[1]), id: m[2], text: m[3].replace(/<[^>]+>/g, "") });
  return out;
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const [s, all, comments] = await Promise.all([getSettings(), getPosts(), getComments(post.id)]);
  const { profile, features } = s;
  const related = [...all.filter((p) => p.slug !== post.slug && p.category === post.category), ...all.filter((p) => p.slug !== post.slug && p.category !== post.category)].slice(0, 3);
  const url = `${siteUrl()}/insights/${post.slug}/`;
  const html = renderMarkdown(post.body);
  const headings = toc(html);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updatedAt || post.date,
    author: { "@type": "Person", name: profile.name, url: siteUrl() + "/about/" },
    image: post.cover ? asset(post.cover) : `${url}opengraph-image`,
    mainEntityOfPage: url,
  };

  return (
    <>
      <ReadingProgress />
      <article>
        <header className="page-header post-header">
          <div className="container narrow">
            <p className="breadcrumbs">
              <Link href="/insights/">Insights</Link> / <span>{post.category}</span>
            </p>
            <h1>{post.title}</h1>
            {post.summary ? <p className="lead">{post.summary}</p> : null}
            <div className="byline">
              {profile.photo ? <img src={asset(profile.photo)} alt="" className="avatar" /> : null}
              <span>
                <strong>{profile.name}</strong>
                <span className="muted small block">
                  {formatDate(post.date)} · {post.readingTime} min read
                  {features.viewCounts && post.views > 0 ? ` · ${post.views.toLocaleString("en")} views` : ""}
                </span>
              </span>
            </div>
          </div>
        </header>
        {post.cover ? (
          <div className="container narrow">
            <img src={asset(post.cover)} alt="" className="cover-img" />
          </div>
        ) : null}
        <div className={`container post-layout section pt-2 ${headings.length >= 3 ? "has-toc" : ""}`}>
          {headings.length >= 3 ? (
            <aside className="toc" aria-label="On this page">
              <p className="eyebrow small">On this page</p>
              <ul>
                {headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? "sub" : ""}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
          <div className="post-body">
            <Prose html={html} />
            {post.tags?.length ? (
              <ul className="chips mt-3">
                {post.tags.map((t) => (
                  <li key={t}>#{t}</li>
                ))}
              </ul>
            ) : null}
            <div className="post-actions">
              {features.likes ? <LikeButton slug={post.slug} initial={post.likes} /> : null}
              <ShareButtons url={url} title={post.title} />
            </div>
            {features.comments ? <Comments postId={post.id} initial={comments} /> : null}
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </article>
      {related.length ? (
        <section className="section alt">
          <div className="container narrow">
            <h2 className="mb-3">Keep reading</h2>
            <div className="post-list">
              {related.map((p) => (
                <PostCard key={p.slug} post={p} compact />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <CtaBand title="Questions about this topic?" text="I'm happy to help. Send me a message." />
    </>
  );
}
