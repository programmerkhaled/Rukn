import { useTranslations } from "next-intl";
import { LocaleSwitch } from "./LocaleSwitch";
import { SelectionButton } from "./SelectionButton";
import { MenuButton } from "./MenuButton";
import { MenuPanel } from "./MenuPanel";
import { FooterActions } from "./FooterActions";

// Fixed bottom bar: "RUKN® 2027 · EN" (start) · Our projects + menu (end).
// The menu panel and its backdrop live in the same stacking context, so the menu
// button can sit above the panel and turn into its close button.
export function FooterBar() {
  const t = useTranslations("Chrome");

  return (
    <footer className="chrome-ink pointer-events-none fixed inset-x-0 bottom-0 z-50 flex items-end justify-between px-page pb-gutter text-nav">
      <p data-chrome-item className="pointer-events-auto flex items-center gap-[0.5em]">
        <span>{t("copyright")}</span>
        <span aria-hidden="true">·</span>
        <LocaleSwitch />
      </p>

      <MenuPanel />

      <FooterActions>
        <SelectionButton />
        <MenuButton />
      </FooterActions>
    </footer>
  );
}
