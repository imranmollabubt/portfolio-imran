import { notFound } from "next/navigation";
import DocumentEditor from "@/components/admin/DocumentEditor";
import { serverClient } from "@/lib/supabase/server";
import { LISTS, privacySchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

const PAGE_LINK = { experience: "/about/", skills: "/about/#skills", achievements: "/about/#certifications", testimonials: "/about/", services: "/services/", learning: "/learning/", privacy: "/privacy/" };

export default async function ContentPage({ params }) {
  const { key } = await params;
  const isPrivacy = key === "privacy";
  if (!LISTS[key] && !isPrivacy) notFound();
  const sb = await serverClient();
  const { data } = await sb.from("documents").select("data").eq("key", key).maybeSingle();
  const initial = data?.data ?? (isPrivacy ? { title: "Privacy policy", updated: "", body: "" } : []);
  const def = LISTS[key];
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>{isPrivacy ? "Privacy policy" : def.title}</h1>
        </div>
        <a href={PAGE_LINK[key]} target="_blank" rel="noopener" className="a-btn a-btn-ghost">
          View on site ↗
        </a>
      </div>
      <DocumentEditor
        docKey={key}
        initial={initial}
        fields={isPrivacy ? privacySchema : null}
        list={isPrivacy ? null : { fields: def.fields, summary: def.summary, itemLabel: def.title.toLowerCase().replace(/s$/, "") }}
        intro={def?.help || (isPrivacy ? "" : "Click an item to edit it. Use the arrows to change the order.")}
      />
    </>
  );
}
