"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { TRANSITION_EVENT } from "@/components/transition/TransitionProvider";

// Custom cursor (AGENTS.md §5.9): an arrow pointer that tracks the mouse 1:1. It is dark on light
// surfaces and turns light on dark ones (footer, collection colours, photos), sampled from what is
// under the pointer. Links nudge it up, project cards add the Rukn corner beside it, and page
// transitions show a filling progress ring. Fine pointers only: touch keeps the system behaviour.

// ---- Tweakable values ----
const HOVER_SCALE = { link: 1.18, card: 1.18 };
const DARK_LUMA = 0.45; // background luminance below this → light arrow
const RING = { in: 0.35, fill: 0.85, finish: 0.35, out: 0.4 }; // s; fill = share reached while leaving
const R = 15; // ring radius (svg units)
const CIRC = 2 * Math.PI * R;

const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Relative luminance of "rgb(a)" / "color(srgb …)" strings; null when transparent.
function luma(color) {
  const n = color.match(/[\d.]+/g)?.map(Number);
  if (!n || n.length < 3) return null;
  const alpha = n.length > 3 ? n[3] : 1;
  if (alpha < 0.35) return null;
  const [r, g, b] = color.startsWith("color(") ? n : n.map((v) => v / 255);
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

// "dark" or "light" for the surface at (x, y): an explicit data-cursor-tone wins, then media,
// then the first opaque background colour up the tree.
function surfaceTone(x, y) {
  for (let el = document.elementFromPoint(x, y); el && el !== document.documentElement; el = el.parentElement) {
    const tone = el.dataset?.cursorTone;
    if (tone) return tone;
    if (/^(IMG|VIDEO|CANVAS|PICTURE)$/.test(el.tagName)) return "dark";
    const style = getComputedStyle(el);
    if (style.backgroundImage.includes("url(")) return "dark"; // photo backgrounds (gradients are ignored)
    const l = luma(style.backgroundColor);
    if (l !== null) return l < DARK_LUMA ? "dark" : "light";
  }
  return "light";
}

export function Cursor() {
  const rootRef = useRef(null);

  useGSAP(
    (context, contextSafe) => {
      if (!finePointer()) return;
      // Set up on the first mouse move: nothing to show before it, and it keeps this work
      // (and the has-cursor style change) out of the first load.
      let teardown = null;
      const start = contextSafe((first) => {
        const root = rootRef.current;
        const arrow = root.querySelector(".cursor-arrow");
        const corner = root.querySelector(".cursor-corner");
        const ring = root.querySelector(".cursor-ring");
        const arc = root.querySelector(".cursor-arc");
        const html = document.documentElement;

        html.classList.add("has-cursor");
        gsap.set(root, { autoAlpha: 0 });
        gsap.set(ring, { autoAlpha: 0, scale: 0.6 });
        gsap.set(corner, { autoAlpha: 0, scale: 0.6 });
        gsap.set(arc, { strokeDasharray: CIRC, strokeDashoffset: CIRC });

        const setX = gsap.quickSetter(root, "x", "px");
        const setY = gsap.quickSetter(root, "y", "px");
        let shown = false;
        let loading = false;
        let x = -100;
        let y = -100;
        let frame = 0;

        // Tone is sampled at most once a frame, after moves and scrolls (content slides under it).
        const sample = () => {
          frame = 0;
          root.dataset.tone = surfaceTone(x, y);
        };
        const queueSample = () => {
          if (shown && !frame) frame = requestAnimationFrame(sample);
        };

        const onMove = (e) => {
          x = e.clientX;
          y = e.clientY;
          setX(x);
          setY(y);
          if (!shown) {
            shown = true;
            gsap.to(root, { autoAlpha: 1, duration: 0.25 });
          }
          queueSample();
        };
        const onLeaveWindow = () => {
          shown = false;
          gsap.to(root, { autoAlpha: 0, duration: 0.25 });
        };

        // Hover: lift over interactive things; project cards also draw the corner.
        const onOver = (e) => {
          if (loading) return;
          const target = e.target.closest?.("a, button, [data-cursor]");
          const kind = target?.closest("[data-cursor='card']") ? "card" : target ? "link" : null;
          gsap.to(arrow, { scale: kind ? HOVER_SCALE[kind] : 1, duration: 0.35, ease: "power3.out", overwrite: "auto" });
          gsap.to(corner, { autoAlpha: kind === "card" ? 1 : 0, scale: kind === "card" ? 1 : 0.6, duration: 0.35, ease: "power3.out", overwrite: "auto" });
        };

        // Page transition: the ring appears beside the arrow and fills.
        const onTransition = (e) => {
          const { phase, duration = 1 } = e.detail ?? {};
          if (phase === "leave") {
            loading = true;
            gsap.to(corner, { autoAlpha: 0, duration: 0.2, overwrite: "auto" });
            gsap.to(ring, { autoAlpha: 1, scale: 1, duration: RING.in });
            gsap.fromTo(arc, { strokeDashoffset: CIRC }, { strokeDashoffset: CIRC * (1 - RING.fill), duration, ease: "power1.inOut" });
          } else if (phase === "enter") {
            gsap.to(arc, { strokeDashoffset: 0, duration: RING.finish, ease: "power2.out" });
          } else if (phase === "done") {
            gsap.to(ring, { autoAlpha: 0, scale: 0.6, duration: RING.out, delay: RING.finish, onComplete: () => (loading = false) });
            queueSample();
          }
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("scroll", queueSample, { passive: true, capture: true });
        document.addEventListener("pointerleave", onLeaveWindow);
        document.addEventListener("pointerover", onOver, { passive: true });
        window.addEventListener(TRANSITION_EVENT, onTransition);
        teardown = () => {
          cancelAnimationFrame(frame);
          html.classList.remove("has-cursor");
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("scroll", queueSample, { capture: true });
          document.removeEventListener("pointerleave", onLeaveWindow);
          document.removeEventListener("pointerover", onOver);
          window.removeEventListener(TRANSITION_EVENT, onTransition);
        };
        onMove(first);
      });
      window.addEventListener("pointermove", start, { once: true, passive: true });
      return () => {
        window.removeEventListener("pointermove", start);
        teardown?.();
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} aria-hidden="true" className="cursor" data-tone="light">
      <svg className="cursor-arrow" viewBox="0 0 24 24">
        <path d="M5 3.2v15.9l4.15-3.95 2.75 6.1 3.05-1.37-2.73-6.05h5.83z" />
      </svg>
      <svg className="cursor-corner" viewBox="0 0 16 16">
        <path d="M1 15V1h14" fill="none" strokeWidth="1.6" />
        <rect x="4.5" y="4.5" width="3" height="3" />
      </svg>
      <svg className="cursor-ring" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r={R} fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
        <circle className="cursor-arc" cx="20" cy="20" r={R} fill="none" stroke="currentColor" strokeWidth="1.5" transform="rotate(-90 20 20)" />
      </svg>
    </div>
  );
}
