"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { gsap, EASES, prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { dirSign } from "@/lib/rtl";
import { collections } from "@/lib/collections";
import { useChrome } from "@/components/chrome/ChromeProvider";
import { useTransitionRouter } from "@/components/transition/TransitionProvider";
import { collectionColor } from "@/lib/media";
import { SelectionCard } from "./SelectionCard";

// ---- Tweakable values (AGENTS.md §5.5) ----
const DURATION = 1; // whole card / column motion, rukn-standard
const COLUMN_STAGGER = 0.14 * DURATION;
const INNER = { lead: 0.05, stagger: 0.035, mark: 0.7 * DURATION, text: 0.75 * DURATION };
const CLOSE_SPEED = 1.35; // closing replays the opening backwards, a bit faster
const GESTURE = { wheel: 8, swipe: 40, lock: 1.1 }; // px, px, s between toggles
const LEAVE = { duration: 0.8, ease: EASES.standard, stagger: 0.05, drop: 0.5 }; // card click (§5.6): others drop, page card sinks (× viewport height)

const FOCUSABLE = "a[href], button:not([disabled])";
const isNewTabClick = (e) => e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

const getMain = () => document.getElementById("main");
// Visible check: Next keeps visited pages hidden in the DOM (Activity) for back navigation.
const onHome = () => !!document.querySelector("[data-hero]")?.checkVisibility();
const preloaderRunning = () => !!document.querySelector(".preloader");

// Where the page card goes, in the page's own (untransformed) coordinates.
function cardState(main, card) {
  const target = card.getBoundingClientRect();
  const vw = window.innerWidth;
  const scrollY = window.scrollY;
  const mainTop = main.offsetTop; // document position, unaffected by transforms
  const mainH = main.offsetHeight;
  const scale = target.width / vw;
  const top = scrollY - mainTop; // top of the viewport inside <main>
  const viewH = window.innerHeight;
  const cropH = Math.min(viewH, (vw * 9) / 16); // 16:9 slice of the current screen
  // Slice centred on the screen, so tall (portrait) screens still show the hero middle.
  const cropTop = top + (viewH - cropH) / 2;

  return {
    from: `inset(${top}px 0px ${Math.max(0, mainH - top - viewH)}px 0px)`,
    to: `inset(${cropTop}px 0px ${Math.max(0, mainH - cropTop - cropH)}px 0px)`,
    x: target.left,
    // local point (0, cropTop) → card top-left
    y: target.top - (mainTop - scrollY) - scale * cropTop,
    scale,
  };
}

