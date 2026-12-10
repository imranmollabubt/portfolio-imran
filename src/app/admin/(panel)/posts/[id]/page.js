import { notFound } from "next/navigation";
import RecordEditor from "@/components/admin/RecordEditor";
import { serverClient } from "@/lib/supabase/server";
import { postSchema, postSidebarSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

const BLANK = { title: "", summary: "", body: "", status: "draft", published_at: new Date().toISOString().slice(0, 10), category: "General", tags: [], cover: "", featured: false, slug: "", seo_title: "", seo_description: "" };

export default async function EditPost({ params }) {
  const { id } = await params;
  let initial = BLANK;
  if (id !== "new") {
    const sb = await serverClient();
    const { data } = await sb.from("posts").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    initial = Object.fromEntries(Object.keys(BLANK).map((k) => [k, data[k] ?? BLANK[k]]));
  }
  return <RecordEditor table="posts" id={id === "new" ? null : id} initial={initial} main={postSchema} side={postSidebarSchema} backHref="/admin/posts/" viewBase="/insights/" title="New post" />;
}
