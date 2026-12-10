import Link from "next/link";
import { notFound } from "next/navigation";
import { Prose, PostCard, CtaBand } from "@/components/ui";
import ShareButtons from "@/components/ShareButtons";
import { asset } from "@/lib/asset";
import { renderMarkdown } from "@/lib/markdown";
import { getPosts, getPost, getSettings, formatDate } from "@/lib/content";

export const dynamicParams = false;
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

export function generateStaticParams() {
  const all = getPosts();
  return all.length ? all.map((p) => ({ slug: p.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    openGraph: { type: "article", title: p.title, description: p.summary, publishedTime: p.date, images: p.cover ? [asset(p.cover)] : [] },
  };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { profile } = getSettings();
  const all = getPosts();
  const related = [...all.filter((p) => p.slug !== post.slug && p.category === post.category), ...all.filter((p) => p.slug !== post.slug && p.category !== post.category)].slice(0, 3);
  const url = `${SITE_URL}/insights/${post.slug}/`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    author: { "@type": "Person", name: profile.name },
    image: post.cover ? SITE_URL + post.cover : undefined,
    mainEntityOfPage: url,
  };

  return (
    <>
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
        <div className="container narrow section pt-2">
          <Prose html={renderMarkdown(post.body)} />
          {post.tags?.length ? (
            <ul className="chips mt-3">
              {post.tags.map((t) => (
                <li key={t}>#{t}</li>
              ))}
            </ul>
          ) : null}
          <ShareButtons url={url} title={post.title} />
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
