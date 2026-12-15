import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { RuknLogo, RuknMark } from "@/components/brand/RuknMark";
import { formatSAR } from "@/lib/collections";
import { ScrollProbe } from "./_playground/ScrollProbe";

// Phase 0 playground — replaced by the real Home in section 3.

const SWATCHES = [
  { key: "plaster", hex: "#F2EDE4", className: "bg-plaster text-charcoal ring-1 ring-stone" },
  { key: "stone", hex: "#D9CFC0", className: "bg-stone text-charcoal" },
  { key: "saffron", hex: "#C79A5B", className: "bg-saffron text-charcoal" },
  { key: "clay", hex: "#8E4A2C", className: "bg-clay text-plaster" },
  { key: "charcoal", hex: "#221A16", className: "bg-charcoal text-plaster" },
  { key: "sandVeil", hex: "#E7E1D6", className: "bg-sand-veil text-charcoal" },
  { key: "seafront", hex: "#1E3A47", className: "bg-seafront text-plaster" },
  { key: "oasis", hex: "#3D5A3C", className: "bg-oasis text-plaster" },
  { key: "city", hex: "#8E4A2C", className: "bg-city text-plaster" },
  { key: "rare", hex: "#221A16", className: "bg-rare text-plaster" },
];

const GRID_COLUMNS = Array.from({ length: 12 }, (_, i) => i);

export default async function PlaygroundPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Playground");
  const tc = await getTranslations("Common");
  const otherLocale = locale === "ar" ? "en" : "ar";

  return (
    <main className="overflow-x-clip">
      <header className="flex items-center justify-between px-page py-6">
        <RuknLogo locale={locale} />
        <Link
          href="/"
          locale={otherLocale}
          aria-label={tc("switchLocaleLabel")}
          className="tag-box transition-colors duration-300 ease-rukn hover:bg-charcoal hover:text-plaster"
        >
          {tc("switchLocale")}
        </Link>
      </header>

      {/* Type */}
      <section className="px-page pt-16 pb-section">
        <p className="text-eyebrow text-clay">{t("eyebrow")}</p>
        <h1 className="mt-6 font-display text-h1">{tc("tagline")}</h1>
        <p className="mt-8 max-w-[52ch] text-body">{t("intro")}</p>

        <h2 className="mt-section mb-8 text-eyebrow text-charcoal/60">{t("typeTitle")}</h2>
        <p className="font-display text-h2">{t("h2Sample")}</p>
        <p className="mt-8 font-display text-h3">{t("h3Sample")}</p>
        <p className="mt-8 max-w-[60ch] text-body">{t("bodySample")}</p>
        <blockquote className="mt-10 max-w-[30ch] font-serif text-h3 leading-quote">{t("quoteSample")}</blockquote>
        <p className="mt-10 tag-box">
          {t("priceLabel")} {formatSAR(950000, locale)}
        </p>
      </section>

      {/* Colours */}
      <section className="border-t border-stone px-page py-section">
        <h2 className="mb-8 text-eyebrow text-charcoal/60">{t("colorsTitle")}</h2>
        <ul className="grid grid-cols-5 gap-gutter mobile:grid-cols-2">
          {SWATCHES.map(({ key, hex, className }) => (
            <li key={key} className={`flex aspect-square flex-col justify-between p-4 ${className}`}>
              <RuknMark size={20} />
              <span>
                <span className="block text-body">{t(`colors.${key}`)}</span>
                <span dir="ltr" className="block text-eyebrow opacity-70">
                  {hex}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Grid */}
      <section className="border-t border-stone py-section">
        <div className="px-page">
          <h2 className="text-eyebrow text-charcoal/60">{t("gridTitle")}</h2>
          <p className="mt-2 mb-8 text-body">{t("gridNote")}</p>
        </div>
        <div className="rukn-grid h-40" aria-hidden="true">
          {GRID_COLUMNS.map((i) => (
            <div
              key={i}
              className={`flex items-end justify-center bg-clay/15 pb-2 text-eyebrow text-clay ${
                i >= 8 ? "tablet:hidden" : ""
              } ${i >= 4 ? "mobile:hidden" : ""}`}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </section>

      {/* Pattern */}
      <section className="border-t border-stone px-page py-section">
        <h2 className="mb-8 text-eyebrow text-charcoal/60">{t("patternTitle")}</h2>
        <div className="flex gap-gutter">
          <div className="pattern-najdi h-48 flex-1 text-clay" aria-hidden="true" />
          <div className="flex h-48 flex-1 bg-charcoal">
            <div className="pattern-najdi flex-1 text-saffron" aria-hidden="true" />
          </div>
        </div>
      </section>

      <ScrollProbe title={t("scrollTitle")} note={t("scrollNote")} endLabel={t("end")} />
    </main>
  );
}
