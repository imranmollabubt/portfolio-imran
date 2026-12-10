"use client";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

// Saves the message to the admin inbox (/admin/messages). If a Web3Forms key is set,
// it is also emailed to you. Your email address is never shown on the site.
export default function ContactForm({ accessKey, types = [], name }) {
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return;
    const sb = browserClient();
    if (!sb && !accessKey) {
      setState("error");
      setError("The contact form isn't connected yet. Please reach out on LinkedIn instead.");
      return;
    }
    setState("sending");
    try {
      if (sb) {
        const { error: dbError } = await sb.from("messages").insert({
          name: data.name.trim(),
          email: data.email.trim(),
          enquiry_type: data.type || "General",
          subject: (data.subject || "").trim(),
          body: data.message.trim(),
        });
        if (dbError) throw dbError;
      }
      if (accessKey) {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: accessKey,
            subject: `[${data.type}] ${data.subject || "New message from your website"}`,
            from_name: `${name} website`,
            name: data.name,
            email: data.email,
            enquiry_type: data.type,
            message: data.message,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!sb && !json.success) throw new Error(json.message || "Sending failed");
      }
      setState("sent");
      form.reset();
    } catch (err) {
      setState("error");
      setError("Sorry, the message couldn't be sent. Please try again, or reach out on LinkedIn.");
    }
  }

  if (state === "sent")
    return (
      <div className="form-success" role="status">
        <h2 className="h3">Thank you!</h2>
        <p>Your message is on its way. I'll reply as soon as I can.</p>
        <button type="button" className="btn btn-outline mt-3" onClick={() => setState("idle")}>
          Send another message
        </button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="form">
      <div className="form-row">
        <label>
          Your name
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
      </div>
      <label>
        What's it about?
        <select name="type" defaultValue={types[0]}>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        Subject
        <input name="subject" />
      </label>
      <label>
        Message
        <textarea name="message" rows={6} required />
      </label>
      <input type="checkbox" name="botcheck" className="hp" tabIndex={-1} autoComplete="off" aria-hidden />
      {state === "error" ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
