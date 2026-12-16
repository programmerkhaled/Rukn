"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { TRANSITION_EVENT } from "@/components/transition/TransitionProvider";

// Custom cursor (AGENTS.md §5.9): a small dot that follows the pointer, grows over
// links/buttons, and turns into a filling progress ring during page transitions.
// Fine pointers only: touch devices keep their default behaviour (no element shown).

// ---- Tweakable values ----
const FOLLOW = { duration: 0.35, ease: "power3.out" };
const HOVER_SCALE = { link: 2.6, card: 4 };
const RING = { in: 0.35, fill: 0.85, finish: 0.35, out: 0.4 }; // s; fill = share reached while leaving
const R = 15; // ring radius (svg units)
const CIRC = 2 * Math.PI * R;

const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export function Cursor() {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (!finePointer()) return;
      const root = rootRef.current;
      const dot = root.querySelector(".cursor-dot");
      const ring = root.querySelector(".cursor-ring");
      const arc = root.querySelector(".cursor-arc");
      const reduced = prefersReducedMotion();
      const html = document.documentElement;

      html.classList.add("has-cursor");
      gsap.set(root, { autoAlpha: 0 });
      gsap.set(ring, { autoAlpha: 0, scale: 0.6 });
      gsap.set(arc, { strokeDasharray: CIRC, strokeDashoffset: CIRC });

      const toX = gsap.quickTo(root, "x", reduced ? { duration: 0 } : FOLLOW);
      const toY = gsap.quickTo(root, "y", reduced ? { duration: 0 } : FOLLOW);
      let shown = false;
      let loading = false;

      const onMove = (e) => {
        if (!shown) {
          gsap.set(root, { x: e.clientX, y: e.clientY });
          gsap.to(root, { autoAlpha: 1, duration: 0.3 });
          shown = true;
        }
        toX(e.clientX);
        toY(e.clientY);
      };
      const onLeaveWindow = () => {
        shown = false;
        gsap.to(root, { autoAlpha: 0, duration: 0.3 });
      };

      // Hover: grow over interactive things, more over project cards.
      const onOver = (e) => {
        if (loading) return;
        const target = e.target.closest?.("a, button, [data-cursor]");
        const kind = target?.closest("[data-cursor='card']") ? "card" : target ? "link" : null;
        gsap.to(dot, { scale: kind ? HOVER_SCALE[kind] : 1, opacity: kind ? 0.5 : 1, duration: 0.4, ease: "power3.out", overwrite: "auto" });
      };

      // Page transition: dot shrinks, ring appears and fills.
      const onTransition = (e) => {
        const { phase, duration = 1 } = e.detail ?? {};
        if (phase === "leave") {
          loading = true;
          gsap.to(dot, { scale: 0.6, opacity: 1, duration: RING.in, overwrite: "auto" });
          gsap.to(ring, { autoAlpha: 1, scale: 1, duration: RING.in });
          gsap.fromTo(arc, { strokeDashoffset: CIRC }, { strokeDashoffset: CIRC * (1 - RING.fill), duration, ease: "power1.inOut" });
        } else if (phase === "enter") {
          gsap.to(arc, { strokeDashoffset: 0, duration: RING.finish, ease: "power2.out" });
        } else if (phase === "done") {
          gsap.to(ring, { autoAlpha: 0, scale: 0.6, duration: RING.out, delay: RING.finish });
          gsap.to(dot, { scale: 1, duration: RING.out, delay: RING.finish, onComplete: () => (loading = false) });
        }
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeaveWindow);
      document.addEventListener("pointerover", onOver, { passive: true });
      window.addEventListener(TRANSITION_EVENT, onTransition);
      return () => {
        html.classList.remove("has-cursor");
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeaveWindow);
        document.removeEventListener("pointerover", onOver);
        window.removeEventListener(TRANSITION_EVENT, onTransition);
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} aria-hidden="true" className="cursor">
      <span className="cursor-dot" />
      <svg className="cursor-ring" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r={R} fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
        <circle className="cursor-arc" cx="20" cy="20" r={R} fill="none" stroke="currentColor" strokeWidth="1.5" transform="rotate(-90 20 20)" />
      </svg>
    </div>
  );
}
