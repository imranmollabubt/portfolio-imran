"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { setCommentStatus, deleteRecord } from "@/app/admin/actions";

export default function CommentList({ rows }) {
  const router = useRouter();
  const [list, setList] = useState(rows);
  const [f, setF] = useState("pending");
  const shown = list.filter((c) => f === "all" || c.status === f);
  const set = async (id, status) => {
    setList((l) => l.map((c) => (c.id === id ? { ...c, status } : c)));
    await setCommentStatus(id, status);
    router.refresh();
  };
  const del = async (id) => {
    if (!confirm("Delete this comment?")) return;
    setList((l) => l.filter((c) => c.id !== id));
    await deleteRecord("comments", id);
    router.refresh();
  };
  return (
    <div className="a-card">
      <div className="a-table-tools">
        <div className="a-seg">
          {["pending", "approved", "spam", "all"].map((s) => (
            <button key={s} type="button" className={f === s ? "on" : ""} onClick={() => setF(s)}>
              {s[0].toUpperCase() + s.slice(1)} ({s === "all" ? list.length : list.filter((c) => c.status === s).length})
            </button>
          ))}
        </div>
      </div>
      {shown.length ? (
        <ul className="a-comments">
          {shown.map((c) => (
            <li key={c.id}>
              <div className="a-row-between">
                <div>
                  <strong>{c.name}</strong> {c.email ? <span className="a-hint">{c.email}</span> : null}
                  <p className="a-hint">
                    on{" "}
                    <a href={`/insights/${c.posts?.slug}/`} target="_blank" rel="noopener">
                      {c.posts?.title}
                    </a>{" "}
                    · {new Date(c.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <span className={`a-badge ${c.status === "approved" ? "ok" : c.status === "spam" ? "muted" : "warn"}`}>{c.status}</span>
              </div>
              <p className="a-comment-body">{c.body}</p>
              <div className="a-row">
                {c.status !== "approved" ? (
                  <button type="button" className="a-btn a-btn-sm a-btn-primary" onClick={() => set(c.id, "approved")}>
                    Approve
                  </button>
                ) : (
                  <button type="button" className="a-btn a-btn-sm" onClick={() => set(c.id, "pending")}>
                    Unapprove
                  </button>
                )}
                {c.status !== "spam" ? (
                  <button type="button" className="a-btn a-btn-sm" onClick={() => set(c.id, "spam")}>
                    Spam
                  </button>
                ) : null}
                <button type="button" className="a-btn a-btn-sm a-btn-ghost danger" onClick={() => del(c.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="a-empty">No {f === "all" ? "" : f} comments.</p>
      )}
    </div>
  );
}
