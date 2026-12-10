import Link from "next/link";
import RecordTable from "@/components/admin/RecordTable";
import { serverClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Gallery() {
  const sb = await serverClient();
  const { data } = await sb.from("albums").select("id, title, slug, album_date, published, photos").order("album_date", { ascending: false, nullsFirst: false });
  const rows = (data || []).map((a) => ({ ...a, cover: a.photos?.[0]?.image || "", _filter: a.published ? "visible" : "hidden", _badge: a.published ? "" : "Hidden", _badgeTone: "muted" }));
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>Gallery</h1>
          <p className="a-intro">Photo albums for your Gallery page. Upload many photos at once.</p>
        </div>
        <Link href="/admin/gallery/new/" className="a-btn a-btn-primary">
          + New album
        </Link>
      </div>
      <RecordTable
        rows={rows}
        kind="albums"
        base="/admin/gallery/"
        columns={[
          { k: "album_date", l: "Date", date: true },
          { k: "photos", l: "Photos", num: true },
        ]}
      />
    </>
  );
}
