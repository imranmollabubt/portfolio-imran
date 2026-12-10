"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FieldGroup } from "./Fields";
import { useEditor, SaveBar } from "./useSave";
import { saveRecord, deleteRecord } from "@/app/admin/actions";

// Editor for a post, project or album: main fields on the left, settings on the right.
export default function RecordEditor({ table, id, initial, main, side, backHref, viewBase, title }) {
  const router = useRouter();
  const ed = useEditor(initial, async (v) => {
    const res = await saveRecord(table, id, v);
    if (res.ok) {
      if (!id) router.replace(`${backHref}${res.id}/`);
      else if (res.slug !== v.slug) ed.setValue({ ...v, slug: res.slug });
      router.refresh();
    }
    return res;
  });
  const v = ed.value;
  const isPost = table === "posts";
  const live = id && (isPost ? v.status === "published" : v.published !== false) && v.slug;

  const publish = () => ed.save({ ...v, status: "published" });
  const remove = async () => {
    if (!confirm("Delete this permanently? This can't be undone.")) return;
    const r = await deleteRecord(table, id);
    if (r.ok) router.push(backHref);
    else alert(r.error);
  };

  return (
    <div className="a-editor">
      <div className="a-page-head">
        <div>
          <Link href={backHref} className="a-back">
            ← Back
          </Link>
          <h1>{id ? v.title || "Untitled" : title}</h1>
        </div>
        <div className="a-row">
          {live ? (
            <a className="a-btn a-btn-ghost" href={viewBase.endsWith("#") ? `${viewBase}${v.slug}` : `${viewBase}${v.slug}/`} target="_blank" rel="noopener">
              View on site ↗
            </a>
          ) : null}
          {id ? (
            <button type="button" className="a-btn a-btn-ghost danger" onClick={remove}>
              Delete
            </button>
          ) : null}
        </div>
      </div>
      <div className="a-editor-grid">
        <div className="a-card a-main">
          <FieldGroup fields={main} value={v} onChange={ed.setValue} />
        </div>
        <aside className="a-card a-side">
          <FieldGroup fields={side} value={v} onChange={ed.setValue} />
        </aside>
      </div>
      <SaveBar dirty={ed.dirty} busy={ed.busy} status={ed.status} onSave={ed.save}>
        {isPost && v.status !== "published" ? (
          <button type="button" className="a-btn" onClick={publish} disabled={ed.busy}>
            Save & publish
          </button>
        ) : null}
      </SaveBar>
    </div>
  );
}
