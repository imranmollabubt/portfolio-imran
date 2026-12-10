import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main">
      <section className="page-header">
        <div className="container narrow-left">
          <p className="eyebrow">404</p>
          <h1>Page not found</h1>
          <p className="lead">The page you're looking for has moved or doesn't exist.</p>
          <div className="btn-row">
            <Link href="/" className="btn btn-primary">
              Go home
            </Link>
            <Link href="/insights/" className="btn btn-outline">
              Read insights
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
