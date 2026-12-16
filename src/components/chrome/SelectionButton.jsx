"use client";

import { useTranslations } from "next-intl";
import { useChrome } from "./ChromeProvider";

// Four squares = four collections. On hover they slide out to the corners and
// become the four hero corners (RUKN touch).
function SquaresIcon() {
  return (
    <span className="sel-icon" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="sel-q">
          <span />
        </span>
      ))}
    </span>
  );
}

function Content({ label }) {
  return (
    <span className="flex h-full items-center gap-[0.75em] px-[1.1em]">
      <span>{label}</span>
      <SquaresIcon />
    </span>
  );
}

// "Our projects": opens the selection menu; reads "Close" while it is open.
export function SelectionButton() {
  const t = useTranslations("Chrome");
  const { selectionOpen, setSelectionOpen, menuOpen } = useChrome();
  const label = selectionOpen ? t("selectionClose") : t("selection");

  return (
    <button
      type="button"
      inert={menuOpen}
      data-chrome-item
      aria-expanded={selectionOpen}
      aria-controls="selection-menu"
      onClick={() => setSelectionOpen((open) => !open)}
      className="sel-btn focus-corners pointer-events-auto h-nav-btn cursor-pointer text-nav"
    >
      <Content label={label} />
      {/* Same content again, revealed by the fill so the colour flips exactly at its edge */}
      <span className="sel-fill" aria-hidden="true">
        <Content label={label} />
      </span>
    </button>
  );
}
