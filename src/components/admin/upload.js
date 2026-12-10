"use client";
import { browserClient } from "@/lib/supabase/browser";

const clean = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-60);

// Uploads a file to the "media" storage bucket and returns its public URL.
export async function uploadFile(file, folder = "uploads") {
  const sb = browserClient();
  if (!sb) throw new Error("Database not connected.");
  if (file.size > 15 * 1024 * 1024) throw new Error("File is larger than 15 MB.");
  const d = new Date();
  const path = `${folder}/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${Date.now().toString(36)}-${clean(file.name)}`;
  const { error } = await sb.storage.from("media").upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type || undefined });
  if (error) throw error;
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}
