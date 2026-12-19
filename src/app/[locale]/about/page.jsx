import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMetadata, organizationLd, breadcrumbLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";
import { projects } from "@/lib/collections";
import { aboutStageImages, aboutGalleryImages, aboutParallaxImage } from "@/lib/media";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { CollectionCta } from "@/components/sections/collection/CollectionCta";
import { AboutHero } from "@/components/sections/about/AboutHero";
import { AboutManifesto } from "@/components/sections/about/AboutManifesto";
import { AboutJourney } from "@/components/sections/about/AboutJourney";
import { AboutValues } from "@/components/sections/about/AboutValues";
import { AboutFounder } from "@/components/sections/about/AboutFounder";
import { AboutNumbers } from "@/components/sections/about/AboutNumbers";

// About page (CLAUDE.md section 13). Its own language, not the collections': the statement
// around an arched window that opens to a full-bleed photo with the scroll, a manifesto
// read line by line, the journey with a rolling year, values, the founder's word, numbers, CTA.
export const instant = false;

const FOUNDED = siteConfig.founded;
const AS_OF = 2026; // figures as of (a fixed year keeps the page static; no new Date() in prerender)

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });
  return pageMetadata({ locale, path: "/about", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function AboutPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("About");
  const tc = await getTranslations("Collection");
  const tContact = await getTranslations("Contact");

  // Numbers come from the demo data, so they always agree with the collection pages.
  const numbers = [
    { value: AS_OF - FOUNDED, label: t("numbers.years") },
    { value: projects.length, label: t("numbers.projects") },
    { value: projects.reduce((sum, p) => sum + p.units, 0), label: t("numbers.units") },
    { value: new Set(projects.map((p) => p.city.en)).size, label: t("numbers.cities") },
  ];
  const [portrait] = aboutGalleryImages().filter((image) => image.ratio === "4/5");

  return (
    <>
      <JsonLd data={organizationLd(locale, tContact.raw("offices"))} />
      <JsonLd data={breadcrumbLd(locale, [{ name: t("metaTitle"), path: "/about" }])} />
      <AboutHero
        eyebrow={t("eyebrow")}
        since={t("since", { year: FOUNDED })}
        words={t.raw("heroLines")}
        summary={t("summary")}
        scrollLabel={tc("scroll")}
        caption={t("windowCaption")}
        image={aboutStageImages()[0]}
        alt={t("heroAlt")}
      />
      <AboutManifesto index={1} label={t("manifestoLabel")} text={t("manifesto")} note={t("manifestoNote")} />
      <AboutJourney index={2} label={t("journeyLabel")} title={t("journeyTitle")} items={t.raw("journey")} />
      <ParallaxImage
        src={aboutParallaxImage()}
        alt={t("parallaxAlt")}
        amount={10}
        zoom={1.2}
        overscan={15}
        sizes="100vw"
        className="aspect-video w-full mobile:aspect-[4/5]"
      />
      <AboutValues index={3} label={t("valuesLabel")} title={t("valuesTitle")} items={t.raw("values")} />
      <AboutFounder
        index={4}
        label={t("quoteLabel")}
        quote={t("quote")}
        name={t("quoteName")}
        role={t("quoteRole")}
        image={portrait.src}
        alt={t("founderAlt")}
      />
      <AboutNumbers index={5} label={t("numbersLabel")} items={numbers} />
      <CollectionCta slug="about" lead={null} title={t("ctaTitle")} action={tc("talkToUs")} note={tc("ctaNote")} />
    </>
  );
}
