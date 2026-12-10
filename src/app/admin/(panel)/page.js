import Link from "next/link";
import { serverClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

function ViewsChart({ data }) {
  const max = Math.max(1, ...data.map((d) => Number(d.views)));
  const W = 720,
    H = 180,
    bw = W / Math.max(1, data.length);
  return (
    <svg viewBox={`0 0 ${W} ${H + 24}`} className="a-chart" role="img" aria-label="Page views per day, last 30 days">
      {[0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} x1="0" x2={W} y1={H - H * t} y2={H - H * t} className="a-grid" />
      ))}
      {data.map((d, i) => {
        const h = (Number(d.views) / max) * (H - 8);
        return (
          <g key={d.day}>
            <rect x={i * bw + 2} y={H - h} width={bw - 4} height={Math.max(h, 1)} rx="3" className="a-bar">
              <title>
                {formatDate(String(d.day))}: {d.views} views
              </title>
            </rect>
            {i % 7 === 0 || i === data.length - 1 ? (
              <text x={i * bw + bw / 2} y={H + 18} textAnchor="middle" className="a-axis">
                {String(d.day).slice(5)}
              </text>
            ) : null}
          </g>
        );
      })}
      <text x="4" y="12" className="a-axis">
        {max}
      </text>
    </svg>
  );
}

export default async function Dashboard() {
  const sb = await serverClient();
  const since7 = new Date(Date.now() - 7 * 864e5).toISOString();
  const [days, top, refs, posts, drafts, projects, unread, pending, subs, views7, recentMsgs, popular] = await Promise.all([
    sb.rpc("views_by_day", { p_days: 30 }),
    sb.rpc("top_pages", { p_days: 30, p_limit: 8 }),
    sb.rpc("top_referrers", { p_days: 30, p_limit: 6 }),
    sb.from("posts").select("id", { count: "exact", head: true }).eq("status", "published"),
    sb.from("posts").select("id", { count: "exact", head: true }).eq("status", "draft"),
    sb.from("projects").select("id", { count: "exact", head: true }),
    sb.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    sb.from("comments").select("id", { count: "exact", head: true }).eq("status", "pending"),
    sb.from("subscribers").select("id", { count: "exact", head: true }),
    sb.from("page_views").select("id", { count: "exact", head: true }).gte("created_at", since7),
    sb.from("messages").select("id, name, subject, enquiry_type, created_at, is_read").order("created_at", { ascending: false }).limit(5),
    sb.from("posts").select("id, title, views, likes").eq("status", "published").order("views", { ascending: false }).limit(5),
  ]);
  const series = days.data || [];
  const total30 = series.reduce((a, d) => a + Number(d.views), 0);

  const cards = [
    { label: "Views (7 days)", value: views7.count ?? 0, href: null },
    { label: "Views (30 days)", value: total30, href: null },
    { label: "Published posts", value: posts.count ?? 0, sub: drafts.count ? `${drafts.count} draft${drafts.count > 1 ? "s" : ""}` : "", href: "/admin/posts/" },
    { label: "Projects", value: projects.count ?? 0, href: "/admin/projects/" },
    { label: "Unread messages", value: unread.count ?? 0, href: "/admin/messages/", alert: unread.count > 0 },
    { label: "Comments to review", value: pending.count ?? 0, href: "/admin/comments/", alert: pending.count > 0 },
    { label: "Subscribers", value: subs.count ?? 0, href: "/admin/subscribers/" },
  ];

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="a-intro">Your site at a glance.</p>
        </div>
        <div className="a-row">
          <Link href="/admin/posts/new/" className="a-btn a-btn-primary">
            + New post
          </Link>
          <Link href="/admin/projects/new/" className="a-btn">
            + New project
          </Link>
        </div>
      </div>

      <div className="a-stats">
        {cards.map((c) => {
          const inner = (
            <>
              <span className="a-stat-label">{c.label}</span>
              <strong className="a-stat-value">{Number(c.value).toLocaleString("en")}</strong>
              {c.sub ? <span className="a-hint">{c.sub}</span> : null}
            </>
          );
          return c.href ? (
            <Link key={c.label} href={c.href} className={`a-card a-stat ${c.alert ? "alert" : ""}`}>
              {inner}
            </Link>
          ) : (
            <div key={c.label} className="a-card a-stat">
              {inner}
            </div>
          );
        })}
      </div>

      <div className="a-card a-pad">
        <h2>Visitors, last 30 days</h2>
        {total30 ? <ViewsChart data={series} /> : <p className="a-empty">No visits recorded yet. Views appear here as people visit your site.</p>}
      </div>

      <div className="a-grid-2">
        <div className="a-card a-pad">
          <h2>Top pages</h2>
          {top.data?.length ? (
            <table className="a-table compact">
              <tbody>
                {top.data.map((r) => (
                  <tr key={r.path}>
                    <td>
                      <a href={r.path} target="_blank" rel="noopener">
                        {r.path}
                      </a>
                    </td>
                    <td className="num">{Number(r.views).toLocaleString("en")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="a-empty">No data yet.</p>
          )}
        </div>
        <div className="a-card a-pad">
          <h2>Where visitors come from</h2>
          {refs.data?.length ? (
            <table className="a-table compact">
              <tbody>
                {refs.data.map((r) => (
                  <tr key={r.referrer}>
                    <td>{r.referrer}</td>
                    <td className="num">{Number(r.views).toLocaleString("en")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="a-empty">Visitors from Google, LinkedIn and other sites will show here.</p>
          )}
        </div>
        <div className="a-card a-pad">
          <h2>Most read articles</h2>
          {popular.data?.length ? (
            <table className="a-table compact">
              <thead>
                <tr>
                  <th>Article</th>
                  <th className="num">Views</th>
                  <th className="num">Likes</th>
                </tr>
              </thead>
              <tbody>
                {popular.data.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/admin/posts/${p.id}/`}>{p.title}</Link>
                    </td>
                    <td className="num">{p.views}</td>
                    <td className="num">{p.likes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="a-empty">Publish your first article to see it here.</p>
          )}
        </div>
        <div className="a-card a-pad">
          <h2>Latest messages</h2>
          {recentMsgs.data?.length ? (
            <ul className="a-mini-list">
              {recentMsgs.data.map((m) => (
                <li key={m.id} className={m.is_read ? "" : "unread"}>
                  <Link href={`/admin/messages/?open=${m.id}`}>
                    <strong>{m.name}</strong> <span className="a-hint">{m.enquiry_type}</span>
                    <span className="block">{m.subject || "(no subject)"}</span>
                  </Link>
                  <span className="a-hint">{formatDate(m.created_at.slice(0, 10))}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="a-empty">No messages yet.</p>
          )}
        </div>
      </div>
    </>
  );
}
