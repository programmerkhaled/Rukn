"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useChrome } from "@/components/chrome/ChromeProvider";
import { LeadForm } from "@/components/overlays/LeadForm";

// The interest form, inline on the contact page. Same fields and thank-you dialog as the
// side panel (§5.8); its fields rise in one after another when the card enters.
// ---- Tweakable values ----
const ITEMS = { duration: 0.7, ease: "power3.out", stagger: 0.05 };
const ITEM_RISE = 24; // px
const START = "top 85%";

export function ContactForm() {
  const { showThanks } = useChrome();
  const ref = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-lead-item]",
        { y: ITEM_RISE, opacity: 0 },
        { y: 0, opacity: 1, ...ITEMS, scrollTrigger: { trigger: ref.current, start: START, once: true } },
      );
    },
    { scope: ref },
  );

  return (
    <div ref={ref}>
      <LeadForm idPrefix="contact" pairSelects onSubmitted={showThanks} className="mt-[1.2em]" />
    </div>
  );
}
