"use client";
import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

export default function LikeButton({ slug, initial = 0 }) {
  const [count, setCount] = useState(initial);
  const [liked, setLiked] = useState(false);
  const [pop, setPop] = useState(false);
  const key = `liked:${slug}`;
  useEffect(() => {
    try {
      setLiked(localStorage.getItem(key) === "1");
    } catch {}
  }, [key]);
  if (!browserClient()) return null;
  const like = async () => {
    if (liked) return;
    setLiked(true);
    setPop(true);
    setCount((c) => c + 1);
    try {
      localStorage.setItem(key, "1");
    } catch {}
    const { data } = await browserClient().rpc("like_post", { p_slug: slug });
    if (typeof data === "number") setCount(data);
  };
  return (
    <button type="button" className={`like-btn ${liked ? "liked" : ""} ${pop ? "pop" : ""}`} onClick={like} aria-pressed={liked} aria-label={liked ? "You liked this article" : "Like this article"}>
      <svg viewBox="0 0 24 24" className="icon" aria-hidden>
        <path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.4 3.2 4.5 7 4.5c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.8 0 5.9 3.9 4.5 7.2C19.5 16.4 12 21 12 21z" />
      </svg>
      <span>{count > 0 ? count : "Like"}</span>
    </button>
  );
}
