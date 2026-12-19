"use client";

import { useLocale } from "next-intl";
import { formatNumber } from "@/lib/rtl";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { SectionLabel } from "@/components/sections/SectionLabel";

// Numbers: big Latin figures (grouped, e.g. 1,356) that roll up into place as the row enters,
// each over a short label. The final values are server-rendered (no JS / reduced motion).
// ---- Tweakable values ----
const STAGGER = 0.12; // s between the figures
// Figure size follows the column width (cqi), capped by the stat size: "1,356" must fit its column.
const FIT = "min(26cqi, var(--text-stat))";

export function AboutNumbers({ label, items, index = 3 }) {
  const locale = useLocale();

  return (
    <section aria-labelledby="about-numbers-title" className="page-grid py-stack text-charcoal">
      <SectionLabel index={index} as="h2" id="about-numbers-title" className="col-span-full mb-block">
        {label}
      </SectionLabel>

      <dl className="col-span-full grid grid-cols-subgrid gap-y-block mobile:gap-y-gutter">
        {items.map((item, i) => (
          <div key={item.label} className="@container col-span-3 flex flex-col-reverse border-t border-stone pt-gutter tablet:col-span-4 mobile:col-span-4">
            <dt className="mt-[0.6em] text-body opacity-80">{item.label}</dt>
            <dd lang="en" className="font-display text-stat" style={{ fontSize: FIT }}>
              <RollingNumber value={`${formatNumber(item.value, locale)}${item.suffix ?? ""}`} delay={i * STAGGER} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
