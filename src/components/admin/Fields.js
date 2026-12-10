"use client";
import { useId, useRef, useState } from "react";
import MarkdownEditor from "./MarkdownEditor";
import { uploadFile } from "./upload";
import Icon from "../Icon";

export function ImageInput({ value, onChange, accept = "image/*", kind = "image" }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ref = useRef(null);
  const pick = async (file) => {
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      onChange(await uploadFile(file, kind === "image" ? "images" : "files"));
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div
      className={`a-upload ${busy ? "busy" : ""}`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        pick(e.dataTransfer.files?.[0]);
      }}
    >
      {value && kind === "image" ? <img src={value} alt="" className="a-thumb" /> : null}
      {value && kind !== "image" ? (
        <a href={value} target="_blank" rel="noopener" className="a-file-link">
          {decodeURIComponent(value.split("/").pop())}
        </a>
      ) : null}
      <div className="a-upload-actions">
        <button type="button" className="a-btn a-btn-sm" onClick={() => ref.current?.click()} disabled={busy}>
          {busy ? "Uploading…" : value ? "Replace" : kind === "image" ? "Upload image" : "Upload file"}
        </button>
        {value ? (
          <button type="button" className="a-btn a-btn-sm a-btn-ghost" onClick={() => onChange("")}>
            Remove
          </button>
        ) : null}
        <span className="a-hint">or drop a file here</span>
      </div>
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => pick(e.target.files?.[0])} />
      <input type="text" className="a-input a-url" value={value || ""} placeholder="…or paste a link" onChange={(e) => onChange(e.target.value)} />
      {err ? <p className="a-error">{err}</p> : null}
    </div>
  );
}

function TagsInput({ value = [], onChange }) {
  const [draft, setDraft] = useState("");
  const add = (t) => {
    const v = t.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setDraft("");
  };
  return (
    <div className="a-tags">
      {value.map((t, i) => (
        <span key={t + i} className="a-tag">
          {t}
          <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>
            ×
          </button>
        </span>
      ))}
      <input
        className="a-tags-input"
        value={draft}
        placeholder="Type and press Enter"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => draft && add(draft)}
      />
    </div>
  );
}

function SelectInput({ field, value, onChange }) {
  const opts = field.options || [];
  const custom = value && !opts.includes(value);
  const [creating, setCreating] = useState(false);
  if (creating || (field.creatable && custom))
    return (
      <div className="a-row">
        <input className="a-input" value={value || ""} onChange={(e) => onChange(e.target.value)} autoFocus={creating} />
        <button type="button" className="a-btn a-btn-sm a-btn-ghost" onClick={() => (setCreating(false), onChange(opts[0] || ""))}>
          List
        </button>
      </div>
    );
  return (
    <div className="a-row">
      <select className="a-input" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        {!opts.includes(value) && value ? <option value={value}>{value}</option> : null}
        {value === undefined || value === "" ? <option value="">Choose…</option> : null}
        {opts.map((o) => (
          <option key={o} value={o}>
            {field.labels?.[o] || o}
          </option>
        ))}
      </select>
      {field.creatable ? (
        <button type="button" className="a-btn a-btn-sm a-btn-ghost" onClick={() => setCreating(true)}>
          New
        </button>
      ) : null}
    </div>
  );
}

