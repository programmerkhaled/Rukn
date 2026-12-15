import { useLocale } from "next-intl";

// One place for direction logic (AGENTS.md §6).
export const isRTL = (locale) => locale === "ar";
export const getDir = (locale) => (isRTL(locale) ? "rtl" : "ltr");

// Multiply any horizontal motion (x, marquee, panel entry) by this.
export const dirSign = (locale) => (isRTL(locale) ? -1 : 1);

// Latin digits in both languages.
export const numberLocale = (locale) => (isRTL(locale) ? "ar-SA-u-nu-latn" : "en-SA");
export const formatNumber = (value, locale, options) =>
  new Intl.NumberFormat(numberLocale(locale), options).format(value);

// Works in server and client components.
export function useDirection() {
  const locale = useLocale();
  const rtl = isRTL(locale);
  return { locale, isRTL: rtl, dir: rtl ? "rtl" : "ltr", sign: rtl ? -1 : 1 };
}
