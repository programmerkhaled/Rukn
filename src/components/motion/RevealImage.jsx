"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

// Image that opens from the bottom edge as it enters, like the hero square (§5.3 / §5.7).
// ---- Tweakable values ----
const REVEAL = { duration: 1.4, ease: "power4.out", zoom: 1.25, start: "top 85%" };

export function RevealImage({ src, alt, sizes, className = "", style, delay = 0 }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const el = ref.current;
      const inner = el.querySelector(".reveal-img");
      const scrollTrigger = { trigger: el, start: REVEAL.start, once: true };
      if (prefersReducedMotion()) {
        gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, scrollTrigger });
        return;
      }
      const tl = gsap.timeline({ delay, scrollTrigger });
      tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: REVEAL.duration, ease: REVEAL.ease }, 0);
      tl.fromTo(inner, { scale: REVEAL.zoom }, { scale: 1, duration: REVEAL.duration, ease: REVEAL.ease }, 0);
    },
    { scope: ref },
  );

  return (
    <div ref={ref} style={style} className={`relative overflow-hidden bg-stone ${className}`}>
      <div className="reveal-img absolute inset-0">
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
    </div>
  );
}
