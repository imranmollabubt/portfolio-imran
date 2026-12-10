import { PageHeader } from "@/components/ui";
import ContactForm from "@/components/ContactForm";
import SocialIcon from "@/components/SocialIcon";
import Icon from "@/components/Icon";
import { getSettings } from "@/lib/content";

export const metadata = { title: "Contact", description: "Get in touch about jobs, consulting, training or speaking." };

export default async function Contact() {
  const s = await getSettings();
  const wa = String(s.contact.whatsapp || "").replace(/[^0-9]/g, "");
  return (
    <>
      <PageHeader eyebrow="Contact" title="Let's talk" intro={s.contact.intro} />
      <section className="section pt-0">
        <div className="container contact-grid">
          <div className="card pad-lg">
            <ContactForm accessKey={s.contact.web3formsKey || ""} types={s.contact.enquiryTypes} name={s.profile.name} />
          </div>
          <aside>
            <h2 className="h3">Other ways to reach me</h2>
            <ul className="contact-links">
              {s.socials.map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noopener">
                    <SocialIcon name={x.platform} className="icon" /> {x.label || x.platform}
                  </a>
                </li>
              ))}
              {wa ? (
                <li>
                  <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener">
                    <Icon name="external" /> WhatsApp
                  </a>
                </li>
              ) : null}
            </ul>
            {s.profile.location ? (
              <p className="muted mt-3">
                <Icon name="pin" className="icon icon-inline" /> {s.profile.location}
              </p>
            ) : null}
          </aside>
        </div>
      </section>
    </>
  );
}
