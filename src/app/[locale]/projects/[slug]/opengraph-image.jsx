import { getTranslations } from "next-intl/server";
import { getProject, getCollection, formatSAR } from "@/lib/collections";
import { ogImage, ogMeta, ogColor } from "@/lib/og";

export function generateImageMetadata({ params }) {
  const project = getProject(params.slug);
  return ogMeta(project ? project.name[params.locale] : "");
}

export default async function Image({ params }) {
  const { locale, slug } = await params;
  const project = getProject(slug);
  const collection = getCollection(project.collection);
  const t = await getTranslations({ locale, namespace: "Home" });
  const place = [project.district[locale], project.city[locale]].join(locale === "ar" ? "، " : ", ");
  return ogImage({
    locale,
    eyebrow: collection.title[locale],
    title: project.name[locale],
    subtitle: `${project.kind[locale]} · ${place}`,
    tag: `${t("priceLabel")} ${formatSAR(project.startingFrom, locale)}`,
    color: ogColor(collection),
  });
}
