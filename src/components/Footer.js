import Link from "next/link";
import SocialIcon from "./SocialIcon";
import Icon from "./Icon";
import Newsletter from "./Newsletter";

export default function Footer({ settings }) {
  const { profile, socials, nav, footer } = settings;
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      {settings.features?.newsletter ? (
        <div className="container">
          <Newsletter />
        </div>
      ) : null}
      <div className="container footer-grid">
        <div>
          <p className="footer-name">{profile.name}</p>
          <p className="muted">{profile.title}</p>
          {footer.text ? <p className="muted small mt-2">{footer.text}</p> : null}
          <div className="social-row">
            {socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener" aria-label={s.label || s.platform} className="icon-btn">
                <SocialIcon name={s.platform} className="icon" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="footer-heading">Explore</p>
          <ul className="footer-links">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer-heading">Connect</p>
          <ul className="footer-links">
            {socials.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener">
                  {s.label || s.platform}
                </a>
              </li>
            ))}
            <li>
              <Link href="/contact/">Send a message</Link>
            </li>
            <li>
              <a href="/rss.xml">
                <Icon name="rss" className="icon icon-inline" /> RSS feed
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>
          © {year} {footer.copyright || profile.name}
        </span>
        <Link href="/privacy/">Privacy policy</Link>
      </div>
    </footer>
  );
}
