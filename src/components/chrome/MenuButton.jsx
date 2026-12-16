"use client";

import { useTranslations } from "next-intl";
import { useChrome } from "./ChromeProvider";

// Filled square with two bars (the short one sits at the reading start).
// Hover: the short bar grows. Open: both turn into ×. All CSS (globals.css).
export function MenuButton() {
  const t = useTranslations("Chrome");
  const { menuOpen, setMenuOpen, menuButtonRef } = useChrome();

  return (
    <button
      ref={menuButtonRef}
      type="button"
      data-chrome-item
      aria-expanded={menuOpen}
      aria-controls="menu-panel"
      aria-label={menuOpen ? t("menuClose") : t("menuOpen")}
      onClick={() => setMenuOpen((open) => !open)}
      className="menu-btn focus-corners pointer-events-auto relative z-30 grid size-nav-btn cursor-pointer place-items-center text-nav"
    >
      <span className="menu-bars" aria-hidden="true">
        <span className="menu-bar">
          <span />
        </span>
        <span className="menu-bar">
          <span />
        </span>
      </span>
    </button>
  );
}
