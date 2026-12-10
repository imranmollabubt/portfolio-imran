"use client";
import { useState } from "react";
import SocialIcon from "./SocialIcon";
import Icon from "./Icon";

export default function ShareButtons({ url, title }) {
  const [copied, setCopied] = useState(false);
  const link = url.startsWith("http") ? url : typeof window !== "undefined" ? window.location.href : url;
  const u = encodeURIComponent(link);
  const t = encodeURIComponent(title);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <div className="share">
      <span className="muted small">Share this article</span>
      <a className="icon-btn" href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener" aria-label="Share on LinkedIn">
        <SocialIcon name="linkedin" className="icon" />
      </a>
      <a className="icon-btn" href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener" aria-label="Share on Facebook">
        <SocialIcon name="facebook" className="icon" />
      </a>
      <a className="icon-btn" href={`https://x.com/intent/post?url=${u}&text=${t}`} target="_blank" rel="noopener" aria-label="Share on X">
        <SocialIcon name="x" className="icon" />
      </a>
      <a className="icon-btn" href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener" aria-label="Share on WhatsApp">
        <Icon name="external" />
      </a>
      <button type="button" className="btn btn-small btn-outline" onClick={copy}>
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}
