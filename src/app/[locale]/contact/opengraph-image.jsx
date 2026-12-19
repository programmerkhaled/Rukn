import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { ogImage, ogMeta } from "@/lib/og";

export function generateImageMetadata({ params }) {
  return ogMeta(params.locale === "ar" ? "تواصل مع ركن" : "Contact RUKN");
}

export default async function Image({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  const { phone, email } = siteConfig.contact;
  const channels = ["whatsapp", "phone", "email"].map((key) => t(`channels.${key}`)).join(" · ");
  return ogImage({ locale, eyebrow: t("metaTitle"), title: t("title"), subtitle: channels, tag: `${phone} · ${email}` });
}
