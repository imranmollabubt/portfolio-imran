"use client";
import { useMemo, useState } from "react";
import { PostCard, Empty } from "./ui";
import Icon from "./Icon";

const PER_PAGE = 10;

// Every post is in the HTML; category, search, sort and paging only change what's shown.
export default function PostBrowser({ posts }) {
  const cats = useMemo(() => ["All", ...new Set(posts.map((p) => p.category))], [posts]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);
  const query = q.trim().toLowerCase();
  let list = posts.filter((p) => (cat === "All" || p.category === cat) && (!query || [p.title, p.summary, p.category, ...(p.tags || [])].join(" ").toLowerCase().includes(query)));
  if (sort === "old") list = [...list].reverse();
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const cur = Math.min(page, pages);
  const shown = list.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);
  const reset = (fn) => (v) => (fn(v), setPage(1));

  if (!posts.length) return <Empty>The first articles are on their way. Check back soon.</Empty>;

  return (
    <>
      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filter by category">
          {cats.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? "active" : ""} onClick={() => reset(setCat)(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="toolbar-right">
          <label className="search">
            <Icon name="search" className="icon" />
            <span className="sr-only">Search articles</span>
            <input type="search" placeholder="Search articles" value={q} onChange={(e) => reset(setQ)(e.target.value)} />
          </label>
          <label className="select">
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="new">Newest first</option>
              <option value="old">Oldest first</option>
            </select>
          </label>
        </div>
      </div>
      {shown.length ? (
        <div className="post-list">
          {shown.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      ) : (
        <Empty>No articles match your search.</Empty>
      )}
      {pages > 1 ? (
        <nav className="pager" aria-label="Pages">
          <button type="button" disabled={cur === 1} onClick={() => setPage(cur - 1)}>
            Previous
          </button>
          <span className="muted small">
            Page {cur} of {pages}
          </span>
          <button type="button" disabled={cur === pages} onClick={() => setPage(cur + 1)}>
            Next
          </button>
        </nav>
      ) : null}
    </>
  );
}
