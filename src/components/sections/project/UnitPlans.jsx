"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { isRTL } from "@/lib/rtl";
import { useChrome } from "@/components/chrome/ChromeProvider";
import { LineReveal } from "@/components/motion/LineReveal";
import { SectionLabel } from "@/components/sections/SectionLabel";

// Floor plans: tabs per unit type. Switching opens the new plan from the bottom over the
// old one (same move as the hero photos), and the facts rise into place.
// Tabs follow the WAI-ARIA pattern: arrows (mirrored in RTL), Home / End.
// ---- Tweakable values ----
const PLAN = { duration: 1.1, ease: "power4.out", zoom: 1.2 };
const FACTS = { duration: 0.7, ease: "power3.out", stagger: 0.05 };

export function UnitPlans({ slug, label, title, tabsLabel, units, labels, lead }) {
  const locale = useLocale();
  const { openLead } = useChrome();
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const previous = useRef(0);
  const unit = units[active];
  const id = (part, i) => `plans-${slug}-${part}-${i}`;

  // Animate on change only (not on first render).
  useGSAP(
    () => {
      const from = previous.current;
      if (from === active) return;
      previous.current = active;
      const plans = ref.current.querySelectorAll(".plan-img");
      const incoming = plans[active];
      const facts = ref.current.querySelectorAll(".plan-fact");
      gsap.killTweensOf([...plans, ...facts]);

      if (prefersReducedMotion()) {
        gsap.set(plans, { clipPath: "inset(100% 0% 0% 0%)", zIndex: 0 });
        gsap.set(incoming, { clipPath: "inset(0% 0% 0% 0%)", zIndex: 1 });
        gsap.fromTo(facts, { opacity: 0 }, { opacity: 1, duration: 0.3 });
        return;
      }

      // Old plan stays underneath until the new one has covered it.
      plans.forEach((plan, i) => gsap.set(plan, { zIndex: i === active ? 2 : i === from ? 1 : 0 }));
      gsap.fromTo(
        incoming,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ...PLAN,
          onComplete: () => plans.forEach((plan, i) => i !== active && gsap.set(plan, { clipPath: "inset(100% 0% 0% 0%)" })),
        },
      );
      gsap.fromTo(incoming.querySelector("img"), { scale: PLAN.zoom }, { scale: 1, duration: PLAN.duration, ease: PLAN.ease });
      gsap.fromTo(facts, { yPercent: 100 }, { yPercent: 0, ...FACTS });
    },
    { dependencies: [active], scope: ref },
  );

  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    let next = null;
    if (step) next = (active + step * (isRTL(locale) ? -1 : 1) + units.length) % units.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = units.length - 1;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    ref.current.querySelector(`#${id("tab", next)}`)?.focus();
  };

  const facts = [
    [labels.beds, unit.beds],
    [labels.baths, unit.baths],
    [labels.area, unit.area],
    [labels.from, unit.price],
  ];

  return (
    <section ref={ref} aria-labelledby={`plans-title-${slug}`} className="page-grid py-stack text-charcoal">
      <SectionLabel index={2} className="col-span-full mb-gutter">
        {label}
      </SectionLabel>
      <LineReveal as="h2" id={`plans-title-${slug}`} className="col-span-8 font-display text-h2 mobile:col-span-4">
        {title}
      </LineReveal>

      <div
        role="tablist"
        aria-label={tabsLabel}
        onKeyDown={onKeyDown}
        className="col-span-full mt-block flex flex-wrap gap-x-gutter gap-y-[0.6em] border-b border-stone text-body"
      >
        {units.map((item, i) => (
          <button
            key={item.name}
            type="button"
            role="tab"
            id={id("tab", i)}
            aria-selected={i === active}
            aria-controls={id("panel", 0)}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="plan-tab relative pb-[0.8em] transition-opacity duration-(--duration-hover) aria-[selected=false]:opacity-50 hover:opacity-100"
          >
            {item.name}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={id("panel", 0)}
        aria-labelledby={id("tab", active)}
        className="col-span-full mt-gutter grid grid-cols-subgrid items-end gap-y-gutter"
      >
        {/* All plans are stacked; only the active one is open */}
        <div className="relative col-span-7 aspect-[4/3] overflow-clip bg-sand-veil tablet:col-span-8 mobile:col-span-4">
          {units.map((item, i) => (
            <div
              key={item.name}
              aria-hidden={i !== active}
              className="plan-img absolute inset-0 overflow-clip"
              style={{ clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)", zIndex: i === 0 ? 1 : 0 }}
            >
              <Image
                src={item.image}
                alt={i === active ? item.alt : ""}
                fill
                sizes="(max-width: 650px) 92vw, (max-width: 1024px) 91vw, 57vw"
                className="object-contain"
              />
            </div>
          ))}
        </div>

        <div className="col-span-4 col-start-9 tablet:col-span-8 tablet:col-start-1 mobile:col-span-4">
          <h3 className="font-display text-h3">{unit.name}</h3>
          <dl className="mt-gutter">
            {facts.map(([term, value]) => (
              <div key={term} className="flex items-baseline justify-between gap-gutter border-t border-stone py-[0.8em]">
                <dt className="text-nav opacity-70">{term}</dt>
                <dd className="overflow-clip text-body">
                  <span className="plan-fact inline-block">{value}</span>
                </dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => openLead(lead)}
            className="cta-btn mt-gutter inline-flex items-center gap-[0.8em] bg-clay px-[1.6em] py-[0.9em] text-body text-plaster"
          >
            <span>{labels.ask}</span>
            <svg viewBox="0 0 20 20" aria-hidden="true" className="cta-arrow size-[0.9em] rtl:-scale-x-100">
              <path d="M2 10h15M11 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
