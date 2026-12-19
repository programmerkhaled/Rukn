"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

// Same page, other language. Uses the locale-free pathname from next-intl.
export function LocaleSwitch({ variant = "short", onNavigate, className = "" }) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("Chrome");
  const tc = useTranslations("Common");

  if (variant === "short") {
    const other = locale === "ar" ? "en" : "ar";
    return (
      <Link
        href={pathname}
        locale={other}
        hrefLang={other}
        lang={other}
        aria-label={tc("switchLocaleLabel")}
        onClick={onNavigate}
        className={`link-underline focus-corners ${className}`}
      >
        {t("localeShort")}
      </Link>
    );
  }

  // "list": both languages, current one marked
  return (
    <ul aria-label={t("language")} className={`flex flex-col items-end gap-1 ${className}`}>
      {routing.locales.map((code) => (
        <li key={code} lang={code}>
          {code === locale ? (
            <span aria-current="true" className="opacity-100">
              {t(`localeNames.${code}`)}
            </span>
          ) : (
            <Link
              href={pathname}
              locale={code}
              hrefLang={code}
              onClick={onNavigate}
              className="link-underline focus-corners opacity-85 transition-opacity duration-300 hover:opacity-100"
            >
              {t(`localeNames.${code}`)}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
