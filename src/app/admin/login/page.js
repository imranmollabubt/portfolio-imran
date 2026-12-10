"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase/browser";

export default function Login() {
  const router = useRouter();
  const sb = browserClient();
  const [mode, setMode] = useState("signin");
  const [hasAdmin, setHasAdmin] = useState(true);
  const [state, setState] = useState({ busy: false, error: "", info: "" });

  useEffect(() => {
    sb?.rpc("admin_exists").then(({ data }) => setHasAdmin(data !== false));
  }, [sb]);

  if (!sb)
    return (
      <div className="a-login">
        <div className="a-card a-login-card">
          <h1>Admin not connected yet</h1>
          <p className="a-intro">The database isn't connected to this copy of the site. Once it is, you can sign in here.</p>
        </div>
      </div>
    );

  async function submit(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    setState({ busy: true, error: "", info: "" });
    if (mode === "reset") {
      const { error } = await sb.auth.resetPasswordForEmail(d.email, { redirectTo: `${location.origin}/admin/login/?reset=1` });
      return setState({ busy: false, error: error?.message || "", info: error ? "" : "Check your email for a link to set a new password." });
    }
    const fn = mode === "signup" ? sb.auth.signUp({ email: d.email, password: d.password }) : sb.auth.signInWithPassword({ email: d.email, password: d.password });
    const { data, error } = await fn;
    if (error) return setState({ busy: false, error: error.message, info: "" });
    if (!data.session) return setState({ busy: false, error: "", info: "Check your email to confirm your account, then sign in." });
    await sb.rpc("claim_admin");
    router.replace("/admin/");
    router.refresh();
  }

  return (
    <div className="a-login">
      <form className="a-card a-login-card" onSubmit={submit}>
        <span className="brand-mark">IM</span>
        <h1>{mode === "signup" ? "Create your admin account" : mode === "reset" ? "Reset password" : "Sign in to your site"}</h1>
        {!hasAdmin && mode === "signin" ? (
          <p className="a-notice">
            First time here? <button type="button" className="a-link" onClick={() => setMode("signup")}>Create your admin account</button>. The first account becomes the site owner.
          </p>
        ) : null}
        <label className="a-label">
          Email
          <input className="a-input" name="email" type="email" required autoComplete="email" />
        </label>
        {mode !== "reset" ? (
          <label className="a-label">
            Password
            <input className="a-input" name="password" type="password" required minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
          </label>
        ) : null}
        {state.error ? <p className="a-error">{state.error}</p> : null}
        {state.info ? <p className="a-ok">{state.info}</p> : null}
        <button className="a-btn a-btn-primary a-btn-block" disabled={state.busy}>
          {state.busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}
        </button>
        <div className="a-login-links">
          {mode !== "signin" ? (
            <button type="button" className="a-link" onClick={() => setMode("signin")}>
              Back to sign in
            </button>
          ) : (
            <button type="button" className="a-link" onClick={() => setMode("reset")}>
              Forgot password?
            </button>
          )}
          <a href="/" className="a-link">
            ← Back to site
          </a>
        </div>
      </form>
    </div>
  );
}
