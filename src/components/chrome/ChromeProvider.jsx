"use client";

import { createContext, use, useCallback, useEffect, useRef, useState } from "react";

// Shared state for the fixed chrome (header, footer bar, menu panel).
// Later sections read/write it: the selection menu (4), collection pages set the
// theme (6), the CTA section hides the footer actions (10), CTAs open the interest form (11).
const ChromeContext = createContext(null);

export function ChromeProvider({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectionOpen, setSelectionOpen] = useState(false);
  // "dark" text on plaster | "light" text on colour, per edge: on scroll the header and the
  // footer bar sit over different sections, so they can differ for a while.
  const [theme, setThemeState] = useState({ header: "dark", footer: "dark" });
  const setTheme = useCallback((value, edge) => {
    setThemeState((current) => {
      if (edge) return current[edge] === value ? current : { ...current, [edge]: value };
      return current.header === value && current.footer === value ? current : { header: value, footer: value };
    });
  }, []);
  const [actionsHidden, setActionsHidden] = useState(false);
  // Interest form overlay (section 11): { open, preset }, opened from CTAs anywhere.
  // preset picks the "preferred project" option: "c:<collection>" or "p:<project>".
  const [lead, setLead] = useState({ open: false, preset: null });
  const openLead = useCallback((preset = null) => setLead({ open: true, preset }), []);
  const closeLead = useCallback(() => setLead((current) => ({ ...current, open: false })), []);
  // Thank-you dialog after any interest form; data { name, method, waUrl } stays while it fades out.
  const [thanks, setThanks] = useState({ open: false, data: null });
  const showThanks = useCallback((data) => setThanks({ open: true, data }), []);
  const closeThanks = useCallback(() => setThanks((current) => ({ ...current, open: false })), []);
  const menuButtonRef = useRef(null);

  const value = {
    menuOpen,
    setMenuOpen,
    selectionOpen,
    setSelectionOpen,
    theme,
    setTheme,
    actionsHidden,
    setActionsHidden,
    lead,
    openLead,
    closeLead,
    thanks,
    showThanks,
    closeThanks,
    menuButtonRef,
  };

  return <ChromeContext value={value}>{children}</ChromeContext>;
}

export function useChrome() {
  const ctx = use(ChromeContext);
  if (!ctx) throw new Error("useChrome must be used inside <ChromeProvider>");
  return ctx;
}

// Wraps the header or the footer bar so the CSS theme variables reach it.
export function ChromeLayer({ edge, children }) {
  const { theme } = useChrome();
  return (
    <div data-chrome={theme[edge]} className="contents">
      {children}
    </div>
  );
}

// Drop <ChromeTheme value="light" /> into a page with a coloured background.
export function ChromeTheme({ value }) {
  const { setTheme } = useChrome();
  useEffect(() => {
    setTheme(value);
    return () => setTheme("dark");
  }, [value, setTheme]);
  return null;
}
