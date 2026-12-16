"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { gsap, useGSAP, EASES, prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { HERO_TARGET, SKIP_CLASS, setPreloaderPhase } from "@/lib/preloader";

// ---- Tweakable values (AGENTS.md §5.3) ----
const STEPS = [12, 27, 42, 68, 92, 99, 100]; // one step per image
const START_DELAY = 0.5; // first square opening
const STEP_GAP = 0.34; // min time between counter steps → ~2.6s to reach 100
const MAX_LOAD = 12; // s, hard cap while waiting for fonts / page load
const OPEN = { duration: 1.5, ease: "power4.out" }; // square inset(50%) → inset(0), image 1.5 → 1
const REVEAL = { duration: 1.1, ease: "power4.out" }; // each next image wipes in over the stack (bottom → top)
const COUNTER_IN = { duration: 0.85, ease: "power4.out" };
const COUNTER_STEP = { duration: 0.6, ease: "expo.out" };
const COUNTER_OUT = { duration: 0.95, ease: "power3.in" };
const SPLIT = { duration: 0.6, ease: "power3.inOut" }; // frame → 4 corners
const SETTLE = { duration: 0.9, ease: "power3.inOut" }; // portrait stack → hero square
const WIPE = { delay: 1, duration: 1.2, ease: EASES.wipe };
const MORPH = { delay: 0.08, duration: 1.05, ease: "power2.inOut" };

// A stack of portrait images (5–8), the last one is the home hero image (the stage settles into it).
const IMAGES = [
  "/images/preloader/01.avif",
  "/images/preloader/02.avif",
  "/images/preloader/03.avif",
  "/images/preloader/04.avif",
  "/images/preloader/05.avif",
  "/images/preloader/06.avif",
  "/images/home/hero-01.avif",
];
const SIZES = "(max-width: 650px) 45vw, (max-width: 1024px) 31vw, 20vw";
const SQUARE_CROP = 12.5; // % cut top and bottom: a 3:4 stage → its centred square
// The hero image sits in a centred square box, scaled up to cover the portrait stage.
const COVER = 1 / (1 - (2 * SQUARE_CROP) / 100);

// Loose deck: each image sits slightly off (rotation °, xPercent, yPercent), the last (hero) is straight.
// At the end the deck squares up under the hero image.
const DECK = [
  { rotation: -4, xPercent: -3, yPercent: 1.5 },
  { rotation: 3, xPercent: 2.5, yPercent: -1 },
  { rotation: -2, xPercent: -1.5, yPercent: -2 },
  { rotation: 4.5, xPercent: 3, yPercent: 1 },
  { rotation: -3, xPercent: -2.5, yPercent: 0.5 },
  { rotation: 1.5, xPercent: 1.5, yPercent: -1.5 },
];
const STRAIGHT = { rotation: 0, xPercent: 0, yPercent: 0 };

// Corner pieces left after the split, grouped by the edge they sit on.
const TOP_CORNERS = [["top", 1], ["top", 3], ["end", 1], ["start", 3]];
const BOTTOM_CORNERS = [["bottom", 1], ["bottom", 3], ["end", 3], ["start", 1]];

const SIDES = ["top", "end", "bottom", "start"];

const subscribe = () => () => {};
const isSkipped = () => document.documentElement.classList.contains(SKIP_CLASS);

const waitFor = (promise) =>
  Promise.race([promise, new Promise((resolve) => setTimeout(resolve, MAX_LOAD * 1000))]);

const pageLoaded = () =>
  document.readyState === "complete"
    ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));

