"use client";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { formatDate } from "@/lib/format";

export default function Comments({ postId, initial = [] }) {
  const [state, setState] = useState("idle");
  const sb = browserClient();
  if (!sb || !postId) return null;

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form));
    if (d.website) return; // bots fill hidden fields
    setState("sending");
    const { error } = await sb.from("comments").insert({ post_id: postId, name: d.name.trim(), email: (d.email || "").trim(), body: d.body.trim() });
    if (error) return setState("error");
    form.reset();
    setState("sent");
  }

  return (
    <section className="comments" aria-labelledby="comments-title">
      <h2 id="comments-title" className="h3">
        {initial.length ? `${initial.length} comment${initial.length > 1 ? "s" : ""}` : "Comments"}
      </h2>
      {initial.length ? (
        <ol className="comment-list">
          {initial.map((c) => (
            <li key={c.id}>
              <div className="comment-head">
                <span className="comment-avatar" aria-hidden>
                  {c.name.trim()[0]?.toUpperCase()}
                </span>
                <strong>{c.name}</strong>
                <span className="muted small">{formatDate(String(c.created_at).slice(0, 10))}</span>
              </div>
              <p>{c.body}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="muted">Be the first to share your thoughts.</p>
      )}
      {state === "sent" ? (
        <p className="form-success-inline" role="status">
          Thanks! Your comment will appear once it's approved.
        </p>
      ) : (
        <form className="form comment-form" onSubmit={onSubmit}>
          <div className="form-row">
            <label>
              Name
              <input name="name" required maxLength={80} autoComplete="name" />
            </label>
            <label>
              Email <span className="muted small">(not published)</span>
              <input name="email" type="email" maxLength={200} autoComplete="email" />
            </label>
          </div>
          <label>
            Comment
            <textarea name="body" rows={4} required minLength={2} maxLength={3000} />
          </label>
          <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden />
          {state === "error" ? (
            <p className="form-error" role="alert">
              Sorry, your comment couldn't be sent. Please try again.
            </p>
          ) : null}
          <button className="btn btn-primary" disabled={state === "sending"}>
            {state === "sending" ? "Posting…" : "Post comment"}
          </button>
        </form>
      )}
    </section>
  );
}
