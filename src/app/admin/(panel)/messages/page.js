import Inbox from "@/components/admin/Inbox";
import { serverClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Messages({ searchParams }) {
  const { open } = await searchParams;
  const sb = await serverClient();
  const { data } = await sb.from("messages").select("*").order("created_at", { ascending: false }).limit(500);
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>Inbox</h1>
          <p className="a-intro">Messages sent through your contact form.</p>
        </div>
      </div>
      <Inbox rows={data || []} openId={open || null} />
    </>
  );
}
