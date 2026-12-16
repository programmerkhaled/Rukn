"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { dirSign } from "@/lib/rtl";

// ---- Tweakable values (AGENTS.md §5.2) ----
const SECONDS_PER_SCREEN = 15; // ≈ 15s for one viewport width
const speedFactor = (vw) => (vw < 479 ? 0.25 : vw < 991 ? 0.5 : 1);
const copiesFor = (vw, width) => Math.max(3, Math.ceil((2 * vw) / width) + 1);

// .marquee > .marquee-scroll > .marquee-collection (copies are made here, in JS).
// The track is laid out LTR; in RTL it moves to the right, with the reading direction.
export function Marquee({ children, playing = true, className = "", lineClassName = "" }) {
  const locale = useLocale();
  const rootRef = useRef(null);
  const tweenRef = useRef(null);
  const playingRef = useRef(playing);

  useGSAP(
    () => {
      const root = rootRef.current;
      const scroll = root.querySelector(".marquee-scroll");
      const original = scroll.querySelector(".marquee-collection");
      const sign = dirSign(locale); // ltr: x → -width · rtl: x → +width
      const reduce = prefersReducedMotion();
      let lastWidth = 0;
      let lastVw = 0;
      let frame = 0;

      const removeClones = () => scroll.querySelectorAll("[data-marquee-clone]").forEach((n) => n.remove());

      const build = () => {
        const width = original.getBoundingClientRect().width;
        const vw = window.innerWidth;
        if (!width || (width === lastWidth && vw === lastVw)) return;
        lastWidth = width;
        lastVw = vw;

        // Keep the current place in the loop across rebuilds.
        const progress = tweenRef.current ? tweenRef.current.progress() : 0;
        tweenRef.current?.kill();

        removeClones();
        for (let i = 1; i < copiesFor(vw, width); i++) {
          const clone = original.cloneNode(true);
          clone.setAttribute("data-marquee-clone", "");
          clone.setAttribute("aria-hidden", "true");
          scroll.appendChild(clone);
        }

        if (reduce) {
          gsap.set(scroll, { x: 0 });
          return;
        }

        const wrap = gsap.utils.wrap(-width, 0);
        gsap.set(scroll, { x: 0 });
        tweenRef.current = gsap.to(scroll, {
          x: sign * -width,
          duration: (width / vw) * SECONDS_PER_SCREEN * speedFactor(vw),
          ease: "none",
          repeat: -1,
          paused: !playingRef.current,
          modifiers: { x: (x) => `${wrap(parseFloat(x))}px` },
        });
        tweenRef.current.progress(progress);
      };

      build();
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(build);
      });
      observer.observe(root);
      observer.observe(original);

      return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        tweenRef.current?.kill();
        tweenRef.current = null;
        removeClones();
      };
    },
    { scope: rootRef, dependencies: [locale] },
  );

  // Paused while the page is leaving (section 5) or before the hero entry ends.
  useEffect(() => {
    playingRef.current = playing;
    if (playing) tweenRef.current?.play();
    else tweenRef.current?.pause();
  }, [playing]);

  return (
    <div ref={rootRef} className={`marquee w-full overflow-x-clip ${className}`}>
      {/* LTR box so the track starts at the left edge in both directions */}
      <div dir="ltr" className={`marquee-line ${lineClassName}`}>
        <div className="marquee-scroll flex w-max">
          <div dir={locale === "ar" ? "rtl" : "ltr"} className="marquee-collection flex shrink-0 items-center">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
