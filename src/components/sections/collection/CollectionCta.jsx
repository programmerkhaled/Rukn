"use client";

import { useRef } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useChrome } from "@/components/chrome/ChromeProvider";
import { LineReveal } from "@/components/motion/LineReveal";

// Collection CTA (AGENTS.md §5.7-9): a large line, then "Talk to us" opens the interest form.
// While it is on screen the fixed footer actions slide away (they would repeat this CTA).
// `lead` presets the form: "c:<collection>" (default) or "p:<project>". Also used on project pages.
export function CollectionCta({ slug, title, action, note, lead = `c:${slug}` }) {
  const ref = useRef(null);
  const { setActionsHidden, openLead } = useChrome();

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => setActionsHidden(self.isActive),
      });
      return () => setActionsHidden(false);
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby={`collection-cta-title-${slug}`} className="page-grid py-stack text-center text-charcoal">
      <LineReveal as="h2" id={`collection-cta-title-${slug}`} className="col-span-10 col-start-2 font-display text-stat tablet:col-span-8 tablet:col-start-1 mobile:col-span-4">
        {title}
      </LineReveal>

      <div className="col-span-full mt-block flex flex-col items-center gap-gutter">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => openLead(lead)}
          className="cta-btn inline-flex items-center gap-[0.8em] bg-clay px-[1.8em] py-[1em] text-body text-plaster"
        >
          <span>{action}</span>
          <svg viewBox="0 0 20 20" aria-hidden="true" className="cta-arrow size-[0.9em] rtl:-scale-x-100">
            <path d="M2 10h15M11 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <p className="text-nav opacity-85">{note}</p>
      </div>
    </section>
  );
}
