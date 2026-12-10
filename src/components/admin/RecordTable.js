"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { duplicatePost } from "@/app/admin/actions";
import { formatDate } from "@/lib/format";

// Searchable, filterable list of posts / projects / albums.
export default function RecordTable({ rows, kind, base, filters = [], columns }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [f, setF] = useState("all");
  const shown = rows.filter((r) => (f === "all" || r._filter === f) && (!q || JSON.stringify([r.title, r.category, r.type, r.slug]).toLowerCase().includes(q.toLowerCase())));
  const dup = async (id) => {
    const r = await duplicatePost(id);
    if (r.ok) router.push(`${base}${r.id}/`);
  };
  return (
    <div className="a-card">
      <div className="a-table-tools">
        <input className="a-input" placeholder={`Search ${kind}…`} value={q} onChange={(e) => setQ(e.target.value)} />
        {filters.length ? (
          <div className="a-seg">
            {[{ v: "all", l: `All (${rows.length})` }, ...filters.map((x) => ({ v: x.v, l: `${x.l} (${rows.filter((r) => r._filter === x.v).length})` }))].map((x) => (
              <button key={x.v} type="button" className={f === x.v ? "on" : ""} onClick={() => setF(x.v)}>
                {x.l}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {shown.length ? (
        <table className="a-table">
          <thead>
            <tr>
              <th>Title</th>
              {columns.map((c) => (
                <th key={c.k} className={c.num ? "num" : ""}>
                  {c.l}
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <td>
                  <div className="a-cell-title">
                    {r.cover ? <img src={r.cover} alt="" className="a-cell-thumb" /> : <span className="a-cell-thumb ph" />}
                    <div>
                      <Link href={`${base}${r.id}/`} className="a-strong">
                        {r.title}
                      </Link>
                      {r._badge ? <span className={`a-badge ${r._badgeTone || ""}`}>{r._badge}</span> : null}
                    </div>
                  </div>
                </td>
                {columns.map((c) => (
                  <td key={c.k} className={c.num ? "num" : ""}>
                    {c.date ? formatDate(String(r[c.k] || "").slice(0, 10)) : Array.isArray(r[c.k]) ? r[c.k].length : r[c.k] ?? ""}
                  </td>
                ))}
                <td className="a-actions">
                  <Link href={`${base}${r.id}/`} className="a-btn a-btn-sm">
                    Edit
                  </Link>
                  {kind === "posts" ? (
                    <button type="button" className="a-btn a-btn-sm a-btn-ghost" onClick={() => dup(r.id)}>
                      Duplicate
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="a-empty">Nothing here yet.</p>
      )}
    </div>
  );
}