export function SelectionMenu() {
  const t = useTranslations("Selection");
  const locale = useLocale();
  const { selectionOpen, setSelectionOpen, menuOpen } = useChrome();
  const { navigate, isBusy } = useTransitionRouter();
  const pathname = usePathname();

  const layerRef = useRef(null);
  const bgRef = useRef(null);
  const cardRef = useRef(null);
  const tlRef = useRef(null);
  const lockUntil = useRef(0);
  const instantClose = useRef(false);

  const close = () => setSelectionOpen(false);

  // ---- Motion: built fresh on each open (rects change with scroll / size) ----
  const build = useCallback(() => {
    const layer = layerRef.current;
    const main = getMain();
    const q = gsap.utils.selector(layer);
    const s = cardState(main, cardRef.current);
    const sign = dirSign(locale);

    tlRef.current?.kill();
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: EASES.standard },
      onReverseComplete: () => {
        gsap.set([layer, bgRef.current], { visibility: "hidden" });
        gsap.set(main, { clearProps: "transform,transformOrigin,clipPath,willChange" });
      },
    });

    // Visible right away (not on the first tick) so focus can move inside.
    gsap.set([layer, bgRef.current], { visibility: "visible" });

    if (prefersReducedMotion()) {
      tl.set(main, { transformOrigin: "0 0", x: s.x, y: s.y, scale: s.scale, clipPath: s.to }, 0);
      tl.fromTo([bgRef.current, ...q(".sel-col"), cardRef.current], { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" }, 0);
      tlRef.current = tl;
      return tl;
    }

    // The page shrinks into a 16:9 card at the bottom centre (marquee keeps running inside).
    tl.fromTo(
      main,
      { transformOrigin: "0 0", x: 0, y: 0, scale: 1, clipPath: s.from, willChange: "transform" },
      { x: s.x, y: s.y, scale: s.scale, clipPath: s.to, duration: DURATION },
      0,
    );

    // Four columns rise from below, one after another (reading order).
    const cols = q(".sel-col");
    tl.fromTo(cols, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: DURATION, stagger: COLUMN_STAGGER }, 0);

    cols.forEach((col, i) => {
      const at = i * COLUMN_STAGGER + INNER.lead;
      const mark = col.querySelector(".sel-mark");
      const title = col.querySelector(".sel-title");
      const desc = col.querySelector(".sel-desc");
      tl.fromTo(mark, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: INNER.mark }, at);
      tl.fromTo(title, { x: 20 * sign, opacity: 0 }, { x: 0, opacity: 1, duration: INNER.text }, at + INNER.stagger);
      tl.fromTo(desc, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: INNER.text }, at + 2 * INNER.stagger);
    });

    tlRef.current = tl;
    return tl;
  }, [locale]);

  const openedOnce = useRef(false);

  useEffect(() => {
    if (selectionOpen) {
      openedOnce.current = true;
      build().timeScale(1).play(0);
      return;
    }
    if (instantClose.current) {
      instantClose.current = false;
      return;
    }
    if (openedOnce.current) tlRef.current?.timeScale(CLOSE_SPEED).reverse();
  }, [selectionOpen, build]);

  // After a navigation (transition or back/forward) the menu is gone at once, under the cover.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    if (!selectionOpen) return;
    tlRef.current?.kill();
    const layer = layerRef.current;
    gsap.killTweensOf([getMain(), ...layer.querySelectorAll(".sel-col")]);
    gsap.set([layer, bgRef.current], { visibility: "hidden" });
    gsap.set(getMain(), { clearProps: "transform,transformOrigin,clipPath,willChange" });
    instantClose.current = true;
    setSelectionOpen(false);
  }, [pathname, selectionOpen, setSelectionOpen]);

  // Card click: the colour layer grows out of the card, the rest leaves, then the route changes.
  const select = (event, index, collection) => {
    if (isNewTabClick(event)) return;
    event.preventDefault();
    const cols = [...layerRef.current.querySelectorAll(".sel-col")];
    const fromRect = cols[index].querySelector(".sel-top").getBoundingClientRect();
    const started = navigate(`/collections/${collection.slug}`, { color: collectionColor(collection), fromRect, flat: true });
    if (!started || prefersReducedMotion()) return;
    const others = cols.filter((_, i) => i !== index);
    gsap.to(others, { yPercent: 110, opacity: 0, duration: LEAVE.duration, ease: LEAVE.ease, stagger: LEAVE.stagger });
    gsap.to(getMain(), { y: `+=${window.innerHeight * LEAVE.drop}`, duration: LEAVE.duration, ease: LEAVE.ease });
  };

  useEffect(() => () => tlRef.current?.kill(), []);

  // Keep the card in place when the window changes size while open.
  useEffect(() => {
    if (!selectionOpen) return;
    const onResize = () => build().progress(1);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [selectionOpen, build]);

  // ---- Behaviour while open: scroll lock, inert page, focus trap, Esc ----
  useEffect(() => {
    if (!selectionOpen) return;
    const layer = layerRef.current;
    const main = getMain();
    const button = document.querySelector(".sel-btn");
    const lenis = getLenis();

    lenis?.stop();
    main.inert = true;
    layer.focus({ preventScroll: true }); // the dialog itself: no focus ring on a card for mouse users

    const onKeyDown = (event) => {
      if (menuOpen) return; // the menu panel handles keys while it is on top
      if (event.key === "Escape") {
        event.preventDefault();
        setSelectionOpen(false);
        button?.focus({ preventScroll: true });
        return;
      }
      if (event.key !== "Tab") return;
      event.preventDefault();
      const items = [...layer.querySelectorAll(FOCUSABLE), button].filter(Boolean);
      const current = items.indexOf(document.activeElement);
      const step = event.shiftKey ? -1 : 1;
      items[current === -1 ? 0 : (current + step + items.length) % items.length].focus();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      main.inert = false;
      lenis?.start();
    };
  }, [selectionOpen, setSelectionOpen, menuOpen]);

  // ---- Gestures: on Home, scroll / swipe down opens; anywhere, scroll / swipe up closes ----
  useEffect(() => {
    let touchY = null;

    const toggle = (open) => {
      const now = performance.now() / 1000;
      if (now < lockUntil.current || menuOpen || preloaderRunning() || isBusy()) return;
      if (open === selectionOpen) return;
      if (open && !onHome()) return;
      lockUntil.current = now + GESTURE.lock;
      setSelectionOpen(open);
    };

    const onWheel = (e) => {
      if (e.deltaY > GESTURE.wheel) toggle(true);
      else if (e.deltaY < -GESTURE.wheel) toggle(false);
    };
    const onTouchStart = (e) => {
      touchY = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e) => {
      if (touchY === null) return;
      const dy = touchY - (e.touches[0]?.clientY ?? touchY);
      if (dy > GESTURE.swipe) toggle(true); // finger moves up = scroll down
      else if (dy < -GESTURE.swipe) toggle(false);
      else return;
      touchY = null;
    };
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (["ArrowDown", "PageDown"].includes(e.key) && onHome()) toggle(true);
      else if (["ArrowUp", "PageUp"].includes(e.key) && selectionOpen) toggle(false);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [selectionOpen, setSelectionOpen, menuOpen, isBusy]);

  return (
    <>
      {/* Behind the shrinking page */}
      <div ref={bgRef} aria-hidden="true" className="invisible fixed inset-0 z-[1] bg-sand-veil" />

      <div
        ref={layerRef}
        id="selection-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t("title")}
        tabIndex={-1}
        inert={!selectionOpen}
        className="sel-layer invisible fixed inset-0 z-30 flex flex-col gap-sel-gap px-page outline-none"
      >
        {/* Tall cards: height fills the space, width follows the 3:5 ratio (capped to a quarter) */}
        <ul className="flex min-h-0 flex-1 justify-center gap-sel-gap">
          {collections.map((collection, index) => (
            <SelectionCard key={collection.slug} collection={collection} index={index} locale={locale} onSelect={select} />
          ))}
        </ul>

        {/* Sits exactly over the shrunken page: click to go back */}
        <button
          ref={cardRef}
          type="button"
          onClick={close}
          aria-label={t("backToPage")}
          className="focus-corners aspect-video w-sel-card shrink-0 cursor-pointer self-center"
        />
      </div>
    </>
  );
}
