"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Tracks unsaved changes, Ctrl+S to save, and a small status message.
export function useEditor(initial, save) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(value) !== saved;
  const ref = useRef();
  ref.current = { value, save };

  const doSave = useCallback(async (override) => {
    setBusy(true);
    setStatus(null);
    const v = override ?? ref.current.value;
    const res = await ref.current.save(v);
    setBusy(false);
    if (res?.ok) {
      setSaved(JSON.stringify(v));
      if (override) setValue(v);
      setStatus({ ok: true, text: "Saved. The live site is updated." });
      setTimeout(() => setStatus((s) => (s?.ok ? null : s)), 4000);
    } else setStatus({ ok: false, text: res?.error || "Could not save." });
    return res;
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        doSave();
      }
    };
    const onLeave = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [doSave, dirty]);

  return { value, setValue, dirty, busy, status, save: doSave };
}

export function SaveBar({ dirty, busy, status, onSave, children }) {
  return (
    <div className="a-savebar">
      <div className="a-savebar-status" role="status">
        {status ? <span className={status.ok ? "ok" : "err"}>{status.text}</span> : dirty ? <span className="warn">Unsaved changes</span> : <span className="muted">All changes saved</span>}
      </div>
      <div className="a-row">
        {children}
        <button type="button" className="a-btn a-btn-primary" onClick={() => onSave()} disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}
