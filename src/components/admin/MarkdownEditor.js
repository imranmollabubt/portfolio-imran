"use client";
import { useMemo, useRef, useState } from "react";
import { Marked } from "marked";
import { uploadFile } from "./upload";

const md = new Marked({ gfm: true, breaks: false });

const TOOLS = [
  { k: "h2", label: "H2", title: "Heading", line: "## " },
  { k: "h3", label: "H3", title: "Sub-heading", line: "### " },
  { k: "b", label: "B", title: "Bold (Ctrl+B)", wrap: ["**", "**"] },
  { k: "i", label: "I", title: "Italic (Ctrl+I)", wrap: ["_", "_"] },
  { k: "link", label: "Link", title: "Link (Ctrl+K)", wrap: ["[", "](https://)"] },
  { k: "ul", label: "• List", title: "Bullet list", line: "- " },
  { k: "ol", label: "1. List", title: "Numbered list", line: "1. " },
  { k: "quote", label: "❝", title: "Quote", line: "> " },
  { k: "code", label: "</>", title: "Code block", wrap: ["\n```\n", "\n```\n"] },
  { k: "table", label: "Table", title: "Table", insert: "\n| Column | Column |\n| --- | --- |\n| Text | Text |\n" },
  { k: "hr", label: "—", title: "Divider", insert: "\n\n---\n\n" },
];

export default function MarkdownEditor({ value, onChange }) {
  const [tab, setTab] = useState("write");
  const [busy, setBusy] = useState(false);
  const ta = useRef(null);
  const file = useRef(null);
  const html = useMemo(() => (tab === "preview" ? md.parse(value || "") : ""), [tab, value]);
  const words = (value || "").split(/\s+/).filter(Boolean).length;

  const apply = (tool) => {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const v = value || "";
    const sel = v.slice(a, b);
    let next, cursor;
    if (tool.wrap) {
      next = v.slice(0, a) + tool.wrap[0] + (sel || "text") + tool.wrap[1] + v.slice(b);
      cursor = a + tool.wrap[0].length + (sel || "text").length;
    } else if (tool.line) {
      const start = v.lastIndexOf("\n", a - 1) + 1;
      const block = v.slice(start, b);
      const done = block
        .split("\n")
        .map((l, i) => (tool.k === "ol" ? `${i + 1}. ` : tool.line) + l.replace(/^(#{1,6} |[-*] |\d+\. |> )/, ""))
        .join("\n");
      next = v.slice(0, start) + done + v.slice(b);
      cursor = start + done.length;
    } else {
      next = v.slice(0, a) + tool.insert + v.slice(b);
      cursor = a + tool.insert.length;
    }
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  };

  const insertImages = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    const el = ta.current;
    const pos = el ? el.selectionStart : (value || "").length;
    let text = "";
    for (const f of files) {
      if (!f.type.startsWith("image/")) continue;
      try {
        const url = await uploadFile(f, "images");
        text += `\n![${f.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ")}](${url})\n`;
      } catch (e) {
        alert(e.message);
      }
    }
    const v = value || "";
    onChange(v.slice(0, pos) + text + v.slice(pos));
    setBusy(false);
  };

  const onKeyDown = (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    const t = { b: "b", i: "i", k: "link" }[k];
    if (t) {
      e.preventDefault();
      apply(TOOLS.find((x) => x.k === t));
    }
  };

  return (
    <div className="a-md">
      <div className="a-md-bar">
        <div className="a-md-tabs">
          <button type="button" className={tab === "write" ? "on" : ""} onClick={() => setTab("write")}>
            Write
          </button>
          <button type="button" className={tab === "preview" ? "on" : ""} onClick={() => setTab("preview")}>
            Preview
          </button>
        </div>
        {tab === "write" ? (
          <div className="a-md-tools">
            {TOOLS.map((t) => (
              <button key={t.k} type="button" title={t.title} onClick={() => apply(t)}>
                {t.label}
              </button>
            ))}
            <button type="button" title="Insert image" onClick={() => file.current?.click()} disabled={busy}>
              {busy ? "Uploading…" : "🖼 Image"}
            </button>
            <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => insertImages([...e.target.files])} />
          </div>
        ) : null}
      </div>
      {tab === "write" ? (
        <textarea
          ref={ta}
          className="a-md-text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onDrop={(e) => {
            if (e.dataTransfer.files?.length) {
              e.preventDefault();
              insertImages([...e.dataTransfer.files]);
            }
          }}
          onPaste={(e) => {
            const imgs = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith("image/"));
            if (imgs.length) {
              e.preventDefault();
              insertImages(imgs);
            }
          }}
          placeholder="Start writing… You can paste or drop images here."
          spellCheck
        />
      ) : (
        <div className="a-md-preview prose" dangerouslySetInnerHTML={{ __html: html || "<p class='muted'>Nothing to preview yet.</p>" }} />
      )}
      <div className="a-md-foot">
        <span>
          {words.toLocaleString("en")} words · {Math.max(1, Math.round(words / 220))} min read
        </span>
        <a href="https://www.markdownguide.org/cheat-sheet/" target="_blank" rel="noopener">
          Formatting help
        </a>
      </div>
    </div>
  );
}
