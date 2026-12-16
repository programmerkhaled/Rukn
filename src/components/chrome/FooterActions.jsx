"use client";

import { useChrome } from "./ChromeProvider";

// End group of the footer. Hidden (slides down) when a page section repeats the CTA.
export function FooterActions({ children }) {
  const { actionsHidden, menuOpen } = useChrome();
  const hidden = actionsHidden && !menuOpen;

  return (
    <div data-hidden={hidden} inert={hidden} className="chrome-actions flex items-stretch gap-[0.5em]">
      {children}
    </div>
  );
}
