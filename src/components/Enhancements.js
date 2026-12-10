"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

const REVEAL = ".section-head, .card, .post-card, .timeline-item, .stats > div, .cta-band, .album, .page-header .container > *";

// Small touches that run after the page loads: fade-in on scroll, counting numbers,
// copy buttons on code blocks and a back-to-top button. Content is fully visible without JavaScript.
export default function Enhancements() {
  const pathname = usePathname();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Fade-in on scroll
    const els = [...document.querySelectorAll(REVEAL)].filter((el) => !el.closest(".palette, .lightbox"));
    let io;
    if (!reduce && "IntersectionObserver" in window) {
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.95) el.classList.add("reveal");
      });
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              const siblings = [...e.target.parentElement.children].filter((c) => c.classList.contains("reveal"));
              e.target.style.transitionDelay = `${Math.min(siblings.indexOf(e.target), 4) * 70}ms`;
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          }),
        { rootMargin: "0px 0px -8% 0px" }
      );
      els.filter((el) => el.classList.contains("reveal")).forEach((el) => io.observe(el));
    }

    // Count-up numbers
    const counters = document.querySelectorAll("[data-count]");
    let cio;
    if (!reduce && "IntersectionObserver" in window) {
      cio = new IntersectionObserver((entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          cio.unobserve(e.target);
          const el = e.target;
          const m = el.dataset.count.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
          if (!m) return;
          const [, pre, num, post] = m;
          const target = parseFloat(num);
          const dec = (num.split(".")[1] || "").length;
          const t0 = performance.now();
          const step = (t) => {
            const p = Math.min(1, (t - t0) / 1200);
            const v = target * (1 - Math.pow(1 - p, 3));
            el.textContent = pre + v.toFixed(dec) + post;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        })
      );
      counters.forEach((c) => cio.observe(c));
    }

    // Copy buttons on code blocks
    document.querySelectorAll(".prose pre").forEach((pre) => {
      if (pre.querySelector(".copy-btn")) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "copy-btn";
      b.textContent = "Copy";
      b.onclick = async () => {
        try {
          await navigator.clipboard.writeText(pre.querySelector("code")?.innerText || pre.innerText);
          b.textContent = "Copied";
          setTimeout(() => (b.textContent = "Copy"), 1500);
        } catch {}
      };
      pre.appendChild(b);
    });

    const onScroll = () => setShowTop(window.scrollY > 900);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io?.disconnect();
      cio?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return (
    <button type="button" className={`to-top ${showTop ? "show" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top" tabIndex={showTop ? 0 : -1}>
      <Icon name="arrow" />
    </button>
  );
}
