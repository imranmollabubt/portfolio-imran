"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteRecord } from "@/app/admin/actions";

export default function SubscriberList({ rows }) {
  const router = useRouter();
  const [list, setList] = useState(rows);
  const [copied, setCopied] = useState(false);
  const csv = () => {
    const text = "email,subscribed\n" + list.map((s) => `${s.email},${s.created_at.slice(0, 10)}`).join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "subscribers.csv" });
    a.click();
    URL.revokeObjectURL(url);
  };
  const copy = async () => {
    await navigator.clipboard.writeText(list.map((s) => s.email).join(", "));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const del = async (id) => {
    if (!confirm("Remove this subscriber?")) return;
    setList((l) => l.filter((s) => s.id !== id));
    await deleteRecord("subscribers", id);
    router.refresh();
  };
  return (
    <div className="a-card">
      <div className="a-table-tools">
        <strong>{list.length} subscriber{list.length === 1 ? "" : "s"}</strong>
        <div className="a-row">
          <button type="button" className="a-btn a-btn-sm" onClick={copy} disabled={!list.length}>
            {copied ? "Copied" : "Copy all emails"}
          </button>
          <button type="button" className="a-btn a-btn-sm a-btn-primary" onClick={csv} disabled={!list.length}>
            Download CSV
          </button>
        </div>
      </div>
      {list.length ? (
        <table className="a-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Subscribed</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id}>
                <td>{s.email}</td>
                <td>{new Date(s.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                <td className="a-actions">
                  <button type="button" className="a-btn a-btn-sm a-btn-ghost danger" onClick={() => del(s.id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="a-empty">No subscribers yet.</p>
      )}
    </div>
  );
}
