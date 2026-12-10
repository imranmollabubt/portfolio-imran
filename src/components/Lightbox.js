"use client";
import { useCallback, useEffect, useState } from "react";
import { asset } from "@/lib/asset";
import Icon from "./Icon";

// A photo grid; clicking a photo opens it full screen. Arrow keys move, Esc closes.
export default function Lightbox({ photos }) {
  const [i, setI] = useState(-1);
  const close = useCallback(() => setI(-1), []);
  const move = useCallback((d) => setI((x) => (x + d + photos.length) % photos.length), [photos.length]);
  useEffect(() => {
    if (i < 0) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, close, move]);
  const cur = photos[i];
  return (
    <>
      <div className="masonry">
        {photos.map((p, n) => (
          <figure key={n}>
            <a
              href={asset(p.image)}
              onClick={(e) => {
                e.preventDefault();
                setI(n);
              }}
            >
              <img src={asset(p.image)} alt={p.caption || ""} loading="lazy" />
            </a>
            {p.caption ? <figcaption>{p.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
      {cur ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={cur.caption || "Photo"} onClick={close}>
          <button type="button" className="lb-close" onClick={close} aria-label="Close">
            <Icon name="close" />
          </button>
          {photos.length > 1 ? (
            <>
              <button type="button" className="lb-prev" onClick={(e) => (e.stopPropagation(), move(-1))} aria-label="Previous photo">
                <Icon name="arrow" />
              </button>
              <button type="button" className="lb-next" onClick={(e) => (e.stopPropagation(), move(1))} aria-label="Next photo">
                <Icon name="arrow" />
              </button>
            </>
          ) : null}
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={asset(cur.image)} alt={cur.caption || ""} />
            {cur.caption ? <figcaption>{cur.caption}</figcaption> : null}
          </figure>
        </div>
      ) : null}
    </>
  );
}
