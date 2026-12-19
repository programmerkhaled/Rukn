import { getTranslations } from "next-intl/server";
import { getCollection, formatSAR } from "@/lib/collections";
import { ogImage, ogMeta, ogColor } from "@/lib/og";

export function generateImageMetadata({ params }) {
  const collection = getCollection(params.slug);
  return ogMeta(collection ? collection.title[params.locale] : "");
}

export default async function Image({ params }) {
  const { locale, slug } = await params;
  const collection = getCollection(slug);
  const t = await getTranslations({ locale, namespace: "Home" });
  return ogImage({
    locale,
    eyebrow: locale === "ar" ? "مجموعة" : "Collection",
    title: collection.title[locale],
    subtitle: collection.summary[locale],
    tag: `${t("priceLabel")} ${formatSAR(collection.startingFrom, locale)}`,
    color: ogColor(collection),
  });
}
