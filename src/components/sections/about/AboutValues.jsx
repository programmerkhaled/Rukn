"use client";

import { useRef } from "react";
import { gsap, useGSAP, EASES, prefersReducedMotion } from "@/lib/gsap";
import { LineReveal } from "@/components/motion/LineReveal";
import { RuknMark } from "@/components/brand/RuknMark";
import { SectionLabel } from "@/components/sections/SectionLabel";

// Values: four columns (two on tablet, one on phones). Each top rule draws from the reading
// start, one after another, then titles and texts reveal by line (§5.1).
// ---- Tweakable values ----
const RULES = { duration: 1, ease: EASES.standard, stagger: 0.12 };
const START = "top 85%";

export function AboutValues({ index = 2, label, title, items }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".value-rule",
        { scaleX: 0 },
        { scaleX: 1, ...RULES, scrollTrigger: { trigger: ref.current.querySelector("ol"), start: START, once: true } },
      );
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby="about-values-title" className="page-grid py-stack text-charcoal">
      <SectionLabel index={index} className="col-span-full mb-gutter">
        {label}
      </SectionLabel>
      <LineReveal as="h2" id="about-values-title" className="col-span-8 font-display text-h2 mobile:col-span-4">
        {title}
      </LineReveal>

      <ol className="col-span-full mt-block grid grid-cols-subgrid gap-y-block mobile:gap-y-gutter">
        {items.map((item, i) => (
          <li key={item.title} className="relative col-span-3 pt-gutter tablet:col-span-4 mobile:col-span-4">
            <span aria-hidden="true" className="value-rule absolute inset-x-0 top-0 h-px origin-(--origin-start) bg-charcoal/30" />
            <p className="flex items-center justify-between text-nav">
              <RuknMark className="size-[1em] text-clay" />
              <span lang="en">({String(i + 1).padStart(2, "0")})</span>
            </p>
            <LineReveal as="h3" className="mt-gutter font-display text-h3">
              {item.title}
            </LineReveal>
            <LineReveal as="p" className="mt-[0.8em] max-w-[26ch] text-body opacity-80">
              {item.body}
            </LineReveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
