"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { PRELOADER_EVENT, SKIP_CLASS } from "@/lib/preloader";
import { Marquee } from "@/components/motion/Marquee";
import { CornerFrame } from "@/components/motion/CornerFrame";
import { RuknMark } from "@/components/brand/RuknMark";

// ---- Tweakable values (AGENTS.md §5.4) ----
const SQUARE = { duration: 1.5, ease: "power4.out" }; // inset(50%) → inset(0), image 1.5 → 1
const MARQUEE = { delay: 0.3, duration: 1, ease: "power2.out" }; // hero line reveal (§5.1, duration 1)
const REST = { delay: 1.5, duration: 0.65, ease: "power2.inOut", gap: 0.12 }; // description, then nav/footer
const BUTTON = { duration: 0.7, ease: "power3.out" }; // "Our projects" + menu
const ICON = { duration: 0.75, delay: 0.1 };
const AFTER_PRELOADER_EXIT = 1; // s: the preloader wipe starts 1s after its exit begins

const SIZES = "(max-width: 650px) 45vw, (max-width: 1024px) 31vw, 20vw";

const preloaderActive = () =>
  !!document.querySelector(".preloader") && !document.documentElement.classList.contains(SKIP_CLASS);

export function HomeHero({ tagline, intro, price, imageAlt }) {
  const rootRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useGSAP(
    () => {
      const root = rootRef.current;
      const q = gsap.utils.selector(root);
      const square = q(".hero-clip");
      const img = q(".hero-img");
      const corners = q(".hero-corners .corner");
      const line = q(".hero-line");
      const introEl = q(".hero-intro");

      // Chrome lives in the layout: select it from the document.
      const chrome = [...document.querySelectorAll("[data-chrome-item]")]; // not gsap.utils.toArray: it is scoped to the hero here
      const buttons = chrome.filter((el) => el.matches("button"));
      const others = chrome.filter((el) => !el.matches("button"));
      const icons = buttons.flatMap((b) => [...b.querySelectorAll(".sel-icon, .menu-bars")]);

      // GSAP owns the chrome from here; the CSS pre-hide (first paint) stops applying.
      // Matters because Next keeps this page hidden in the DOM after navigating away.
      root.dataset.heroReady = "";

      const open = { clipPath: "inset(0% 0% 0% 0%)" };
      const lineIn = { yPercent: 0, y: 0, skewY: 0, clipPath: "inset(-40% 0% -28% 0%)" };

      if (prefersReducedMotion()) {
        gsap.set(square, open);
        gsap.set(img, { scale: 1 });
        gsap.set(line, lineIn);
        gsap.fromTo([...corners, introEl, line, ...chrome], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
        return;
      }

      const underPreloader = preloaderActive();
      const tl = gsap.timeline({ paused: underPreloader });

      // Image square + corners. Under the preloader it is already open (the preloader morphs onto it).
      if (underPreloader) {
        gsap.set(square, open);
        gsap.set(img, { scale: 1 });
        gsap.set(corners, { autoAlpha: 1 });
      } else {
        const box = q(".hero-square")[0].getBoundingClientRect();
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        tl.fromTo(square, { clipPath: "inset(50% 50% 50% 50%)" }, { ...open, ...SQUARE }, 0);
        tl.fromTo(img, { scale: 1.5 }, { scale: 1, ...SQUARE }, 0);
        // Corners open out of the centre together with the square.
        corners.forEach((corner) => {
          const r = corner.getBoundingClientRect();
          tl.fromTo(
            corner,
            { x: cx - (r.left + r.width / 2), y: cy - (r.top + r.height / 2), autoAlpha: 0 },
            { x: 0, y: 0, autoAlpha: 1, ...SQUARE },
            0,
          );
        });
      }

      // Marquee rises as one line, then starts moving.
      tl.fromTo(
        line,
        { yPercent: 140, skewY: -1, clipPath: "inset(0% 0% 100% 0%)" },
        { ...lineIn, duration: MARQUEE.duration, ease: MARQUEE.ease, onComplete: () => setPlaying(true) },
        MARQUEE.delay,
      );

      // Description first, then nav / footer (0.12 later).
      const fade = { autoAlpha: 1, yPercent: 0, duration: REST.duration, ease: REST.ease };
      tl.fromTo(introEl, { autoAlpha: 0, yPercent: 30 }, fade, REST.delay);
      tl.fromTo(others, { autoAlpha: 0, yPercent: 30 }, fade, REST.delay + REST.gap);

      // Buttons: rise + scale, icons pop in.
      tl.fromTo(
        buttons,
        { autoAlpha: 0, yPercent: 16, scale: 0.92 },
        { autoAlpha: 1, yPercent: 0, scale: 1, ...BUTTON },
        REST.delay + REST.gap,
      );
      tl.fromTo(icons, { scale: 0 }, { scale: 1, duration: ICON.duration, ease: BUTTON.ease }, REST.delay + REST.gap + ICON.delay);

      if (!underPreloader) return;

      // First visit: start with the preloader wipe.
      let call;
      const onPreloader = (event) => {
        if (event.detail?.phase !== "exit") return;
        call = gsap.delayedCall(AFTER_PRELOADER_EXIT, () => tl.play());
      };
      window.addEventListener(PRELOADER_EVENT, onPreloader);
      return () => {
        window.removeEventListener(PRELOADER_EVENT, onPreloader);
        call?.kill();
      };
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} data-hero className="relative grid h-svh grid-cols-1 place-items-center overflow-hidden">
      <h1 className="sr-only">{tagline}</h1>

      {/* Marquee behind the square */}
      <Marquee playing={playing} className="[grid-area:1/1]" lineClassName="hero-line">
        <span aria-hidden="true" className="flex items-center font-display text-h1 whitespace-nowrap">
          <span className="px-[0.25em]">{tagline}</span>
          <RuknMark className="size-[0.32em] shrink-0" />
        </span>
      </Marquee>

      {/* The square (the preloader morphs onto [data-hero-media]) */}
      <div data-hero-media className="hero-square relative size-hero text-charcoal [grid-area:1/1]">
        <div className="hero-clip absolute inset-0 overflow-hidden bg-stone">
          <div className="hero-img absolute inset-0">
            <Image src="/images/home/hero-01.webp" alt={imageAlt} fill preload fetchPriority="high" sizes={SIZES} className="object-cover" />
          </div>
        </div>
        <CornerFrame className="hero-corners" />
      </div>

      {/* Two lines + price, bottom centre (above the footer bar on mobile) */}
      <div className="hero-intro absolute inset-x-0 bottom-gutter flex flex-col items-center gap-[0.9em] px-page text-center text-nav mobile:bottom-[calc(2*var(--spacing-gutter)+var(--spacing-nav-btn))]">
        <p>
          {intro.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <p className="tag-box">{price}</p>
      </div>
    </section>
  );
}