export function Preloader() {
  const t = useTranslations("Preloader");
  const rootRef = useRef(null);
  const [finished, setFinished] = useState(false);
  // Server: render the overlay so it covers the first paint. Client: skip on repeat visits.
  const skipped = useSyncExternalStore(subscribe, isSkipped, () => false);

  useGSAP(
    () => {
      if (isSkipped()) return; // read the DOM: the hydration pass still sees the server value
      const root = rootRef.current;
      const q = gsap.utils.selector(root);
      let alive = true;

      setPreloaderPhase("running");
      window.scrollTo(0, 0);
      const html = document.documentElement;
      html.style.overflow = "hidden";
      requestAnimationFrame(() => getLenis()?.stop()); // Lenis is created after this effect

      const finish = () => {
        if (!alive) return;
        html.style.overflow = "";
        getLenis()?.start();
        setPreloaderPhase("done");
        setFinished(true);
      };

      const fontsReady = waitFor(document.fonts?.ready ?? Promise.resolve());
      const loaded = waitFor(Promise.all([fontsReady, pageLoaded()]));

      // Reduced motion: no long preloader, a short fade once fonts are in.
      if (prefersReducedMotion()) {
        gsap.set(q(".pl-stage, .pl-counter"), { autoAlpha: 0 });
        fontsReady.then(() => {
          if (!alive) return;
          setPreloaderPhase("exit");
          gsap.to(root, { autoAlpha: 0, duration: 0.4, onComplete: finish });
        });
        return () => {
          alive = false;
        };
      }

      // Frame draw: a paused timeline whose progress follows the counter.
      const draw = gsap.timeline({ paused: true });
      SIDES.forEach((side) => {
        const prop = side === "top" || side === "bottom" ? "scaleX" : "scaleY";
        [1, 2, 3].forEach((part) => {
          draw.to(q(`.pl-seg[data-side="${side}"][data-part="${part}"]`), {
            [prop]: 1,
            duration: part === 2 ? 2 : 1,
            ease: "none",
          });
        });
      });

      const imgs = q(".pl-img");
      imgs.forEach((img, i) => gsap.set(img, i === imgs.length - 1 ? STRAIGHT : DECK[i % DECK.length]));
      const strip = q(".pl-strip")[0];
      const tl = gsap.timeline({ delay: START_DELAY });

      // 1. Stage opens from the centre, first image settles.
      tl.to(imgs[0], { clipPath: "inset(0% 0% 0% 0%)", ...OPEN }, 0);
      tl.to(imgs[0].firstElementChild, { scale: 1, ...OPEN }, 0);
      // 4. Counter enters on its first value.
      tl.to(q(".pl-counter-inner"), { yPercent: 0, y: 0, ...COUNTER_IN }, 0);
      tl.to(draw, { progress: STEPS[0] / 100, ...COUNTER_STEP }, 0);

      // Gate: pause the timeline here until the promise settles.
      const gate = (promise) => {
        let ready = false;
        promise.then(() => {
          ready = true;
          if (alive && tl.paused()) tl.resume();
        });
        tl.call(() => {
          if (!ready) tl.pause();
        });
      };

      for (let i = 1; i < STEPS.length; i++) {
        tl.to({}, { duration: STEP_GAP }); // spacer
        if (i === STEPS.length - 2) gate(fontsReady); // 99 waits for fonts
        if (i === STEPS.length - 1) gate(loaded); // 100 waits for the page

        const at = `step${i}`;
        tl.addLabel(at);
        tl.to(strip, { yPercent: (-100 * i) / STEPS.length, ...COUNTER_STEP }, at);
        tl.to(draw, { progress: STEPS[i] / 100, ...COUNTER_STEP }, at);

        // 3. Next image wipes in over the stack (the last one is the hero image).
        const img = imgs[i];
        if (img) {
          tl.to(img, { clipPath: "inset(0% 0% 0% 0%)", ...REVEAL }, at);
          tl.to(img.firstElementChild, { scale: i === imgs.length - 1 ? COVER : 1, ...REVEAL }, at);
        }
      }

      // 6. At 100 the frame splits into four corners (middles shrink to their centre).
      tl.set(q('.pl-seg[data-part="2"]'), { transformOrigin: "50% 50%" });
      tl.to(q('.pl-seg[data-part="2"]'), { scale: 0, ...SPLIT });

      // The portrait stack settles into the hero square: crop top/bottom, image zooms out to fit,
      // the corners follow the new edges.
      const stageEl = q(".pl-stage")[0];
      const crop = () => (stageEl.offsetHeight * SQUARE_CROP) / 100;
      const seg = (list) => list.map(([side, part]) => q(`.pl-seg[data-side="${side}"][data-part="${part}"]`)[0]);
      tl.addLabel("settle");
      // Every card crops to the square and straightens, so the deck hides under the hero image.
      tl.to(imgs, { clipPath: `inset(${SQUARE_CROP}% 0% ${SQUARE_CROP}% 0%)`, ...STRAIGHT, ...SETTLE }, "settle");
      tl.to(imgs[imgs.length - 1].firstElementChild, { scale: 1, ...SETTLE }, "settle");
      tl.to(seg(TOP_CORNERS), { y: crop, ...SETTLE }, "settle");
      tl.to(seg(BOTTOM_CORNERS), { y: () => -crop(), ...SETTLE }, "settle");

      // 5. Exit.
      tl.addLabel("exit", "+=0.1");
      tl.call(() => setPreloaderPhase("exit"), null, "exit");
      tl.to(q(".pl-counter-inner"), { yPercent: -100, ...COUNTER_OUT }, "exit");
      tl.to(q(".pl-bg"), { clipPath: "inset(0% 0% 100% 0%)", duration: WIPE.duration, ease: WIPE.ease }, `exit+=${WIPE.delay}`);

      const stage = q(".pl-stage")[0];
      const morphAt = `exit+=${WIPE.delay + MORPH.delay}`;
      tl.add(() => {
        // Morph the square onto the hero media if the page has one (section 3).
        const target = document.querySelector(HERO_TARGET);
        if (!target) {
          gsap.to(stage, { autoAlpha: 0, duration: 0.6, delay: 0.4, ease: "power2.out" });
          return;
        }
        const from = stage.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        gsap.to(stage, {
          x: to.left + to.width / 2 - (from.left + from.width / 2),
          y: to.top + to.height / 2 - (from.top + from.height / 2),
          scale: to.width / from.width,
          duration: MORPH.duration,
          ease: MORPH.ease,
        });
      }, morphAt);
      tl.call(finish, null, `exit+=${WIPE.delay + WIPE.duration + 0.05}`);

      return () => {
        alive = false;
        html.style.overflow = "";
      };
    },
    { scope: rootRef },
  );

  if (skipped || finished) return null;

  return (
    <div ref={rootRef} className="preloader" role="status" aria-live="polite" aria-label={t("label")}>
      <div className="pl-bg absolute inset-0 bg-clay" />

      <div className="absolute inset-0 grid place-items-center">
        <div className="pl-stage relative aspect-[3/4] w-hero text-plaster">
          <div className="pl-deck absolute inset-0">
            {IMAGES.map((src, i) => (
              <div key={src} className="pl-img absolute inset-0 overflow-hidden">
                {/* Last (hero) image: a square box at the stage centre, the exact hero crop */}
                <div
                  className={i === IMAGES.length - 1 ? "absolute inset-x-0 aspect-square" : "absolute inset-0"}
                  style={i === IMAGES.length - 1 ? { top: `${SQUARE_CROP}%` } : undefined}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes={SIZES}
                    loading="eager"
                    fetchPriority={i === 0 ? "high" : "auto"}
                    className="object-cover"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pl-frame" aria-hidden="true">
            {SIDES.map((side) =>
              [1, 2, 3].map((part) => <span key={`${side}${part}`} className="pl-seg" data-side={side} data-part={part} />),
            )}
          </div>
        </div>
      </div>

      <div className="pl-counter absolute inset-x-0 bottom-gutter flex justify-center text-plaster" aria-hidden="true">
        <div lang="en" className="h-[1em] overflow-hidden font-display text-counter">
          <div className="pl-counter-inner">
            <div className="pl-strip">
              {STEPS.map((n) => (
                <div key={n} className="h-[1em] text-center tabular-nums">
                  {n}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
