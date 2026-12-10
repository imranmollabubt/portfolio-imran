// Read-only client for public pages. No cookies, so pages can be cached.
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_KEY, hasSupabase } from "./config";

let client = null;
export function publicClient() {
  if (!hasSupabase) return null;
  if (!client) client = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
