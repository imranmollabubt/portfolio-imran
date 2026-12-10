import SubscriberList from "@/components/admin/SubscriberList";
import { serverClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Subscribers() {
  const sb = await serverClient();
  const { data } = await sb.from("subscribers").select("id, email, created_at").order("created_at", { ascending: false });
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>Subscribers</h1>
          <p className="a-intro">People who signed up for new articles. Export the list to use with Mailchimp, Brevo or Gmail.</p>
        </div>
      </div>
      <SubscriberList rows={data || []} />
    </>
  );
}
