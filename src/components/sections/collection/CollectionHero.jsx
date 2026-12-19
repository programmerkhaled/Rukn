"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { PRELOADER_EVENT, SKIP_CLASS } from "@/lib/preloader";
import { STAGE_RATIO } from "@/lib/media";
import { ChromeTheme, useChrome } from "@/components/chrome/ChromeProvider";
import { Marquee } from "@/components/motion/Marquee";
import { CornerFrame } from "@/components/motion/CornerFrame";
import { RuknMark } from "@/components/brand/RuknMark";

// Collection hero + scroll stage (AGENTS.md §5.7-1/2).
// 1. Hero on the collection colour: marquee with the name, a 20vw square whose photos
//    change on their own (bottom → top reveal), description + "starting from", "(scroll)".
// 2. Scroll stage: the square is a window onto a full-bleed 110svh cover. Scrolling (scrub)
//    opens the window until the cover fills the screen, holds briefly, then the next
//    section rises over it.

// ---- Tweakable values ----
const SQUARE = { duration: 1.5, ease: "power4.out" }; // entry, same as §5.4
const MARQUEE = { delay: 0.3, duration: 1, ease: "power2.out" };
const INTRO = { delay: 1.1, duration: 0.65, ease: "power2.inOut" };
const ROTATE = { interval: 2.5, duration: 1.1, ease: "power4.out", zoom: 1.3 }; // photo change
const FADE_OUT = 0.3; // share of the growth over which marquee / text fade out
const AFTER_PRELOADER_EXIT = 1;

// Full width once the stage opens. Written as a media query: the dev-only "sizes" check measures
// the scaled-down square at rest and would flag a plain "100vw" (same result for the browser).
const SIZES = "(min-width: 0px) 100vw";

const preloaderActive = () =>
  !!document.querySelector(".preloader") && !document.documentElement.classList.contains(SKIP_CLASS);

