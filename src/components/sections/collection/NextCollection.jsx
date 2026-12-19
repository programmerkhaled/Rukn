"use client";

import { useRef } from "react";
import { Link } from "@/i18n/navigation";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenNear } from "@/lib/whenNear";
import { useChrome } from "@/components/chrome/ChromeProvider";
import { useTransitionRouter } from "@/components/transition/TransitionProvider";

// Next collection (AGENTS.md §5.7-10, reworked): the page ends on a pinned panel. Scrolling
// on raises the next collection's colour from the bottom (the text turns light where it
// passes) while an odometer rolls 000% → 100% and a line fills. At 100% the screen is that
// colour, so the next page opens on it with no visible cut (§5.6 "flat"), in the order
// Seafront → Oases → City Core → Rare → Seafront. A click on the name still works, and with
// reduced motion it is a plain link (no pin, no auto-navigation).
// ---- Tweakable values ----
const DISTANCE = 1.4; // scroll length of the fill, in viewport heights
const FIRE_AT = 0.995; // progress that opens the next page
const DIM = 0.25; // opacity of leading zeros on the odometer
const CHROME_FOOTER_AT = 0.08; // fill share at which the footer bar sits on colour
const CHROME_HEADER_AT = 0.92; // … and the header

// Odometer cells: ones / tens roll 0–9 then on to the next 0; hundreds 0–1.
const PLACES = [
  { place: "hundreds", cells: 2 },
  { place: "tens", cells: 11 },
  { place: "ones", cells: 11 },
];

// Mechanical carry: a column only turns while the one to its right passes 9 → 0.
const odometer = (p) => {
  const v = Math.min(100, Math.max(0, p * 100));
  const ones = v % 10;
  const turn = Math.max(0, ones - 9);
  const tensBase = Math.floor(v / 10) % 10;
  return {
    ones,
    tens: tensBase + turn,
    hundreds: Math.floor(v / 100) + (tensBase === 9 ? turn : 0),
  };
};

function Face({ label, index, title, summary, hint, light = false }) {
  return (
    <div className={`next-face absolute inset-0 flex flex-col px-page ${light ? "text-plaster" : "text-charcoal"}`}>
      <div className="flex items-center justify-between text-nav">
        <span className="flex items-center gap-[0.6em]">
          <span>{label}</span>
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-[1em] rtl:-scale-x-100">
            <path d="M2 10h15M11 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </span>
        <span lang="en">{index}</span>
      </div>

      <div className="my-auto">
        <p className="font-display text-stat">{title}</p>
        <p className="mt-[0.6em] max-w-[34ch] text-body opacity-85">{summary}</p>
      </div>

      <div className="next-progress">
        <div className="flex items-end justify-between gap-gutter">
          <span className="next-hint text-nav opacity-85">{hint}</span>
          <span lang="en" dir="ltr" className="rolling font-display text-stat">
            <span className="roll-num">
              {PLACES.map(({ place, cells }) => (
                <span key={place} className="roll-mask odo-mask" data-place={place}>
                  <span className="roll-col odo-col" data-place={place} data-cells={cells}>
                    {Array.from({ length: cells }, (_, n) => (
                      <span key={n} className="roll-cell">
                        {n % 10}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
              <span className="roll-mask">
                <span className="roll-cell">%</span>
              </span>
            </span>
          </span>
        </div>
        <span className="mt-gutter block h-px w-full bg-current/25">
          <span className="next-line block h-full w-full origin-(--origin-start) scale-x-0 bg-current" />
        </span>
      </div>
    </div>
  );
}

export function NextCollection({ slug, href, label, index, title, summary, hint, color }) {
  const ref = useRef(null);
  const { navigate } = useTransitionRouter();
  const { setTheme } = useChrome();

  useGSAP(
    (context, contextSafe) => {
      if (prefersReducedMotion()) return;
      const root = ref.current;
      // The panel closes the page: set it up (pin and all) only when it gets near (lib/whenNear.js).
      let teardown = null;
      const cancel = whenNear(root, contextSafe(() => {
        const q = gsap.utils.selector(root);
        const fill = q(".next-fill")[0];
        const lines = q(".next-line");
        const cols = Object.fromEntries(PLACES.map(({ place }) => [place, q(`.odo-col[data-place="${place}"]`)]));
        const masks = Object.fromEntries(PLACES.map(({ place }) => [place, q(`.odo-mask[data-place="${place}"]`)]));
        // Only a real scroll (wheel, touch, keys) may open the next page, never a restored position.
        let armed = false;
        let fired = false;
        const arm = () => (armed = true);
        const inputs = ["wheel", "touchmove", "keydown"];
        inputs.forEach((type) => window.addEventListener(type, arm, { passive: true }));

        const render = (p, theme = true) => {
          gsap.set(fill, { clipPath: `inset(${(1 - p) * 100}% 0% 0% 0%)` });
          gsap.set(lines, { scaleX: p });
          const pos = odometer(p);
          PLACES.forEach(({ place, cells }) => gsap.set(cols[place], { yPercent: (-100 * pos[place]) / cells }));
          gsap.set(masks.hundreds, { opacity: DIM + (1 - DIM) * Math.min(1, pos.hundreds) });
          gsap.set(masks.tens, { opacity: p >= 0.1 ? 1 : DIM + (1 - DIM) * Math.min(1, pos.tens) });
          if (!theme) return;
          setTheme(p >= CHROME_FOOTER_AT ? "light" : "dark", "footer");
          setTheme(p >= CHROME_HEADER_AT ? "light" : "dark", "header");
        };

        render(0, false);
        const st = ScrollTrigger.create({
          trigger: q(".next-pin")[0],
          start: "top top",
          end: () => `+=${window.innerHeight * DISTANCE}`,
          pin: true,
          onUpdate: (self) => {
            render(self.progress);
            if (armed && !fired && self.progress >= FIRE_AT) {
              fired = navigate(href, { color, flat: true, instant: true });
            }
          },
          onLeaveBack: () => render(0),
        });

        teardown = () => {
          st.kill();
          inputs.forEach((type) => window.removeEventListener(type, arm));
          if (!fired) setTheme("dark");
        };
      }), 1);

      return () => {
        cancel();
        teardown?.();
      };
    },
    { scope: ref, dependencies: [href] },
  );

  const onClick = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(href, { color, flat: true });
  };

  const face = { label, index, title, summary, hint };
  return (
    <section ref={ref} aria-labelledby={`next-collection-title-${slug}`} className="next-section">
      <h2 id={`next-collection-title-${slug}`} className="sr-only">
        {label}: {title}
      </h2>
      <div className="next-pin relative h-svh overflow-hidden bg-plaster">
        <Face {...face} />
        {/* The next collection's colour, rising with the scroll; same layout in light text */}
        <div aria-hidden="true" className="next-fill absolute inset-0" style={{ backgroundColor: color }}>
          <Face {...face} light />
        </div>
        {/* The real link, over both faces: the name (keyboard, screen readers, click) */}
        <Link
          href={href}
          onClick={onClick}
          className="next-link absolute inset-0 z-[1]"
          aria-label={`${label}: ${title} — ${summary}`}
        />
      </div>
    </section>
  );
}
