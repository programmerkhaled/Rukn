"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenNear } from "@/lib/whenNear";

// Scrubbed parallax image (AGENTS.md §5.7-5/6/7). The photo is taller than its frame
// (overscan on top and bottom) and drifts from -amount to +amount yPercent while the
// frame crosses the screen ("top bottom" → "bottom top"), optionally settling from a zoom.
// ---- Defaults ----
const SCRUB = 0.3;

export function ParallaxImage({
  src,
  alt,
  sizes,
  className = "",
  style,
  amount = 10, // yPercent, each way
  zoom = 1, // start scale (1.2 for the full-width parallax)
  overscan = 15, // % of the frame added above and below; must cover amount (+ zoom)
}) {
  const ref = useRef(null);

  useGSAP(
    (context, contextSafe) => {
      if (prefersReducedMotion()) return;
      const inner = ref.current.querySelector(".parallax-img");
      // Set up near the screen (lib/whenNear.js); it starts moving only once it enters anyway.
      return whenNear(ref.current, contextSafe(() => gsap.fromTo(
        inner,
        { yPercent: -amount, scale: zoom },
        {
          yPercent: amount,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: SCRUB },
        },
      )));
    },
    { scope: ref },
  );

  return (
    <div ref={ref} style={style} className={`relative overflow-hidden bg-stone ${className}`}>
      <div className="parallax-img absolute inset-x-0" style={{ top: `-${overscan}%`, bottom: `-${overscan}%` }}>
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
    </div>
  );
}
