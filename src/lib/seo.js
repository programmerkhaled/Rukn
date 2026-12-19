import { routing } from "@/i18n/routing";
import { siteConfig } from "@/config/site";

// SEO helpers (CLAUDE.md section 15): one place for canonical / hreflang / Open Graph,
// plus the JSON-LD serializer. Paths are locale-less ("/about"; "" for home).

const OG_LOCALE = { ar: "ar_SA", en: "en_US" };

export const localePath = (locale, path = "") => `/${locale}${path}`;
export const absoluteUrl = (path) => new URL(path, siteConfig.url).toString();

// hreflang map for a path: every locale + x-default (the default locale).
export const languageAlternates = (path = "", toUrl = (p) => p) => ({
  ...Object.fromEntries(routing.locales.map((l) => [l, toUrl(localePath(l, path))])),
  "x-default": toUrl(localePath(routing.defaultLocale, path)),
});

// Per-page metadata. The OG image comes from the nearest opengraph-image route.
export function pageMetadata({ locale, path = "", title, description, absoluteTitle = false }) {
  const url = localePath(locale, path);
  const fullTitle = absoluteTitle ? title : `${title} | ${siteConfig.name[locale]}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      url,
      title: fullTitle,
      description,
      siteName: siteConfig.name[locale],
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

// <script type="application/ld+json"> body; "<" escaped so data can't close the tag.
export const jsonLd = (data) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

// ---- JSON-LD (schema.org) ----
const ORG_ID = absoluteUrl("/#organization");
const LISTING_DATE = "2026-12-01"; // demo listing date

// The company: name in both languages, contact point, the two offices.
export function organizationLd(locale, offices) {
  const other = routing.locales.find((l) => l !== locale);
  const { phone, email } = siteConfig.contact;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.name[locale],
    alternateName: siteConfig.name[other],
    url: absoluteUrl(localePath(locale)),
    logo: absoluteUrl("/brand/rukn-logo.png"),
    slogan: siteConfig.tagline[locale],
    description: siteConfig.description[locale],
    foundingDate: String(siteConfig.founded),
    email,
    telephone: phone,
    contactPoint: { "@type": "ContactPoint", telephone: phone, email, contactType: "sales", areaServed: "SA", availableLanguage: ["ar", "en"] },
    address: offices.map((o) => ({ "@type": "PostalAddress", streetAddress: o.address, addressLocality: o.city, addressCountry: "SA" })),
  };
}

// Home → … trail; items: [{ name, path }] (locale-less paths).
export function breadcrumbLd(locale, items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: siteConfig.name[locale], path: "" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(localePath(locale, item.path)),
    })),
  };
}

// A project page: the listing, its price range (per unit type) and the residence itself.
export function listingLd({ locale, project, description, images }) {
  const prices = project.unitTypes.map((u) => u.startingFrom);
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "@id": absoluteUrl(localePath(locale, `/projects/${project.slug}#listing`)),
    url: absoluteUrl(localePath(locale, `/projects/${project.slug}`)),
    name: project.name[locale],
    description,
    inLanguage: locale,
    datePosted: LISTING_DATE,
    image: images.map(absoluteUrl),
    provider: { "@id": ORG_ID },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "SAR",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: project.unitTypes.length,
      availability: "https://schema.org/PreOrder", // off-plan
      seller: { "@id": ORG_ID },
    },
    about: {
      "@type": "ApartmentComplex",
      name: project.name[locale],
      numberOfAccommodationUnits: project.units,
      address: {
        "@type": "PostalAddress",
        streetAddress: project.district[locale],
        addressLocality: project.city[locale],
        addressCountry: "SA",
      },
    },
  };
}
