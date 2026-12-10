import DocumentEditor from "@/components/admin/DocumentEditor";
import { serverClient } from "@/lib/supabase/server";
import { normalizeSettings } from "@/lib/content";
import { siteSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

export default async function Settings() {
  const sb = await serverClient();
  const { data } = await sb.from("documents").select("data").eq("key", "site").maybeSingle();
  const raw = data?.data || {};
  const initial = { ...raw, features: normalizeSettings(raw).features };
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>Profile & settings</h1>
          <p className="a-intro">Your name, photo, CV, home page text, menu, features, colours and SEO.</p>
        </div>
      </div>
      <DocumentEditor docKey="site" initial={initial} fields={siteSchema} />
    </>
  );
}
