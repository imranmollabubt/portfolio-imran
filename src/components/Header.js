"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import SearchPalette from "./SearchPalette";

function ThemeToggle() {
  const [mode, setMode] = useState(null);
  useEffect(() => setMode(document.documentElement.dataset.theme || "light"), []);
  const toggle = () => {
    const next = mode === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("mode", next);
    } catch {}
    setMode(next);
  };
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
      <Icon name={mode === "dark" ? "sun" : "moon"} />
    </button>
  );
}

export default function Header({ name, nav, cv }) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, "")));
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label={`${name}, home`}>
          <span className="brand-mark">{initials}</span>
          <span className="brand-name">{name}</span>
        </Link>
        <nav className={`main-nav ${open ? "is-open" : ""}`} aria-label="Main">
          <ul>
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={isActive(n.href) ? "active" : ""} aria-current={isActive(n.href) ? "page" : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
            {cv ? (
              <li className="nav-cv-mobile">
                <a href={cv} target="_blank" rel="noopener">
                  Download CV
                </a>
              </li>
            ) : null}
          </ul>
        </nav>
        <div className="header-actions">
          <SearchPalette />
          {cv ? (
            <a href={cv} className="btn btn-small btn-outline hide-sm" target="_blank" rel="noopener">
              <Icon name="download" /> CV
            </a>
          ) : null}
          <ThemeToggle />
          <button type="button" className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}
