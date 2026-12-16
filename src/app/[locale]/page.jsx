import { getTranslations, setRequestLocale } from "next-intl/server";
import { formatSAR } from "@/lib/collections";
import { HomeHero } from "@/components/sections/home/HomeHero";

// Home: the hero only. Scrolling opens the selection menu (section 4).
const STARTING_FROM = 950000;

export default async function HomePage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Home");
  const tc = await getTranslations("Common");

  return (
    <HomeHero
      tagline={tc("tagline")}
      intro={[t("introLine1"), t("introLine2")]}
      price={`${t("priceLabel")} ${formatSAR(STARTING_FROM, locale)}`}
      imageAlt={t("heroAlt")}
    />
  );
}
