"use client";

import { useRef } from "react";
import { gsap, useGSAP, EASES } from "@/lib/gsap";
import { useDirection } from "@/lib/rtl";

// Phase 0 check: Lenis → ScrollTrigger sync, CustomEase, and RTL-aware x.
export function ScrollProbe({ title, note, endLabel }) {
  const scope = useRef(null);
  const { isRTL, sign } = useDirection();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".probe-bar",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            transformOrigin: isRTL ? "right center" : "left center",
            scrollTrigger: { trigger: scope.current, start: "top bottom", end: "bottom bottom", scrub: true },
          },
        );

        gsap.from(".probe-box", {
          x: -160 * sign,
          autoAlpha: 0,
          duration: 0.8,
          ease: EASES.standard,
          stagger: 0.14,
          scrollTrigger: { trigger: ".probe-row", start: "top 90%", once: true },
        });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(".probe-box", {
          autoAlpha: 0,
          duration: 0.4,
          scrollTrigger: { trigger: ".probe-row", start: "top 90%", once: true },
        });
      });
    },
    { scope, dependencies: [isRTL, sign], revertOnUpdate: true },
  );

  return (
    <section ref={scope} className="relative min-h-[220svh] border-t border-stone px-page py-section">
      <div className="sticky top-0 z-10 bg-plaster/90 py-4">
        <h2 className="font-display text-h3">{title}</h2>
        <p className="mt-2 max-w-[60ch] text-body">{note}</p>
        <div className="mt-4 h-1 w-full bg-stone">
          <div className="probe-bar h-full w-full bg-clay" />
        </div>
      </div>

      <div className="probe-row mt-[60svh] flex gap-gutter">
        <div className="probe-box size-hero bg-seafront" />
        <div className="probe-box size-hero bg-oasis" />
        <div className="probe-box size-hero bg-clay" />
      </div>

      <p className="absolute bottom-page start-page text-eyebrow text-charcoal/60">{endLabel}</p>
    </section>
  );
}