export function CollectionHero({ title, summary, price, images, imageAlt, bg, scrollLabel }) {
  const rootRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const { setTheme } = useChrome();

  useGSAP(
    () => {
      const root = rootRef.current;
      const q = gsap.utils.selector(root);
      const hero = q(".collection-hero")[0];
      const spacer = q(".stage-spacer")[0];
      const stage = q(".stage-clip")[0];
      const entryClip = q(".hero-clip")[0];
      const entryImg = q(".hero-img")[0];
      const slides = q(".stage-slide");
      const media = q(".stage-media");
      const square = q(".hero-square")[0];
      const corners = q(".hero-corners .corner");
      const line = q(".hero-line");
      const fading = q(".hero-intro, .stage-hint, .hero-marquee");
      const lineIn = { yPercent: 0, y: 0, skewY: 0, clipPath: "inset(-40% 0% -28% 0%)" };

      // GSAP owns the chrome theme from here (the CSS pre-paint rule stops applying).
      root.dataset.heroReady = "";

      // ---- Geometry (re-read on every ScrollTrigger refresh) ----
      const geo = () => {
        const W = stage.offsetWidth;
        const H = stage.offsetHeight;
        const S = square.offsetWidth;
        const coverH = Math.max(H, W / STAGE_RATIO); // height of a photo covering the stage
        return {
          W,
          H,
          S,
          window: `inset(${(H - S) / 2}px ${(W - S) / 2}px ${(H - S) / 2}px ${(W - S) / 2}px)`,
          point: `inset(${H / 2}px ${W / 2}px ${H / 2}px ${W / 2}px)`,
          // Photo scale that makes the square show the photo as a square crop (cover)
          rest: S / coverH,
        };
      };

      let covered = false; // the next section is over the hero: nothing to see

      // Each bar turns dark once the next (plaster) section reaches its middle.
      const barMiddle = (selector) => (document.querySelector(selector)?.offsetHeight || 0) / 2;
      ScrollTrigger.create({
        trigger: root,
        start: () => `bottom bottom-=${barMiddle("footer")}`,
        onEnter: () => setTheme("dark", "footer"),
        onLeaveBack: () => setTheme("light", "footer"),
        invalidateOnRefresh: true,
      });
      ScrollTrigger.create({
        trigger: root,
        start: () => `bottom top+=${barMiddle("header")}`,
        onEnter: () => {
          covered = true;
          setTheme("dark", "header");
        },
        onLeaveBack: () => {
          covered = false;
          setTheme("light", "header");
        },
        invalidateOnRefresh: true,
      });

      const reduced = prefersReducedMotion();
      const g = geo();
      gsap.set(stage, { clipPath: g.window });
      gsap.set(media, { scale: g.rest });

      if (reduced) {
        gsap.set(entryClip, { clipPath: "none" });
        gsap.set(entryImg, { scale: 1 });
        gsap.set(line, lineIn);
        gsap.fromTo([...corners, ...fading, line], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
        return;
      }

      // ---- 1. Entry ----
      const underPreloader = preloaderActive();
      const entry = gsap.timeline({ paused: underPreloader, onComplete: () => rotate.restart(true) });

      if (underPreloader) {
        gsap.set(entryClip, { clipPath: "none" });
        gsap.set(entryImg, { scale: 1 });
        gsap.set(corners, { autoAlpha: 1 });
      } else {
        const cx = square.getBoundingClientRect();
        entry.fromTo(entryClip, { clipPath: g.point }, { clipPath: g.window, ...SQUARE, onComplete: () => gsap.set(entryClip, { clipPath: "none" }) }, 0);
        entry.fromTo(entryImg, { scale: 1.5 }, { scale: 1, ...SQUARE }, 0);
        corners.forEach((corner) => {
          const r = corner.getBoundingClientRect();
          entry.fromTo(
            corner,
            { x: cx.left + cx.width / 2 - (r.left + r.width / 2), y: cx.top + cx.height / 2 - (r.top + r.height / 2), autoAlpha: 0 },
            { x: 0, y: 0, autoAlpha: 1, ...SQUARE },
            0,
          );
        });
      }
      entry.fromTo(
        line,
        { yPercent: 140, skewY: -1, clipPath: "inset(0% 0% 100% 0%)" },
        { ...lineIn, duration: MARQUEE.duration, ease: MARQUEE.ease, onComplete: () => setPlaying(true) },
        MARQUEE.delay,
      );
      entry.fromTo(
        q(".hero-intro, .stage-hint"),
        { autoAlpha: 0, yPercent: 30 },
        { autoAlpha: 1, yPercent: 0, duration: INTRO.duration, ease: INTRO.ease },
        INTRO.delay,
      );

      // ---- Photos change on their own: the next one rises from the bottom ----
      let current = 0;
      let z = slides.length;
      const rotate = gsap.delayedCall(ROTATE.interval, () => {
        if (slides.length < 2) return;
        if (covered) return rotate.restart(true);
        current = (current + 1) % slides.length;
        const slide = slides[current];
        gsap.set(slide, { zIndex: ++z });
        gsap.fromTo(slide, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: ROTATE.duration, ease: ROTATE.ease });
        gsap.fromTo(slide.querySelector(".stage-zoom"), { scale: ROTATE.zoom }, { scale: 1, duration: ROTATE.duration, ease: ROTATE.ease });
        rotate.restart(true);
      }).pause();

      // ---- 2. Scroll stage ----
      const growLength = () => parseFloat(getComputedStyle(root).getPropertyValue("--stage-scroll")) * window.innerHeight;

      // Pinned until the next section's top reaches the top of the screen (it slides over).
      ScrollTrigger.create({
        trigger: hero,
        start: "top top",
        end: () => `+=${spacer.offsetHeight + window.innerHeight}`,
        pin: true,
        pinSpacing: false,
        invalidateOnRefresh: true,
      });

      const grow = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          // The wrapper, not the pinned hero: a trigger that is itself pinned gets its start pushed past the pin.
          trigger: root,
          start: "top top",
          end: () => `+=${growLength()}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      grow.fromTo(stage, { clipPath: () => geo().window }, { clipPath: "inset(0px 0px 0px 0px)", duration: 1 }, 0);
      grow.fromTo(media, { scale: () => geo().rest }, { scale: 1, duration: 1 }, 0);
      grow.to(fading, { autoAlpha: 0, duration: FADE_OUT }, 0);
      // Corners ride out with the window edges, then fade.
      corners.forEach((corner) => {
        const sx = corner.dataset.corner.endsWith("start") ? -1 : 1;
        const sy = corner.dataset.corner.startsWith("top") ? -1 : 1;
        const flip = getComputedStyle(root).direction === "rtl" ? -1 : 1; // start/end → physical x
        grow.to(
          corner,
          {
            x: () => (sx * flip * (geo().W - geo().S)) / 2,
            y: () => (sy * (window.innerHeight - geo().S)) / 2,
            autoAlpha: 0,
            duration: 1,
          },
          0,
        );
      });

      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      if (!underPreloader) return;
      let call;
      const onPreloader = (event) => {
        if (event.detail?.phase !== "exit") return;
        call = gsap.delayedCall(AFTER_PRELOADER_EXIT, () => entry.play());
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
    <div ref={rootRef} data-collection-hero className="relative">
      <ChromeTheme value="light" />

      <section className={`collection-hero relative grid h-svh grid-cols-1 place-items-center overflow-hidden text-plaster ${bg}`}>
        <h1 className="sr-only">{title}</h1>

        <div className="hero-marquee w-full [grid-area:1/1]">
          <Marquee playing={playing} lineClassName="hero-line">
            <span aria-hidden="true" className="flex items-center font-display text-h1 whitespace-nowrap">
              <span className="px-[0.25em]">{title}</span>
              <RuknMark className="size-[0.32em] shrink-0" />
            </span>
          </Marquee>
        </div>

        {/* Full-bleed cover, clipped to the square at rest; grows with the scroll */}
        <div className="stage-clip">
          <div className="hero-clip absolute inset-0">
            <div className="hero-img absolute inset-0">
              {images.map((src, i) => (
                <div key={src} className="stage-slide absolute inset-0" style={{ zIndex: images.length - i }}>
                  <div className="stage-media">
                    <div className="stage-zoom absolute inset-0">
                      <Image
                        src={src}
                        alt={i === 0 ? imageAlt : ""}
                        fill
                        sizes={SIZES}
                        preload={i === 0}
                        loading="eager" // all of them rotate in within seconds
                        fetchPriority={i === 0 ? "high" : "auto"}
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* The square itself: corners + the preloader morph target */}
        <div data-hero-media className="hero-square pointer-events-none relative size-hero [grid-area:1/1]">
          <CornerFrame className="hero-corners" />
        </div>

        <p className="stage-hint absolute start-page bottom-[calc(var(--spacing-gutter)+2.4em)] text-nav mobile:hidden">
          {scrollLabel}
        </p>

        <div className="hero-intro absolute inset-x-0 bottom-gutter flex flex-col items-center gap-[0.9em] px-page text-center text-nav mobile:bottom-[calc(2*var(--spacing-gutter)+var(--spacing-nav-btn))]">
          <p className="max-w-[30em]">{summary}</p>
          <p className="tag-box">{price}</p>
        </div>
      </section>

      {/* Scroll length of the growth + hold; the next section slides over the pinned hero */}
      <div className="stage-spacer" aria-hidden="true" />
    </div>
  );
}
