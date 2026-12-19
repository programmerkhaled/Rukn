"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { justifyLines } from "@/lib/justify";
import { whenNear } from "@/lib/whenNear";
import { SectionLabel } from "@/components/sections/SectionLabel";

// Manifesto: one large paragraph, justified in Arabic by kashida, without wide word gaps
// (lib/justify.js; English stays start-aligned), whose lines light up one by one
// as you read down the page (scrubbed with the scroll). Split by lines only (§5.1).
// ---- Tweakable values ----
const DIM = 0.14; // opacity of a line not yet read
const RANGE = { start: "top 75%", end: "bottom 55%", scrub: 0.4 };

export function AboutManifesto({ index, label, text, note }) {
  const ref = useRef(null);

  useGSAP(
    (context, contextSafe) => {
      const el = ref.current.querySelector(".manifesto-text");
      const reduced = prefersReducedMotion();
      // Re-splits (and re-justifies) on resize and once the fonts are in. Set up near the screen.
      return whenNear(el, contextSafe(() => SplitText.create(el, {
        type: "lines",
        linesClass: "manifesto-line",
        aria: "none", // the visible copy is aria-hidden (kashida); the sr-only copy is read instead
        autoSplit: true,
        onSplit: (self) => {
          justifyLines(self.lines, el.closest("[lang]")?.lang);
          if (reduced) return;
          return gsap.fromTo(
            self.lines,
            { opacity: DIM },
            { opacity: 1, ease: "none", stagger: 0.5, scrollTrigger: { trigger: el, ...RANGE } },
          );
        },
      })));
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby="about-manifesto" className="page-grid py-stack text-charcoal">
      <SectionLabel index={index} id="about-manifesto" className="col-span-full mb-block">
        {label}
      </SectionLabel>
      <p className="sr-only">{text}</p>
      <p aria-hidden="true" className="manifesto-text col-span-10 col-start-2 font-display text-h2 tablet:col-span-8 tablet:col-start-1 mobile:col-span-4 mobile:text-h3">
        {text}
      </p>
      <p className="col-span-4 col-start-8 mt-block text-body opacity-70 tablet:col-span-5 tablet:col-start-4 mobile:col-span-4 mobile:col-start-1">
        {note}
      </p>
    </section>
  );
}
