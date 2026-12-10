import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { serverClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/supabase/config";
import { getSettings } from "@/lib/content";
import { signOut } from "../actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }) {
  if (!hasSupabase) redirect("/admin/login/");
  const sb = await serverClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/admin/login/");
  let { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) ({ data: isAdmin } = await sb.rpc("claim_admin"));
  if (!isAdmin)
    return (
      <div className="a-login">
        <div className="a-card a-login-card">
          <h1>No access</h1>
          <p className="a-intro">The account {user.email} is not the owner of this site.</p>
          <form action={signOut}>
            <button className="a-btn a-btn-block">Sign out</button>
          </form>
        </div>
      </div>
    );
  const [{ count: messages }, { count: comments }, s] = await Promise.all([
    sb.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    sb.from("comments").select("id", { count: "exact", head: true }).eq("status", "pending"),
    getSettings(),
  ]);
  return (
    <AdminShell email={user.email} name={s.profile.name} badges={{ messages, comments }}>
      {children}
    </AdminShell>
  );
}
