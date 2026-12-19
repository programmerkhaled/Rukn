"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { LineReveal } from "@/components/motion/LineReveal";
import { SectionLabel } from "@/components/sections/SectionLabel";
import { RollingNumber } from "@/components/motion/RollingNumber";

// Construction progress: the percentage rolls up (RollingNumber) while a line fills to it (ticks mark
// where each milestone ends), then the milestones list settles, marker by marker.
// Markers: done = filled square, current = outlined with a filled core, upcoming = faint.
// ---- Tweakable values ----
const FILL = { duration: 1.8, ease: "power3.out" };
const MARKERS = { duration: 0.6, ease: "back.out(2)", stagger: 0.08, delay: 0.4 };
const START = "top 75%";

export function ConstructionProgress({ slug, label, title, progress, updated, milestones, statusLabels }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(ref);
      const tl = gsap.timeline({ scrollTrigger: { trigger: q(".progress-head")[0], start: START, once: true } });
      tl.fromTo(q(".progress-fill"), { scaleX: 0 }, { scaleX: progress / 100, ...FILL }, 0);
      tl.fromTo(q(".milestone-marker"), { scale: 0 }, { scale: 1, ...MARKERS }, 0);
      tl.fromTo(q(".milestone"), { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: MARKERS.stagger }, MARKERS.delay);
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby={`progress-title-${slug}`} className="page-grid py-stack text-charcoal">
      <SectionLabel index={4} as="h2" id={`progress-title-${slug}`} className="col-span-full mb-gutter">
        {label}
      </SectionLabel>

      <div className="progress-head col-span-5 tablet:col-span-8 mobile:col-span-4">
        <p className="text-body">{title}</p>
        <p lang="en" className="font-display text-stat">
          <RollingNumber value={`${progress}%`} start={START} />
        </p>
        <LineReveal as="p" className="mt-[0.6em] text-nav opacity-60">
          {updated}
        </LineReveal>
      </div>

      <ol className="col-span-6 col-start-7 self-end tablet:col-span-8 tablet:col-start-1 tablet:mt-block mobile:col-span-4">
        {milestones.map((milestone) => (
          <li key={milestone.label} className="milestone flex items-center gap-[0.8em] border-t border-stone py-[0.8em] text-body last:border-b">
            <span
              aria-hidden="true"
              data-status={milestone.status}
              className="milestone-marker grid size-[0.7em] shrink-0 place-items-center border border-clay data-[status=done]:bg-clay data-[status=upcoming]:border-stone"
            >
              {milestone.status === "current" ? <span className="size-[0.3em] bg-clay" /> : null}
            </span>
            <span className="flex-1">{milestone.label}</span>
            <span className="text-nav opacity-60">{statusLabels[milestone.status]}</span>
          </li>
        ))}
      </ol>

      {/* Progress line with a tick where each milestone ends */}
      <div className="relative col-span-full mt-block h-[2px] bg-stone">
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-labelledby={`progress-title-${slug}`}
          className="progress-fill absolute inset-0 origin-(--origin-start) bg-clay"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
        {milestones.map((milestone) => (
          <span
            key={milestone.label}
            aria-hidden="true"
            className="absolute -top-[0.35em] h-[calc(0.7em+2px)] w-px bg-charcoal/40"
            style={{ insetInlineStart: `${milestone.at}%` }}
          />
        ))}
      </div>
    </section>
  );
}
