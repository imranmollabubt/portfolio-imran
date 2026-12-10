import { notFound } from "next/navigation";
import RecordEditor from "@/components/admin/RecordEditor";
import { serverClient } from "@/lib/supabase/server";
import { projectSchema, projectSidebarSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

const BLANK = { title: "", summary: "", problem: "", body: "", results: "", metrics: [], gallery: [], published: true, featured: false, type: "Tool", status: "", sort_order: 10, cover: "", role: "", stack: [], live_url: "", github_url: "", video_url: "", slug: "" };

export default async function EditProject({ params }) {
  const { id } = await params;
  let initial = BLANK;
  if (id !== "new") {
    const sb = await serverClient();
    const { data } = await sb.from("projects").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    initial = Object.fromEntries(Object.keys(BLANK).map((k) => [k, data[k] ?? BLANK[k]]));
  }
  return <RecordEditor table="projects" id={id === "new" ? null : id} initial={initial} main={projectSchema} side={projectSidebarSchema} backHref="/admin/projects/" viewBase="/projects/" title="New project" />;
}
