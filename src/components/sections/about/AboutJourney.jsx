"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { LineReveal } from "@/components/motion/LineReveal";
import { SectionLabel } from "@/components/sections/SectionLabel";

// Journey: milestones down the end side; on the start side a sticky year rolls (masked,
// bottom → top) to the milestone in the middle of the screen, and a rail fills with the scroll.
// On phones the sticky year hides and each milestone shows its own year.
// ---- Tweakable values ----
const ROLL = { duration: 0.9, ease: "expo.out" };
const ACTIVE = { start: "top 55%", end: "bottom 55%" }; // a milestone is "current" while it crosses here

export function AboutJourney({ index, label, title, items }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const col = q(".journey-years")[0];
      const steps = q(".journey-step");
      const reduced = prefersReducedMotion();

      const show = (i) => {
        gsap.to(col, { yPercent: (-100 * i) / items.length, ...(reduced ? { duration: 0 } : ROLL), overwrite: true });
        steps.forEach((step, n) => step.classList.toggle("is-past", n <= i));
      };
      show(0);

      steps.forEach((step, i) =>
        ScrollTrigger.create({
          trigger: step,
          ...ACTIVE,
          onToggle: (self) => self.isActive && show(i),
        }),
      );

      if (!reduced) {
        gsap.fromTo(
          q(".journey-rail-fill"),
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: q("ol")[0], start: "top 55%", end: "bottom 55%", scrub: 0.3 } },
        );
      }
    },
    { scope: ref, dependencies: [items.length] },
  );

  return (
    <section ref={ref} aria-labelledby="about-journey-title" className="page-grid py-stack text-charcoal">
      <SectionLabel index={index} className="col-span-full mb-gutter">
        {label}
      </SectionLabel>
      <LineReveal as="h2" id="about-journey-title" className="col-span-8 font-display text-h2 mobile:col-span-4">
        {title}
      </LineReveal>

      {/* Sticky rolling year (decorative: each milestone carries its year for screen readers) */}
      <div aria-hidden="true" className="col-span-5 mt-block mobile:hidden">
        <div className="sticky top-[calc(50svh-0.7em)] font-display text-display text-clay">
          <span lang="en" className="rolling block" style={{ "--roll-lh": "1.15em" }}>
            <span className="roll-mask">
              <span className="journey-years roll-col">
                {items.map((item) => (
                  <span key={item.year} className="roll-cell text-start">
                    {item.year}
                  </span>
                ))}
              </span>
            </span>
          </span>
        </div>
      </div>

      <ol className="relative col-span-6 col-start-7 mt-block tablet:col-span-4 tablet:col-start-5 mobile:col-span-4 mobile:col-start-1">
        <span aria-hidden="true" className="absolute inset-y-0 start-0 w-px bg-charcoal/15">
          <span className="journey-rail-fill block h-full w-full origin-top bg-clay" />
        </span>
        {items.map((item) => (
          <li key={item.year} className="journey-step relative ps-gutter pb-block last:pb-0">
            <span aria-hidden="true" className="journey-dot absolute start-0 top-[0.55em] size-[9px] -translate-x-1/2 rotate-45 rtl:translate-x-1/2" />
            <p lang="en" className="text-nav text-clay">
              {item.year}
            </p>
            <LineReveal as="h3" className="mt-[0.6em] font-display text-h3">
              {item.title}
            </LineReveal>
            <LineReveal as="p" className="mt-[0.8em] max-w-[36ch] text-body opacity-80">
              {item.body}
            </LineReveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
