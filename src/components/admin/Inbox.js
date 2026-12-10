"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { setMessageRead, deleteRecord } from "@/app/admin/actions";

const when = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function Inbox({ rows, openId }) {
  const router = useRouter();
  const [list, setList] = useState(rows);
  const [sel, setSel] = useState(openId || rows[0]?.id || null);
  const [f, setF] = useState("all");
  useEffect(() => setList(rows), [rows]);
  const cur = list.find((m) => m.id === sel);

  useEffect(() => {
    if (cur && !cur.is_read) {
      setList((l) => l.map((m) => (m.id === cur.id ? { ...m, is_read: true } : m)));
      setMessageRead(cur.id, true).then(() => router.refresh());
    }
  }, [cur, router]);

  const shown = list.filter((m) => f === "all" || (f === "unread" ? !m.is_read : m.enquiry_type === f));
  const types = [...new Set(list.map((m) => m.enquiry_type))];
  const remove = async () => {
    if (!confirm("Delete this message?")) return;
    await deleteRecord("messages", cur.id);
    setList((l) => l.filter((m) => m.id !== cur.id));
    setSel(null);
    router.refresh();
  };
  const unread = async () => {
    await setMessageRead(cur.id, false);
    setList((l) => l.map((m) => (m.id === cur.id ? { ...m, is_read: false } : m)));
    setSel(null);
    router.refresh();
  };

  if (!list.length) return <div className="a-card a-pad"><p className="a-empty">No messages yet. When someone uses your contact form, it appears here.</p></div>;

  return (
    <div className="a-inbox a-card">
      <div className="a-inbox-list">
        <div className="a-seg a-seg-wrap">
          {["all", "unread", ...types].map((t) => (
            <button key={t} type="button" className={f === t ? "on" : ""} onClick={() => setF(t)}>
              {t === "all" ? "All" : t === "unread" ? "Unread" : t}
            </button>
          ))}
        </div>
        <ul>
          {shown.map((m) => (
            <li key={m.id}>
              <button type="button" className={`${m.id === sel ? "sel" : ""} ${m.is_read ? "" : "unread"}`} onClick={() => setSel(m.id)}>
                <span className="a-row-between">
                  <strong>{m.name}</strong>
                  <span className="a-hint">{new Date(m.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                </span>
                <span className="a-ellipsis">{m.subject || m.body}</span>
                <span className="a-badge muted">{m.enquiry_type}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="a-inbox-view">
        {cur ? (
          <>
            <div className="a-row-between">
              <div>
                <h2>{cur.subject || "(no subject)"}</h2>
                <p className="a-hint">
                  {cur.name} · <a href={`mailto:${cur.email}`}>{cur.email}</a> · {when(cur.created_at)}
                </p>
              </div>
              <span className="a-badge">{cur.enquiry_type}</span>
            </div>
            <div className="a-message-body">{cur.body}</div>
            <div className="a-row">
              <a className="a-btn a-btn-primary" href={`mailto:${cur.email}?subject=${encodeURIComponent("Re: " + (cur.subject || cur.enquiry_type))}`}>
                Reply by email
              </a>
              <button type="button" className="a-btn" onClick={unread}>
                Mark unread
              </button>
              <button type="button" className="a-btn a-btn-ghost danger" onClick={remove}>
                Delete
              </button>
            </div>
          </>
        ) : (
          <p className="a-empty">Select a message.</p>
        )}
      </div>
    </div>
  );
}
