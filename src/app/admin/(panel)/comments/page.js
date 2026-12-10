import CommentList from "@/components/admin/CommentList";
import { serverClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Comments() {
  const sb = await serverClient();
  const { data } = await sb.from("comments").select("id, name, email, body, status, created_at, posts(title, slug)").order("created_at", { ascending: false }).limit(300);
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>Comments</h1>
          <p className="a-intro">New comments wait here until you approve them.</p>
        </div>
      </div>
      <CommentList rows={data || []} />
    </>
  );
}
