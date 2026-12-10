import MediaLibrary from "@/components/admin/MediaLibrary";

export const dynamic = "force-dynamic";

export default function Media() {
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1>Media library</h1>
          <p className="a-intro">All uploaded images and files. Copy a link to use it anywhere.</p>
        </div>
      </div>
      <MediaLibrary />
    </>
  );
}
