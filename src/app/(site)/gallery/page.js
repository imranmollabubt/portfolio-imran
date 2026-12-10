import { PageHeader, Empty } from "@/components/ui";
import Lightbox from "@/components/Lightbox";
import { getAlbums, formatDate } from "@/lib/content";

export const metadata = { title: "Gallery", description: "Photos from work, trainings and events." };

export default async function Gallery() {
  const albums = (await getAlbums()).filter((a) => a.photos.length);
  return (
    <>
      <PageHeader eyebrow="Gallery" title="Moments from work and training" />
      <section className="section pt-0">
        <div className="container">
          {albums.length ? (
            albums.map((a) => (
              <section key={a.slug} className="album" id={a.slug}>
                <div className="album-head">
                  <h2>{a.title}</h2>
                  {a.date ? <span className="muted small">{formatDate(a.date)}</span> : null}
                </div>
                {a.description ? <p className="muted mb-3">{a.description}</p> : null}
                <Lightbox photos={a.photos} />
              </section>
            ))
          ) : (
            <Empty>Photos are coming soon.</Empty>
          )}
        </div>
      </section>
    </>
  );
}
