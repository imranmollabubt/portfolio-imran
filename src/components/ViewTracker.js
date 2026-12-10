"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { browserClient } from "@/lib/supabase/browser";

// Counts one view per page visit (no cookies, no personal data).
export default function ViewTracker() {
  const pathname = usePathname();
  useEffect(() => {
    const sb = browserClient();
    if (!sb || !pathname) return;
    if (navigator.webdriver) return;
    const key = `v:${pathname}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    let ref = "";
    try {
      const r = document.referrer ? new URL(document.referrer) : null;
      if (r && r.host !== location.host) ref = r.host;
    } catch {}
    sb.rpc("track_view", { p_path: pathname, p_referrer: ref }).then(() => {}, () => {});
  }, [pathname]);
  return null;
}
