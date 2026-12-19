import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { fontVariables } from "@/app/fonts";
import { siteConfig } from "@/config/site";
import { SmoothScroll } from "@/lib/lenis";
import { ChromeProvider, ChromeLayer } from "@/components/chrome/ChromeProvider";
import { LeadOverlay } from "@/components/overlays/LeadOverlay";
import { Header } from "@/components/chrome/Header";
import { FooterBar } from "@/components/chrome/FooterBar";
import { Preloader } from "@/components/motion/Preloader";
import { SelectionMenu } from "@/components/selection/SelectionMenu";
import { TransitionProvider } from "@/components/transition/TransitionProvider";
import { Cursor } from "@/components/motion/Cursor";
import { TabTitle } from "@/components/chrome/TabTitle";
import { gateScript } from "@/lib/preloader";
import Script from "next/script";
import "@/app/globals.css";

// Without JS: no preloader, and every entry start state is shown as final.
const NOSCRIPT_CSS =
  ".preloader{display:none!important}" +
  ".hero-clip,.marquee-line{clip-path:none!important;transform:none!important}.hero-img{transform:none!important}" +
  ".hero-intro,.hero-corners .corner,[data-chrome-item]{opacity:1!important;visibility:visible!important}";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${siteConfig.name[locale]} | ${siteConfig.tagline[locale]}`,
      template: `%s | ${siteConfig.name[locale]}`,
    },
    description: siteConfig.description[locale],
    // canonical / hreflang / Open Graph are set per page (pageMetadata in src/lib/seo.js).
    applicationName: siteConfig.name[locale],
    formatDetection: { telephone: false },
  };
}

export const viewport = {
  themeColor: "#f2ede4",
};

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Chrome");

  return (
    // suppressHydrationWarning: browser extensions inject attributes on <html> (one level only).
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={fontVariables} suppressHydrationWarning>
      <body className="bg-plaster font-sans text-charcoal antialiased">
        {/* Preloader shows on the first visit of a session only; this hides it before first paint otherwise. */}
        <Script id="rukn-preloader-gate" strategy="beforeInteractive">
          {gateScript}
        </Script>
        <noscript>
          <style>{NOSCRIPT_CSS}</style>
        </noscript>
        <NextIntlClientProvider>
          <SmoothScroll>
            <ChromeProvider>
              <TransitionProvider>
              <a href="#main" className="skip-link bg-charcoal px-4 py-2 text-nav text-plaster">
                {t("skip")}
              </a>
              <ChromeLayer edge="header">
                <Header locale={locale} />
              </ChromeLayer>
              {/* z-[2] + bg: the page can shrink into the selection menu card above the sand backdrop */}
              <main id="main" tabIndex={-1} className="relative z-[2] bg-plaster outline-none">
                {children}
              </main>
              <SelectionMenu />
              <ChromeLayer edge="footer">
                <FooterBar />
              </ChromeLayer>
              <LeadOverlay />
              <Preloader />
              <Cursor />
              <TabTitle />
              </TransitionProvider>
            </ChromeProvider>
          </SmoothScroll>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
