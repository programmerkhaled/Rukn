import { useTranslations } from "next-intl";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { RuknMark } from "@/components/brand/RuknMark";

// Header logo: mark + wordmark. Size comes from the text-logo token.
// The mark never mirrors in RTL (it is a logo).
export function Logo({ locale, className = "", ...rest }) {
  const t = useTranslations("Chrome");
  const isAr = locale === "ar";

  return (
    <TransitionLink
      href="/"
      {...rest}
      aria-label={t("homeLabel")}
      className={`logo-link focus-corners inline-flex items-center gap-[0.35em] font-display text-logo ${className}`}
    >
      <RuknMark className="logo-mark size-[0.82em] shrink-0" />
      {isAr ? (
        <span className="font-extrabold">{t("wordmark")}</span>
      ) : (
        <span lang="en" className="font-semibold uppercase tracking-brand">
          {t("wordmark")}
        </span>
      )}
    </TransitionLink>
  );
}
