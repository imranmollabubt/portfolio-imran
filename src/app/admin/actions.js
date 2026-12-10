"use server";
// Everything the admin panel saves goes through these server actions.
// The database's Row Level Security also checks that the user is an admin.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase/server";
import { LISTS } from "@/lib/admin/schemas";

const DOC_KEYS = new Set(["site", "privacy", ...Object.keys(LISTS)]);

async function admin() {
  const sb = await serverClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) throw new Error("Please sign in again.");
  const { data: ok } = await sb.rpc("is_admin");
  if (!ok) throw new Error("This account is not an admin.");
  return sb;
}

const refresh = () => revalidatePath("/", "layout");
const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
const fail = (error) => ({ ok: false, error: error?.message?.includes("duplicate key") ? "That web address is already used. Change the web address field." : error?.message || "Something went wrong." });

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));

export async function saveDocument(key, data) {
  if (!DOC_KEYS.has(key)) return { ok: false, error: "Unknown section." };
  try {
    const sb = await admin();
    const { error } = await sb.from("documents").upsert({ key, data });
    if (error) return fail(error);
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

const TABLES = {
  posts: ["title", "slug", "summary", "body", "cover", "category", "tags", "featured", "status", "published_at", "seo_title", "seo_description"],
  projects: ["title", "slug", "type", "status", "featured", "sort_order", "published", "summary", "cover", "problem", "body", "results", "role", "stack", "metrics", "gallery", "live_url", "github_url", "video_url"],
  albums: ["title", "slug", "description", "album_date", "photos", "published"],
};

export async function saveRecord(table, id, values) {
  if (!TABLES[table]) return { ok: false, error: "Unknown table." };
  try {
    const sb = await admin();
    const row = pick(values, TABLES[table]);
    row.slug = slugify(row.slug || row.title);
    if (!row.title?.trim()) return { ok: false, error: "Please add a title." };
    if (!row.slug) return { ok: false, error: "Please add a web address." };
    if ("sort_order" in row) row.sort_order = Number(row.sort_order) || 99;
    if ("album_date" in row && !row.album_date) row.album_date = null;
    if ("published_at" in row && !row.published_at) row.published_at = new Date().toISOString().slice(0, 10);
    const q = id ? sb.from(table).update(row).eq("id", id) : sb.from(table).insert(row);
    const { data, error } = await q.select("id, slug").single();
    if (error) return fail(error);
    refresh();
    return { ok: true, id: data.id, slug: data.slug };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteRecord(table, id) {
  if (!TABLES[table] && !["comments", "messages", "subscribers"].includes(table)) return { ok: false, error: "Unknown table." };
  try {
    const sb = await admin();
    const { error } = await sb.from(table).delete().eq("id", id);
    if (error) return fail(error);
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function duplicatePost(id) {
  try {
    const sb = await admin();
    const { data: p, error } = await sb.from("posts").select("*").eq("id", id).single();
    if (error) return fail(error);
    const row = pick(p, TABLES.posts);
    row.title = `${p.title} (copy)`;
    row.slug = `${p.slug}-copy-${Date.now().toString(36)}`;
    row.status = "draft";
    const { data, error: e2 } = await sb.from("posts").insert(row).select("id").single();
    if (e2) return fail(e2);
    return { ok: true, id: data.id };
  } catch (e) {
    return fail(e);
  }
}

export async function setCommentStatus(id, status) {
  if (!["pending", "approved", "spam"].includes(status)) return { ok: false };
  try {
    const sb = await admin();
    const { error } = await sb.from("comments").update({ status }).eq("id", id);
    if (error) return fail(error);
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function setMessageRead(id, is_read) {
  try {
    const sb = await admin();
    const { error } = await sb.from("messages").update({ is_read: !!is_read }).eq("id", id);
    if (error) return fail(error);
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function refreshSite() {
  await admin();
  refresh();
  return { ok: true };
}

export async function signOut() {
  const sb = await serverClient();
  await sb.auth.signOut();
  redirect("/admin/login/");
}
