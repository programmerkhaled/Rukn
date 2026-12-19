"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { LineReveal } from "@/components/motion/LineReveal";
import { SectionLabel } from "@/components/sections/SectionLabel";
import { RollingNumber } from "@/components/motion/RollingNumber";

// Payment plan 10 / 40 / 50: a bar split in proportion fills from the reading start,
// segment by segment, while each percentage rolls up (RollingNumber). Texts reveal by line (§5.1).
// ---- Tweakable values ----
const FILL = { duration: 1.1, ease: "power3.inOut", stagger: 0.18 };
const START = "top 90%"; // the bar enters first; the numbers sit just below it
const NUMBER_STAGGER = 0.18; // s between the three percentages
const SWATCHES = ["bg-clay", "bg-saffron", "bg-charcoal"]; // one per step, bar + legend

export function PaymentPlan({ slug, label, title, steps, note }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return; // final state is already rendered
      const segments = ref.current.querySelectorAll(".pay-segment");
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current.querySelector(".pay-bar"), start: START, once: true } });
      tl.fromTo(segments, { scaleX: 0 }, { scaleX: 1, ...FILL }, 0);
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby={`payment-title-${slug}`} className="page-grid py-stack text-charcoal">
      <SectionLabel index={3} className="col-span-full mb-gutter">
        {label}
      </SectionLabel>
      <LineReveal as="h2" id={`payment-title-${slug}`} className="col-span-8 font-display text-h2 mobile:col-span-4">
        {title}
      </LineReveal>

      {/* Proportional bar (decorative; the list below carries the content) */}
      <div aria-hidden="true" className="pay-bar col-span-full mt-block flex h-[0.5em] gap-[0.25em]">
        {steps.map((step, i) => (
          <span
            key={step.label}
            style={{ flexGrow: step.percent }}
            className={`pay-segment block h-full origin-(--origin-start) ${SWATCHES[i]}`}
          />
        ))}
      </div>

      <ol className="col-span-full mt-gutter grid grid-cols-subgrid gap-y-gutter">
        {steps.map((step, i) => (
          <li key={step.label} className="col-span-4 tablet:col-span-8 mobile:col-span-4">
            <p lang="en" className="font-display text-stat">
              <RollingNumber value={`${step.percent}%`} delay={i * NUMBER_STAGGER} />
            </p>
            <h3 className="mt-[0.3em] flex items-center gap-[0.6em] text-h3">
              <span aria-hidden="true" className={`size-[0.4em] shrink-0 ${SWATCHES[i]}`} />
              {step.label}
            </h3>
            <LineReveal as="p" className="mt-[0.6em] max-w-[28ch] text-body opacity-80">
              {step.body}
            </LineReveal>
          </li>
        ))}
      </ol>

      <p className="col-span-full mt-block text-nav opacity-70">{note}</p>
    </section>
  );
}
