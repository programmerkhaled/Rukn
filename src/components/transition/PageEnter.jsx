"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTransitionRouter } from "./TransitionProvider";

// Rendered by template.jsx around every page: reports the arrival so the
// transition layer can leave. Runs after the page's own effects (children first),
// so the page entry is already set up when the layer goes.
export function PageEnter({ children }) {
  const { enter } = useTransitionRouter();
  const pathname = usePathname(); // full path with the locale, like window.location

  useEffect(() => {
    enter(pathname);
  }, [enter, pathname]);

  return children;
}
