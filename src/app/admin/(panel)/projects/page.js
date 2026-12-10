import Link from "next/link";
import RecordTable from "@/components/admin/RecordTable";
import { serverClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Projects() {
  const sb = await serverClient();
  const { data } = await sb.from("projects").select("id, title, slug, type, status, featured, published, sort_order, cover").order("sort_order").order("title");
  const rows = (data || []).map((p) => ({ ...p, _filter: p.published ? "visible" : "hidden", _badge: !p.published ? "Hidden" : p.featured ? "Featured" : "", _badgeTone: p.published ? "ok" : "muted" }));
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>Projects</h1>
          <p className="a-intro">Each project gets its own case-study page. Lower order numbers show first.</p>
        </div>
        <Link href="/admin/projects/new/" className="a-btn a-btn-primary">
          + New project
        </Link>
      </div>
      <RecordTable
        rows={rows}
        kind="projects"
        base="/admin/projects/"
        filters={[
          { v: "visible", l: "Visible" },
          { v: "hidden", l: "Hidden" },
        ]}
        columns={[
          { k: "type", l: "Type" },
          { k: "status", l: "Status" },
          { k: "sort_order", l: "Order", num: true },
        ]}
      />
    </>
  );
}
