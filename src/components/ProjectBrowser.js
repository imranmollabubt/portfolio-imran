"use client";
import { useMemo, useState } from "react";
import { ProjectCard, Empty } from "./ui";
import Icon from "./Icon";

// All cards are rendered as HTML first; the filter and search only hide cards.
export default function ProjectBrowser({ projects }) {
  const types = useMemo(() => ["All", ...new Set(projects.map((p) => p.type).filter(Boolean))], [projects]);
  const [type, setType] = useState("All");
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const shown = projects.filter(
    (p) =>
      (type === "All" || p.type === type) &&
      (!query || [p.title, p.summary, p.role, ...(p.stack || [])].join(" ").toLowerCase().includes(query))
  );
  return (
    <>
      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filter by type">
          {types.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={type === t} className={type === t ? "active" : ""} onClick={() => setType(t)}>
              {t}
            </button>
          ))}
        </div>
        <label className="search">
          <Icon name="search" className="icon" />
          <span className="sr-only">Search projects</span>
          <input type="search" placeholder="Search projects" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      {shown.length ? (
        <div className="grid grid-3">
          {shown.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      ) : (
        <Empty>No projects match your search.</Empty>
      )}
    </>
  );
}
