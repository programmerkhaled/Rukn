"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

// Single Lenis instance for the whole app. Overlays call getLenis()?.stop() / start().
let instance = null;
export const getLenis = () => instance;

export function SmoothScroll({ children }) {
  useEffect(() => {
    // Reduced motion → keep native scrolling, ScrollTrigger works as usual.
    if (!prefersReducedMotion()) {
      instance = new Lenis({ autoRaf: false });
      instance.on("scroll", ScrollTrigger.update);
    }

    const raf = (time) => instance?.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Measurements change once web fonts land.
    let alive = true;
    document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());

    return () => {
      alive = false;
      gsap.ticker.remove(raf);
      instance?.destroy();
      instance = null;
    };
  }, []);

  return children;
}
