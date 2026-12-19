import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMetadata, breadcrumbLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";
import { LineReveal } from "@/components/motion/LineReveal";
import { SectionLabel } from "@/components/sections/SectionLabel";
import { OutroMarquee } from "@/components/sections/collection/OutroMarquee";
import { ContactChannels } from "@/components/sections/contact/ContactChannels";
import { ContactForm } from "@/components/sections/contact/ContactForm";

// Contact page (CLAUDE.md section 14): title and intro, the channels (WhatsApp, phone,
// email) as large links, the two offices, and the interest form inline (beside the content
// on desktop); a name marquee closes the page.
export const instant = false;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  return pageMetadata({ locale, path: "/contact", title: t("metaTitle"), description: t("metaDescription") });
}

const mapsUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export default async function ContactPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contact");
  const { whatsapp, phone, email } = siteConfig.contact;

  const channels = [
    { key: "whatsapp", href: `https://wa.me/${whatsapp}`, external: true, value: t("startChat") },
    { key: "phone", href: `tel:${phone.replace(/\s/g, "")}`, value: phone, latin: true },
    { key: "email", href: `mailto:${email}`, value: email, latin: true },
  ].map((c) => ({ ...c, label: t(`channels.${c.key}`), hint: t(`channelHint.${c.key}`) }));
  const offices = t.raw("offices");

  return (
    <div className="overflow-x-clip bg-plaster text-charcoal">
      <JsonLd data={breadcrumbLd(locale, [{ name: t("metaTitle"), path: "/contact" }])} />
      <section aria-labelledby="contact-title" className="page-grid items-start pt-[calc(var(--chrome-top)+var(--spacing-section)*0.6)] pb-stack">
        <div className="col-span-6 tablet:col-span-8 mobile:col-span-4">
          <SectionLabel index={1} className="mb-gutter">
            {t("label")}
          </SectionLabel>
          <LineReveal as="h1" id="contact-title" duration={1} className="font-display text-stat">
            {t("title")}
          </LineReveal>
          <LineReveal as="p" delay={0.15} className="mt-gutter max-w-[34ch] text-body opacity-80">
            {t("intro")}
          </LineReveal>

          <h2 className="sr-only">{t("channelsLabel")}</h2>
          <div className="mt-block">
            <ContactChannels items={channels} />
          </div>

          <SectionLabel index={2} as="h2" id="contact-offices" className="mt-block mb-gutter">
            {t("officesLabel")}
          </SectionLabel>
          <ul aria-labelledby="contact-offices" className="grid grid-cols-2 gap-gutter mobile:grid-cols-1">
            {offices.map((office) => (
              <li key={office.city} className="border-t border-stone pt-gutter text-body">
                <LineReveal as="h3" className="font-display text-h3">
                  {office.city}
                </LineReveal>
                <address className="mt-[0.8em] not-italic opacity-80">{office.address}</address>
                <p className="mt-[0.3em] opacity-60">{office.hours}</p>
                <a
                  href={mapsUrl(`${office.address}, ${office.city}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline mt-[1em] inline-flex text-nav"
                >
                  {t("mapLink")}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Beside the content on desktop; under it on tablet / phones. Not sticky: the fixed footer buttons would sit on its bottom corner. */}
        <aside
          aria-labelledby="contact-form-title"
          className="col-span-5 col-start-8 bg-sand-veil p-gutter tablet:col-span-8 tablet:col-start-1 tablet:mt-block mobile:col-span-4"
        >
          <h2 id="contact-form-title" className="font-display text-h3">
            {t("formTitle")}
          </h2>
          <p className="mt-[0.5em] text-body opacity-80">{t("formIntro")}</p>
          <ContactForm />
        </aside>
      </section>

      <div className="pb-section">
        <OutroMarquee title={t("marquee")} color="var(--color-clay)" />
      </div>
    </div>
  );
}