function ListInput({ field, value = [], onChange }) {
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const items = Array.isArray(value) ? value : [];
  const set = (i, v) => onChange(items.map((x, j) => (j === i ? v : x)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpen(open === i ? j : open);
  };
  const add = () => {
    const blank = Object.fromEntries(field.fields.map((f) => [f.name, f.type === "boolean" ? true : f.type === "tags" ? [] : ""]));
    onChange([...items, blank]);
    setOpen(items.length);
  };
  const bulk = async (files) => {
    setBusy(true);
    const added = [];
    for (const f of files) {
      try {
        added.push({ [field.bulkImages]: await uploadFile(f, "images"), caption: "" });
      } catch {}
    }
    onChange([...items, ...added]);
    setBusy(false);
  };
  const label = (x, i) => {
    const s = x?.[field.summary] || x?.[field.fields[0].name];
    return typeof s === "string" && s ? s : `Item ${i + 1}`;
  };
  return (
    <div className="a-list">
      {field.bulkImages && items.length ? (
        <div className="a-photo-grid">
          {items.map((x, i) => (
            <button type="button" key={i} className={`a-photo ${open === i ? "sel" : ""}`} onClick={() => setOpen(open === i ? null : i)}>
              {x[field.bulkImages] ? <img src={x[field.bulkImages]} alt="" /> : <span>{i + 1}</span>}
            </button>
          ))}
        </div>
      ) : null}
      {items.map((x, i) =>
        field.bulkImages && open !== i ? null : (
          <div key={i} className={`a-list-item ${open === i ? "open" : ""}`}>
            <div className="a-list-head">
              <button type="button" className="a-list-title" onClick={() => setOpen(open === i ? null : i)}>
                <Icon name="arrow" className={`icon a-chev ${open === i ? "rot" : ""}`} />
                {label(x, i)}
                {x?.enabled === false ? <span className="a-badge">hidden</span> : null}
              </button>
              <div className="a-list-tools">
                <button type="button" title="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                  ↑
                </button>
                <button type="button" title="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                  ↓
                </button>
                <button type="button" title="Remove" className="danger" onClick={() => confirm("Remove this item?") && (onChange(items.filter((_, j) => j !== i)), setOpen(null))}>
                  ✕
                </button>
              </div>
            </div>
            {open === i ? (
              <div className="a-list-body">
                <FieldGroup fields={field.fields} value={x || {}} onChange={(v) => set(i, v)} />
              </div>
            ) : null}
          </div>
        )
      )}
      <div className="a-row">
        <button type="button" className="a-btn a-btn-sm" onClick={add}>
          + Add {field.itemLabel || "item"}
        </button>
        {field.bulkImages ? (
          <label className="a-btn a-btn-sm a-btn-primary">
            {busy ? "Uploading…" : "+ Upload photos"}
            <input type="file" accept="image/*" multiple hidden onChange={(e) => bulk([...e.target.files])} />
          </label>
        ) : null}
      </div>
    </div>
  );
}

export function Field({ field, value, onChange }) {
  const id = useId();
  let input;
  switch (field.type) {
    case "text":
      input = <textarea id={id} className="a-input" rows={field.rows || 3} value={value || ""} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "markdown":
      input = <MarkdownEditor value={value || ""} onChange={onChange} />;
      break;
    case "image":
      input = <ImageInput value={value} onChange={onChange} />;
      break;
    case "file":
      input = <ImageInput value={value} onChange={onChange} accept=".pdf,.doc,.docx,.ppt,.pptx,.zip" kind="file" />;
      break;
    case "boolean":
      return (
        <label className="a-check">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <span>{field.label}</span>
          {field.help ? <small className="a-hint block">{field.help}</small> : null}
        </label>
      );
    case "number":
      input = <input id={id} type="number" className="a-input" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} />;
      break;
    case "date":
      input = <input id={id} type="date" className="a-input" value={(value || "").slice(0, 10)} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "color":
      input = (
        <div className="a-row">
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(value || "") ? value : "#0f5fa6"} onChange={(e) => onChange(e.target.value)} className="a-color" />
          <input id={id} className="a-input" value={value || ""} onChange={(e) => onChange(e.target.value)} />
          {["#0f5fa6", "#0f766e", "#7c3aed", "#b45309", "#be123c", "#1f2937"].map((c) => (
            <button key={c} type="button" className="a-swatch" style={{ background: c }} aria-label={c} onClick={() => onChange(c)} />
          ))}
        </div>
      );
      break;
    case "select":
      input = <SelectInput field={field} value={value} onChange={onChange} />;
      break;
    case "tags":
      input = <TagsInput value={Array.isArray(value) ? value : []} onChange={onChange} />;
      break;
    case "list":
      input = <ListInput field={field} value={value} onChange={onChange} />;
      break;
    case "object":
      return (
        <fieldset className="a-fieldset">
          <legend>{field.label}</legend>
          <FieldGroup fields={field.fields} value={value || {}} onChange={onChange} />
        </fieldset>
      );
    default:
      input = (
        <div className={field.prefix ? "a-prefix" : ""}>
          {field.prefix ? <span>{field.prefix}</span> : null}
          <input id={id} className="a-input" value={value ?? ""} required={field.required} onChange={(e) => onChange(e.target.value)} />
        </div>
      );
  }
  return (
    <div className={`a-field ${field.type === "list" ? "a-field-list" : ""}`}>
      <label htmlFor={id} className="a-label">
        {field.label}
        {field.required ? <span className="a-req">*</span> : null}
      </label>
      {input}
      {field.help ? <p className="a-hint">{field.help}</p> : null}
    </div>
  );
}

export function FieldGroup({ fields, value, onChange }) {
  return fields.map((f) => <Field key={f.name} field={f} value={value?.[f.name]} onChange={(v) => onChange({ ...value, [f.name]: v })} />);
}
