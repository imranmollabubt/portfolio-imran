import { asset } from "@/lib/asset";

export function Testimonials({ items }) {
  return (
    <div className="grid grid-3">
      {items.map((t, i) => (
        <figure key={i} className="card pad testimonial">
          <blockquote>“{t.quote}”</blockquote>
          <figcaption>
            {t.photo ? <img src={asset(t.photo)} alt="" className="avatar" loading="lazy" /> : null}
            <span>
              <strong>{t.name}</strong>
              {t.role ? <span className="muted small block">{t.role}</span> : null}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
