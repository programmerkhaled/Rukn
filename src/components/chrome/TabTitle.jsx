"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

// While the tab is in the background its title becomes a short line picked at random
// (never the same twice in a row), short enough to fit a browser tab; the page title
// comes back the moment the visitor returns.
export function TabTitle() {
  const t = useTranslations("Chrome");
  const lines = t.raw("away");

  useEffect(() => {
    let saved = null;
    let last = -1;
    const onVisibility = () => {
      if (document.hidden) {
        saved = document.title;
        let i = Math.floor(Math.random() * lines.length);
        if (i === last) i = (i + 1) % lines.length;
        last = i;
        document.title = lines[i];
      } else if (saved !== null) {
        document.title = saved;
        saved = null;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (saved !== null) document.title = saved;
    };
  }, [lines]);

  return null;
}
