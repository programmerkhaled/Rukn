import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { ogImage, ogMeta } from "@/lib/og";

export function generateImageMetadata({ params }) {
  return ogMeta(siteConfig.tagline[params.locale]);
}

export default async function Image({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });
  return ogImage({ locale, eyebrow: t("metaTitle"), title: t("title"), subtitle: t("summary"), tag: t("since", { year: siteConfig.founded }) });
}
