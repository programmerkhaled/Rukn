"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

// Rolling counter: every digit is a column (blank, then 0–9 repeated) behind a one-line mask.
// On enter the columns roll up (bottom → top) and land on their digit, the last digit rolling
// the furthest, like an odometer. Anything else (%, commas, "min", "د") slides up in its own
// mask as one run, never split, so Arabic stays joined. Screen readers get the plain value.
// The final value is server-rendered: no JS / reduced motion show it as is.
// ---- Tweakable values ----
export const ROLL = {
  duration: 1.7, // first digit; each digit after it adds `perDigit`
  perDigit: 0.12,
  ease: "power4.inOut",
  stagger: 0.07, // between digits, in reading order (numbers are always LTR)
  cycles: 1, // extra full 0–9 turns before landing (the last digit adds one more)
  text: { duration: 0.9, ease: "power3.out" }, // non-digit runs
  start: "top 90%",
};

const DIGITS = "0123456789";
const NUMERIC = /[\d,.%+]+|[^\d,.%+]+/g; // a number with its punctuation stays one LTR group

// "5 min" → [num "5"][text " min"]; inside a num group: "1,356" → [1][,][3][5][6]
const segment = (text) =>
  (String(text).match(NUMERIC) ?? []).map((part) =>
    /\d/.test(part[0]) || /^[,.%+]/.test(part) ? { num: true, parts: part.match(/\d|\D+/g) } : { num: false, text: part },
  );

export function RollingNumber({ value, className = "", delay = 0, start = ROLL.start, ...props }) {
  const ref = useRef(null);
  const text = String(value);
  const segments = segment(text);
  const digitCount = (text.match(/\d/g) ?? []).length;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const root = ref.current;
      const cols = [...root.querySelectorAll(".roll-col")];
      const runs = [...root.querySelectorAll(".roll-run")];
      // y: 0 clears the server-rendered translateY, which GSAP reads back as px.
      if (cols.length) gsap.set(cols, { y: 0, yPercent: 0 }); // the blank cell
      if (runs.length) gsap.set(runs, { y: 0, yPercent: 140 }); // fully under the mask (its clip reaches 0.3em below)

      const tl = gsap.timeline({ delay, scrollTrigger: { trigger: root, start, once: true } });
      cols.forEach((col, i) => {
        const cells = Number(col.dataset.cells);
        const target = Number(col.dataset.target);
        tl.to(
          col,
          { yPercent: (-100 * target) / cells, duration: ROLL.duration + i * ROLL.perDigit, ease: ROLL.ease },
          i * ROLL.stagger,
        );
      });
      runs.forEach((run) => {
        const at = Number(run.dataset.order) * ROLL.stagger;
        tl.to(run, { yPercent: 0, ...ROLL.text }, at + 0.2);
      });
    },
    { scope: ref, dependencies: [text] },
  );

  let digitIndex = 0;
  let order = 0;
  const run = (token) => {
    const o = order++;
    return (
      <span key={o} className="roll-mask roll-mask-text">
        <span className="roll-run" data-order={o} style={{ transform: "translateY(0%)" }}>
          {token}
        </span>
      </span>
    );
  };
  const digit = (token) => {
    const o = order++;
    // Column: blank cell + (cycles + 1) turns of 0–9 (+1 turn for the last digit).
    const last = ++digitIndex === digitCount;
    const turns = ROLL.cycles + 1 + (last ? 1 : 0);
    const cells = 1 + turns * 10;
    const target = 1 + (turns - 1) * 10 + Number(token);
    return (
      <span key={o} className="roll-mask">
        <span className="roll-col" data-cells={cells} data-target={target} style={{ transform: `translateY(${(-100 * target) / cells}%)` }}>
          <span className="roll-cell" />
          {Array.from({ length: turns * 10 }, (_, n) => (
            <span key={n} className="roll-cell">
              {DIGITS[n % 10]}
            </span>
          ))}
        </span>
      </span>
    );
  };

  return (
    <span ref={ref} className={`rolling ${className}`} {...props}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {segments.map((seg, i) =>
          seg.num ? (
            <span key={i} dir="ltr" className="roll-num">
              {seg.parts.map((part) => (/\d/.test(part) ? digit(part) : run(part)))}
            </span>
          ) : (
            run(seg.text)
          ),
        )}
      </span>
    </span>
  );
}
