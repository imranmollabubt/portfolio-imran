"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "@/app/admin/actions";

const NAV = [
  { group: "Overview", items: [{ href: "/admin/", label: "Dashboard", icon: "▦", exact: true }] },
  {
    group: "Content",
    items: [
      { href: "/admin/posts/", label: "Blog posts", icon: "✎" },
      { href: "/admin/projects/", label: "Projects", icon: "◆" },
      { href: "/admin/gallery/", label: "Gallery", icon: "▣" },
      { href: "/admin/media/", label: "Media library", icon: "⧉" },
    ],
  },
  {
    group: "Pages",
    items: [
      { href: "/admin/content/experience/", label: "Experience", icon: "•" },
      { href: "/admin/content/skills/", label: "Skills", icon: "•" },
      { href: "/admin/content/achievements/", label: "Certifications", icon: "•" },
      { href: "/admin/content/testimonials/", label: "Testimonials", icon: "•" },
      { href: "/admin/content/services/", label: "Services", icon: "•" },
      { href: "/admin/content/learning/", label: "Learning", icon: "•" },
      { href: "/admin/content/privacy/", label: "Privacy policy", icon: "•" },
    ],
  },
  {
    group: "Audience",
    items: [
      { href: "/admin/messages/", label: "Inbox", icon: "✉", badge: "messages" },
      { href: "/admin/comments/", label: "Comments", icon: "💬", badge: "comments" },
      { href: "/admin/subscribers/", label: "Subscribers", icon: "★" },
    ],
  },
  { group: "Site", items: [{ href: "/admin/settings/", label: "Profile & settings", icon: "⚙" }] },
];

export default function AdminShell({ children, email, badges = {}, name }) {
  const path = usePathname() || "";
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = (it) => (it.exact ? path === it.href || path === it.href.slice(0, -1) : path.startsWith(it.href));
  return (
    <div className="a-shell">
      <aside className={`a-sidebar ${open ? "open" : ""}`}>
        <div className="a-brand">
          <span className="brand-mark">{(name || "A").split(/\s+/).map((w) => w[0]).slice(0, 2).join("")}</span>
          <div>
            <strong>{name}</strong>
            <small>Admin</small>
          </div>
        </div>
        <nav>
          {NAV.map((g) => (
            <div key={g.group} className="a-nav-group">
              <p>{g.group}</p>
              {g.items.map((it) => (
                <Link key={it.href} href={it.href} className={active(it) ? "on" : ""}>
                  <span className="a-nav-icon" aria-hidden>
                    {it.icon}
                  </span>
                  {it.label}
                  {it.badge && badges[it.badge] ? <span className="a-count">{badges[it.badge]}</span> : null}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="a-sidebar-foot">
          <a href="/" target="_blank" rel="noopener" className="a-btn a-btn-ghost a-btn-block">
            View site ↗
          </a>
          <form action={signOut}>
            <button className="a-btn a-btn-ghost a-btn-block">Sign out</button>
          </form>
          <small title={email}>{email}</small>
        </div>
      </aside>
      <div className="a-content">
        <header className="a-topbar">
          <button type="button" className="a-btn a-btn-ghost a-menu" onClick={() => setOpen(!open)} aria-expanded={open}>
            ☰ Menu
          </button>
          <span className="a-topbar-title">{name} · Admin</span>
        </header>
        <div className="a-page">{children}</div>
      </div>
      {open ? <div className="a-scrim" onClick={() => setOpen(false)} /> : null}
    </div>
  );
}
