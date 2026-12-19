import { getTranslations, setRequestLocale } from "next-intl/server";
import { formatSAR } from "@/lib/collections";
import { siteConfig } from "@/config/site";
import { pageMetadata, organizationLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { HomeHero } from "@/components/sections/home/HomeHero";

// Home: the hero only. Scrolling opens the selection menu (section 4).
const STARTING_FROM = 950000;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata({
    locale,
    title: `${siteConfig.name[locale]} | ${siteConfig.tagline[locale]}`,
    description: siteConfig.description[locale],
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Home");
  const tc = await getTranslations("Common");
  const tContact = await getTranslations("Contact");

  return (
    <>
      <JsonLd data={organizationLd(locale, tContact.raw("offices"))} />
      <HomeHero
        tagline={tc("tagline")}
        intro={[t("introLine1"), t("introLine2")]}
        price={`${t("priceLabel")} ${formatSAR(STARTING_FROM, locale)}`}
        imageAlt={t("heroAlt")}
      />
    </>
  );
}
