"use client";

import { useRef } from "react";
import { gsap, useGSAP, EASES, prefersReducedMotion } from "@/lib/gsap";
import { LineReveal } from "@/components/motion/LineReveal";

// Contact channels: one row each (label + hint, then the value large). Each top rule draws
// from the reading start, then the value reveals by line (§5.1). Rows are real links.
// ---- Tweakable values ----
const RULES = { duration: 1, ease: EASES.standard, stagger: 0.12 };
const START = "top 90%";

export function ContactChannels({ items }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(".channel-rule", { scaleX: 0 }, { scaleX: 1, ...RULES, scrollTrigger: { trigger: ref.current, start: START, once: true } });
    },
    { scope: ref },
  );

  return (
    <ul ref={ref}>
      {items.map((item) => (
        <li key={item.key} className="relative">
          <span aria-hidden="true" className="channel-rule absolute inset-x-0 top-0 h-px origin-(--origin-start) bg-charcoal/30" />
          <a
            href={item.href}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noopener noreferrer" : undefined}
            className="channel-link group flex items-end justify-between gap-gutter py-[1.1em]"
          >
            <span className="flex flex-col gap-[0.6em]">
              <span className="flex items-baseline gap-[0.8em] text-nav">
                <span>{item.label}</span>
                <span className="opacity-60">{item.hint}</span>
              </span>
              <LineReveal as="span" lang={item.latin ? "en" : undefined} dir={item.latin ? "ltr" : undefined} className="block font-display text-h4 whitespace-nowrap">
                {item.value}
              </LineReveal>
            </span>
            <svg viewBox="0 0 20 20" aria-hidden="true" className="channel-arrow mb-[0.6em] size-[calc(1.4vw*var(--s))] shrink-0 rtl:-scale-x-100">
              <path d="M4 16L16 4M7 4h9v9" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
