"use client";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

export default function Newsletter({ compact = false }) {
  const [state, setState] = useState("idle");
  const sb = browserClient();
  if (!sb) return null;
  async function onSubmit(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    if (d.company) return;
    setState("sending");
    const { error } = await sb.rpc("subscribe", { p_email: d.email });
    setState(error ? "error" : "done");
  }
  return (
    <div className={`newsletter ${compact ? "compact" : ""}`}>
      <div>
        <p className="newsletter-title">Get new articles by email</p>
        <p className="muted small">Practical IT, networking and MIS notes. No spam, unsubscribe any time.</p>
      </div>
      {state === "done" ? (
        <p className="form-success-inline" role="status">
          You're subscribed. Thank you!
        </p>
      ) : (
        <form onSubmit={onSubmit} className="newsletter-form">
          <label className="sr-only" htmlFor={compact ? "nl-email-c" : "nl-email"}>
            Email address
          </label>
          <input id={compact ? "nl-email-c" : "nl-email"} name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
          <input name="company" className="hp" tabIndex={-1} autoComplete="off" aria-hidden />
          <button className="btn btn-primary" disabled={state === "sending"}>
            {state === "sending" ? "…" : "Subscribe"}
          </button>
          {state === "error" ? (
            <p className="form-error small" role="alert">
              That didn't work. Check the address and try again.
            </p>
          ) : null}
        </form>
      )}
    </div>
  );
}
