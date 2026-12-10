"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { asset } from "@/lib/asset";
import Icon from "./Icon";

let cache = null;

export default function SearchPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [items, setItems] = useState(cache || []);
  const [sel, setSel] = useState(0);
  const input = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement?.tagName || "")) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQ("");
    setSel(0);
    setTimeout(() => input.current?.focus(), 10);
    document.body.style.overflow = "hidden";
    if (!cache)
      fetch(asset("/search.json"))
        .then((r) => r.json())
        .then((d) => {
          cache = d;
          setItems(d);
        })
        .catch(() => {});
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const results = words.length
    ? items
        .map((it) => {
          const t = it.t.toLowerCase();
          const all = `${t} ${it.d} ${it.x || ""}`.toLowerCase();
          if (!words.every((w) => all.includes(w))) return null;
          const score = words.reduce((s, w) => s + (t.includes(w) ? 3 : 0) + (t.startsWith(w) ? 2 : 0), 0);
          return { ...it, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8)
    : items.filter((i) => i.k === "Page" || i.k === "Article").slice(0, 8);

  const go = (it) => {
    setOpen(false);
    router.push(it.u);
  };
  const onKeyDown = (e) => {
    if (e.key === "Escape") setOpen(false);
    if (e.key === "ArrowDown") (e.preventDefault(), setSel((s) => Math.min(s + 1, results.length - 1)));
    if (e.key === "ArrowUp") (e.preventDefault(), setSel((s) => Math.max(s - 1, 0)));
    if (e.key === "Enter" && results[sel]) go(results[sel]);
  };

  return (
    <>
      <button type="button" className="search-trigger" onClick={() => setOpen(true)} aria-label="Search the site (Ctrl+K)">
        <Icon name="search" />
        <span className="hide-md">Search</span>
        <kbd className="hide-md">Ctrl K</kbd>
      </button>
      {open ? createPortal(
        <div className="palette-backdrop" onClick={() => setOpen(false)}>
          <div className="palette" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()}>
            <label className="palette-input">
              <Icon name="search" />
              <input
                ref={input}
                value={q}
                onChange={(e) => (setQ(e.target.value), setSel(0))}
                onKeyDown={onKeyDown}
                placeholder="Search articles, projects, services…"
                aria-label="Search"
              />
              <kbd>Esc</kbd>
            </label>
            <ul className="palette-results" role="listbox">
              {results.map((r, i) => (
                <li key={r.u + r.t} role="option" aria-selected={i === sel}>
                  <button type="button" className={i === sel ? "sel" : ""} onMouseEnter={() => setSel(i)} onClick={() => go(r)}>
                    <span className="palette-kind">{r.k}</span>
                    <span className="palette-text">
                      <strong>{r.t}</strong>
                      {r.d ? <span className="muted small">{r.d}</span> : null}
                    </span>
                  </button>
                </li>
              ))}
              {!results.length ? <li className="palette-empty muted">No results for “{q}”.</li> : null}
            </ul>
          </div>
        </div>,
        document.body
      ) : null}
    </>
  );
}
