"use client";
import { useCallback, useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { uploadFile } from "./upload";

const isImg = (n) => /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(n);
const size = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e3)} KB`);

async function listAll(sb, prefix = "") {
  const { data, error } = await sb.storage.from("media").list(prefix, { limit: 1000, sortBy: { column: "created_at", order: "desc" } });
  if (error) throw error;
  let out = [];
  for (const it of data || []) {
    const path = prefix ? `${prefix}/${it.name}` : it.name;
    if (!it.id) out = out.concat(await listAll(sb, path));
    else if (it.name !== ".emptyFolderPlaceholder") out.push({ ...it, path, url: sb.storage.from("media").getPublicUrl(path).data.publicUrl });
  }
  return out;
}

export default function MediaLibrary() {
  const sb = browserClient();
  const [files, setFiles] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    try {
      const all = await listAll(sb);
      all.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
      setFiles(all);
    } catch (e) {
      setErr(e.message);
      setFiles([]);
    }
  }, [sb]);
  useEffect(() => {
    load();
  }, [load]);
  const upload = async (list) => {
    setBusy(true);
    setErr("");
    for (const f of list) {
      try {
        await uploadFile(f, isImg(f.name) ? "images" : "files");
      } catch (e) {
        setErr(e.message);
      }
    }
    setBusy(false);
    load();
  };
  const del = async (path) => {
    if (!confirm("Delete this file? Pages using it will show a broken image.")) return;
    await sb.storage.from("media").remove([path]);
    load();
  };
  const copy = async (url) => {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(""), 1500);
  };
  return (
    <div
      className="a-card a-pad"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        upload([...e.dataTransfer.files]);
      }}
    >
      <div className="a-row-between">
        <span className="a-hint">{files ? `${files.length} files · drop files anywhere here to upload` : "Loading…"}</span>
        <label className="a-btn a-btn-primary">
          {busy ? "Uploading…" : "Upload files"}
          <input type="file" multiple hidden onChange={(e) => upload([...e.target.files])} />
        </label>
      </div>
      {err ? <p className="a-error">{err}</p> : null}
      {files?.length ? (
        <div className="a-media-grid">
          {files.map((f) => (
            <figure key={f.path} className="a-media">
              <a href={f.url} target="_blank" rel="noopener" className="a-media-thumb">
                {isImg(f.name) ? <img src={f.url} alt="" loading="lazy" /> : <span>{f.name.split(".").pop().toUpperCase()}</span>}
              </a>
              <figcaption>
                <span className="a-ellipsis" title={f.name}>
                  {f.name.replace(/^[a-z0-9]+-/, "")}
                </span>
                <span className="a-hint">{size(f.metadata?.size || 0)}</span>
                <span className="a-row">
                  <button type="button" className="a-btn a-btn-sm" onClick={() => copy(f.url)}>
                    {copied === f.url ? "Copied" : "Copy link"}
                  </button>
                  <button type="button" className="a-btn a-btn-sm a-btn-ghost danger" onClick={() => del(f.path)}>
                    Delete
                  </button>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : files ? (
        <p className="a-empty">No files yet. Upload images and PDFs here, or straight from any editor.</p>
      ) : null}
    </div>
  );
}
