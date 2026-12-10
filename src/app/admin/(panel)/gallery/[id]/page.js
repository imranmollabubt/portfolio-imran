import { notFound } from "next/navigation";
import RecordEditor from "@/components/admin/RecordEditor";
import { serverClient } from "@/lib/supabase/server";
import { albumSchema, albumSidebarSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

const BLANK = { title: "", description: "", photos: [], published: true, album_date: new Date().toISOString().slice(0, 10), slug: "" };

export default async function EditAlbum({ params }) {
  const { id } = await params;
  let initial = BLANK;
  if (id !== "new") {
    const sb = await serverClient();
    const { data } = await sb.from("albums").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    initial = Object.fromEntries(Object.keys(BLANK).map((k) => [k, data[k] ?? BLANK[k]]));
  }
  return <RecordEditor table="albums" id={id === "new" ? null : id} initial={initial} main={albumSchema} side={albumSidebarSchema} backHref="/admin/gallery/" viewBase="/gallery/#" title="New album" />;
}
