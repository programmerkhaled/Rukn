"use client";

import { createContext, use, useCallback, useRef } from "react";
import { useRouter } from "@/i18n/navigation";
import { gsap, EASES, prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

// Page transitions (AGENTS.md §5.6).
// Leave: a colour layer covers the screen (grows out of a rect, or wipes up from the bottom),
// then router.push. Enter (<PageEnter> in template.jsx): the layer leaves, either at once
// (the new page starts on the same colour) or with a wipe to the top.

// ---- Tweakable values ----
const GROW = { duration: 1, ease: EASES.standard }; // from a card rect to full screen
const COVER = { duration: 0.8, ease: EASES.standard }; // plain wipe up from the bottom
const REVEAL = { duration: 1.1, ease: EASES.wipe }; // layer wipes off to the top on enter
const REDUCED = { duration: 0.3, ease: "none" };
const SAFETY = 6; // s: reveal anyway if the new page never reports in

export const TRANSITION_EVENT = "rukn:transition"; // detail.phase: "leave" | "covered" | "enter" | "done"

const TransitionContext = createContext(null);

const emit = (phase, extra = {}) =>
  window.dispatchEvent(new CustomEvent(TRANSITION_EVENT, { detail: { phase, ...extra } }));

const insetFromRect = (r) =>
  `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px)`;

export function TransitionProvider({ children }) {
  const router = useRouter();
  const layerRef = useRef(null);
  const state = useRef({ phase: "idle", from: null, flat: false });

  // Called on every arrival (template remount or pathname change), including back/forward.
  const enter = useCallback((pathname, force = false) => {
    const layer = layerRef.current;
    const s = state.current;
    if (s.phase !== "covered" || (!force && pathname === s.from)) return;
    clearTimeout(s.safety);

    s.phase = "entering";
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    getLenis()?.start();
    emit("enter");

    const done = () => {
      gsap.set(layer, { visibility: "hidden", clipPath: "none", opacity: 1 });
      s.phase = "idle";
      emit("done");
    };

    if (s.flat) {
      // The new page starts on the very same colour: no visible cut, just drop the layer.
      requestAnimationFrame(done);
    } else if (prefersReducedMotion()) {
      gsap.to(layer, { opacity: 0, ...REDUCED, onComplete: done });
    } else {
      gsap.fromTo(
        layer,
        { clipPath: "inset(0% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 100% 0%)", ...REVEAL, onComplete: done },
      );
    }
  }, []);

  // navigate("/collections/seafront", { color, fromRect, flat, instant })
  //  color: CSS colour of the layer · fromRect: DOMRect it grows from · flat: the page starts on that colour
  //  instant: the screen already shows that colour (scroll-driven fill), so cover at once
  const navigate = useCallback(
    (href, { color = "var(--color-clay)", fromRect = null, flat = false, instant = false } = {}) => {
      const layer = layerRef.current;
      const s = state.current;
      if (s.phase !== "idle") return false;

      s.phase = "leaving";
      s.from = window.location.pathname;
      s.flat = flat;
      getLenis()?.stop();
      emit("leave", { duration: fromRect ? GROW.duration : COVER.duration });

      const covered = () => {
        s.phase = "covered";
        emit("covered");
        s.safety = setTimeout(() => enter(null, true), SAFETY * 1000);
        // Back to the top while the layer hides the page, so the new page mounts at 0:
        // its once-only reveals must not fire (or kill themselves mid-setup) at the old offset.
        getLenis()?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
        router.push(href, { scroll: true });
      };

      gsap.killTweensOf(layer);
      gsap.set(layer, { visibility: "visible", backgroundColor: color, opacity: 1 });

      if (instant) {
        gsap.set(layer, { clipPath: "inset(0% 0% 0% 0%)" });
        covered();
      } else if (prefersReducedMotion()) {
        gsap.fromTo(layer, { opacity: 0, clipPath: "inset(0% 0% 0% 0%)" }, { opacity: 1, ...REDUCED, onComplete: covered });
      } else if (fromRect) {
        gsap.fromTo(layer, { clipPath: insetFromRect(fromRect) }, { clipPath: "inset(0px 0px 0px 0px)", ...GROW, onComplete: covered });
      } else {
        gsap.fromTo(layer, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...COVER, onComplete: covered });
      }
      return true;
    },
    [router, enter],
  );

  const value = { navigate, enter, isBusy: () => state.current.phase !== "idle" };

  return (
    <TransitionContext value={value}>
      {children}
      {/* Above the page, the chrome and the selection menu; below the cursor */}
      <div ref={layerRef} aria-hidden="true" className="invisible fixed inset-0 z-[90]" />
    </TransitionContext>
  );
}

export function useTransitionRouter() {
  const ctx = use(TransitionContext);
  if (!ctx) throw new Error("useTransitionRouter must be used inside <TransitionProvider>");
  return ctx;
}

