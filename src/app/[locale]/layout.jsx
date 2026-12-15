import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { fontVariables } from "@/app/fonts";
import { siteConfig } from "@/config/site";
import { SmoothScroll } from "@/lib/lenis";
import "@/app/globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const isAr = locale === "ar";

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${siteConfig.name[locale]} | ${siteConfig.tagline[locale]}`,
      template: `%s | ${siteConfig.name[locale]}`,
    },
    description: siteConfig.description[locale],
    alternates: {
      canonical: `/${locale}`,
      languages: { ar: "/ar", en: "/en", "x-default": "/ar" },
    },
    openGraph: {
      type: "website",
      locale: isAr ? "ar_SA" : "en_US",
      siteName: siteConfig.name[locale],
    },
  };
}

export const viewport = {
  themeColor: "#f2ede4",
};

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    // suppressHydrationWarning: browser extensions inject attributes on <html> (one level only).
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={fontVariables} suppressHydrationWarning>
      <body className="bg-plaster font-sans text-charcoal antialiased">
        <NextIntlClientProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
