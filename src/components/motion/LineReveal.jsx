"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenNear } from "@/lib/whenNear";

// Line reveal (AGENTS.md §5.1). Lines only: chars/words would break Arabic joining.
// ---- Tweakable values ----
export const LINE_FROM = { yPercent: 140, skewY: -1, clipPath: "inset(0% 0% 100% 0%)" };
export const LINE_TO = { yPercent: 0, skewY: 0, clipPath: "inset(-40% 0% -28% 0%)" }; // room for ascenders / descenders
export const LINE = { duration: 0.8, ease: "power2.out", stagger: 0.09, start: "top 90%" };
export const HERO_LINE_DURATION = 1;

// Reveal any set of line elements once their trigger enters (also used on marquee lines).
export function revealLines(lines, { trigger, delay = 0, duration = LINE.duration, start = LINE.start, onComplete } = {}) {
  if (prefersReducedMotion()) {
    return gsap.fromTo(lines, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, delay, onComplete, scrollTrigger: { trigger, start, once: true } });
  }
  return gsap.fromTo(lines, LINE_FROM, {
    ...LINE_TO,
    duration,
    delay,
    ease: LINE.ease,
    stagger: LINE.stagger,
    onComplete,
    scrollTrigger: { trigger, start, once: true },
  });
}

// <LineReveal as="h2" className="text-h2">…</LineReveal>
// autoSplit re-splits on resize / font load; the returned tween keeps its place across re-splits.
// The split waits until the element is near the screen (lib/whenNear.js): splitting every block
// of the page up front was the main cost of the first load.
export function LineReveal({ as: Tag = "div", children, className = "", delay = 0, duration, ...props }) {
  const ref = useRef(null);

  useGSAP(
    (context, contextSafe) => {
      const el = ref.current;
      return whenNear(
        el,
        contextSafe(() =>
          SplitText.create(el, {
            type: "lines",
            linesClass: "reveal-line",
            // Lines only: the words stay whole and in order, so assistive tech reads the split text
            // as is. ("auto" would put aria-label on a <p>/<div>, where it is not allowed.)
            aria: "none",
            autoSplit: true,
            onSplit: (self) => revealLines(self.lines, { trigger: el, delay, duration }),
          }),
        ),
      );
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} {...props}>
      {children}
    </Tag>
  );
}
