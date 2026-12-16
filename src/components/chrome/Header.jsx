import { useTranslations } from "next-intl";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { Logo } from "@/components/brand/Logo";

// Fixed top bar: About (start) · logo (centre) · Contact (end).
// About / Contact play the page transition; sections 11 and 13 may turn them into overlays.
// [data-chrome-item] marks what the hero entry (section 3) animates in.
export function Header({ locale }) {
  const t = useTranslations("Chrome");
  const linkClass = "link-underline focus-corners pointer-events-auto mobile:hidden";

  return (
    <header className="chrome-ink pointer-events-none fixed inset-x-0 top-0 z-40 grid grid-cols-[1fr_auto_1fr] items-center px-page py-gutter text-nav">
      <nav aria-label={t("navLabel")} className="contents">
        <TransitionLink href="/about" data-chrome-item className={`${linkClass} justify-self-start`}>
          {t("about")}
        </TransitionLink>
        <Logo locale={locale} data-chrome-item className="pointer-events-auto col-start-2" />
        <TransitionLink href="/contact" data-chrome-item className={`${linkClass} justify-self-end`}>
          {t("contact")}
        </TransitionLink>
      </nav>
    </header>
  );
}
