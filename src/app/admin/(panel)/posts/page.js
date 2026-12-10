import Link from "next/link";
import RecordTable from "@/components/admin/RecordTable";
import { serverClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Posts() {
  const sb = await serverClient();
  const { data = [] } = await sb.from("posts").select("id, title, slug, category, status, published_at, views, likes, cover, featured").order("published_at", { ascending: false });
  const today = new Date().toISOString().slice(0, 10);
  const rows = (data || []).map((p) => {
    const scheduled = p.status === "published" && p.published_at > today;
    return { ...p, _filter: p.status, _badge: p.status === "draft" ? "Draft" : scheduled ? "Scheduled" : p.featured ? "Featured" : "", _badgeTone: p.status === "draft" ? "muted" : scheduled ? "warn" : "ok" };
  });
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>Blog posts</h1>
          <p className="a-intro">Write, schedule and publish articles for your Insights page.</p>
        </div>
        <Link href="/admin/posts/new/" className="a-btn a-btn-primary">
          + New post
        </Link>
      </div>
      <RecordTable
        rows={rows}
        kind="posts"
        base="/admin/posts/"
        filters={[
          { v: "published", l: "Published" },
          { v: "draft", l: "Drafts" },
        ]}
        columns={[
          { k: "category", l: "Category" },
          { k: "published_at", l: "Date", date: true },
          { k: "views", l: "Views", num: true },
          { k: "likes", l: "Likes", num: true },
        ]}
      />
    </>
  );
}
