"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@/lib/gsap";
import { Marquee } from "@/components/motion/Marquee";
import { revealLines } from "@/components/motion/LineReveal";
import { RuknMark } from "@/components/brand/RuknMark";

// Collection name marquee (§5.7-4): rises as one line (§5.1), then starts moving.
export function OutroMarquee({ title, color }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);

  useGSAP(
    () => {
      revealLines(ref.current.querySelector(".marquee-line"), {
        trigger: ref.current,
        onComplete: () => setPlaying(true),
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} aria-hidden="true" style={{ color }}>
      <Marquee playing={playing}>
        <span className="flex items-center font-display text-h1 whitespace-nowrap">
          <span className="px-[0.25em]">{title}</span>
          <RuknMark className="size-[0.32em] shrink-0" />
        </span>
      </Marquee>
    </div>
  );
}
