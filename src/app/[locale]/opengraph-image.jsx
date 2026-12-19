import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { collections, formatSAR } from "@/lib/collections";
import { ogImage, ogMeta } from "@/lib/og";

// Home card (also the fallback for any page without its own).
const STARTING_FROM = 950000; // same as the home hero tag

export function generateImageMetadata({ params }) {
  return ogMeta(siteConfig.tagline[params.locale]);
}

export default async function Image({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  return ogImage({
    locale,
    title: siteConfig.tagline[locale],
    subtitle: collections.map((c) => c.title[locale]).join(" · "),
    tag: `${t("priceLabel")} ${formatSAR(STARTING_FROM, locale)}`,
  });
}
