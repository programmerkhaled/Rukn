"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { HERO_TARGET, SKIP_CLASS, setPreloaderPhase } from "@/lib/preloader";

// ---- Tweakable values (AGENTS.md §5.3, concept 01 "Mashrabiya") ----
// A clay mashrabiya covers the screen; its cells open one by one like light coming in, revealing
// the hero scene behind. Open cells = loading progress. At 100 the lattice dissolves and the scene
// shrinks onto the hero square.
const STEPS = [27, 42, 68, 92, 99, 100];
const START_DELAY = 0.5;
const FIRST_STEP = 0.7; // s after the start: the counter settles on its first value before stepping
const STEP_GAP = 0.38; // s between the starts of two counter steps (→ 100 at ~2.7s)
const MAX_LOAD = 12; // s, hard cap while waiting for fonts / page load
const COUNTER_IN = { duration: 0.85, ease: "power4.out" };
const COUNTER_STEP = { duration: 0.6, ease: "expo.out" };
const COUNTER_OUT = { duration: 0.95, ease: "power3.in" };
const CELL = { duration: 0.6, ease: "expo.out" }; // one cell opening (scale 0 → 1 from its centre)
const DISSOLVE = { duration: 0.9, ease: "power2.inOut" }; // bars thin out to nothing
const MORPH = { duration: 1.05, ease: "power2.inOut" }; // full-screen scene → hero square
const SCENE_ZOOM = 0.15; // scene image zooms 1.15 → 1 as the cells open

// Lattice geometry: cells across the viewport per breakpoint, bar thickness (share of a cell),
// lattice inlay line (saffron, detail only).
const COLS = { desktop: 14, tablet: 10, mobile: 6 };
const CELL_RATIO = 1.18; // diamond height / width (slightly tall, like a mashrabiya)
const BAR = 0.24;
const LINE = { alpha: 0.5, width: 1 };
const CENTRE_BIAS = 0.35; // 0 = pure random order, 1 = strictly from the centre out
const SEED = 7;

const SCENE = "/images/home/hero-01.webp"; // same image as the hero square → seamless hand-off

const subscribe = () => () => {};
const isSkipped = () => document.documentElement.classList.contains(SKIP_CLASS);

const waitFor = (promise) =>
  Promise.race([promise, new Promise((resolve) => setTimeout(resolve, MAX_LOAD * 1000))]);

const pageLoaded = () =>
  document.readyState === "complete"
    ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));

const cssColor = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Deterministic random so the opening order is the same on every visit.
const random = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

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

      // Reduced motion: no lattice, a short fade once fonts are in.
      if (prefersReducedMotion()) {
        gsap.set(q(".pl-counter"), { autoAlpha: 0 });
        fontsReady.then(() => {
          if (!alive) return;
          setPreloaderPhase("exit");
          gsap.to(root, { autoAlpha: 0, duration: 0.4, onComplete: finish });
        });
        return () => {
          alive = false;
        };
      }

      const canvas = q(".pl-lattice")[0];
      const ctx = canvas.getContext("2d");
      const scene = q(".pl-scene")[0];
      const sceneImg = q(".pl-scene-img")[0];
      const clay = cssColor("--color-clay") || "#8E4A2C";
      const saffron = cssColor("--color-saffron") || "#C79A5B";

      const state = { progress: 0, bar: BAR, line: LINE.alpha };
      let cells = [];
      let outline = null;
      let w = 0;
      let h = 0;
      let cw = 0;
      let ch = 0;

      // Diamond tiling: rows every ch/2, odd rows shifted by cw/2. Each cell gets an opening
      // threshold r in [0, 0.96] (random, biased towards the centre).
      const build = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const cols = w <= 650 ? COLS.mobile : w <= 1024 ? COLS.tablet : COLS.desktop;
        cw = w / cols;
        ch = cw * CELL_RATIO;
        const rows = Math.ceil(h / (ch / 2)) + 1;
        const rand = random(SEED);
        const next = [];
        outline = new Path2D();
        for (let j = -1; j <= rows; j++) {
          for (let i = -1; i <= cols; i++) {
            const x = i * cw + (j & 1 ? cw / 2 : 0);
            const y = (j * ch) / 2;
            const d = Math.min(1, Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)) / Math.SQRT2);
            next.push({ x, y, k: 0, r: rand() * (1 - CENTRE_BIAS) + d * CENTRE_BIAS });
            outline.moveTo(x, y - ch / 2);
            outline.lineTo(x + cw / 2, y);
            outline.lineTo(x, y + ch / 2);
            outline.lineTo(x - cw / 2, y);
            outline.closePath();
          }
        }
        const max = Math.max(...next.map((c) => c.r)) || 1;
        next.forEach((c) => {
          c.r = (c.r / max) * 0.96;
          if (c.r <= state.progress) c.k = 1; // resized mid-way: keep what was already open
        });
        cells.forEach((c) => gsap.killTweensOf(c));
        cells = next;
      };

      const draw = () => {
        ctx.globalCompositeOperation = "source-over";
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = clay;
        ctx.fillRect(0, 0, w, h);

        // Cut the open part of every cell out of the clay.
        const f = 1 - state.bar;
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        for (const c of cells) {
          if (c.k <= 0) continue;
          const hw = (cw / 2) * c.k * f;
          const hh = (ch / 2) * c.k * f;
          ctx.moveTo(c.x, c.y - hh);
          ctx.lineTo(c.x + hw, c.y);
          ctx.lineTo(c.x, c.y + hh);
          ctx.lineTo(c.x - hw, c.y);
          ctx.closePath();
        }
        ctx.fill();

        // Saffron inlay along the middle of the bars.
        ctx.globalCompositeOperation = "source-over";
        if (state.line > 0.001) {
          ctx.globalAlpha = state.line;
          ctx.strokeStyle = saffron;
          ctx.lineWidth = LINE.width;
          ctx.stroke(outline);
          ctx.globalAlpha = 1;
        }
      };

      // The scene is a square covering the viewport, centred. It only ever scales down (sharp).
      const placeScene = () => {
        const size = Math.max(window.innerWidth, window.innerHeight) * 1.02;
        gsap.set(scene, {
          width: size,
          height: size,
          left: (window.innerWidth - size) / 2,
          top: (window.innerHeight - size) / 2,
          right: "auto", // physical box: viewport geometry, same in RTL and LTR
          bottom: "auto",
        });
        return size;
      };

      // Cells whose threshold is passed start opening.
      const openUpTo = () => {
        for (const c of cells) {
          if (!c.started && c.r <= state.progress) {
            c.started = true;
            gsap.to(c, { k: 1, ...CELL });
          }
        }
        gsap.set(sceneImg, { scale: 1 + SCENE_ZOOM * (1 - state.progress) });
      };

      build();
      placeScene();
      draw();
      canvas.style.background = "transparent"; // CSS clay covered the first paint until now
      gsap.ticker.add(draw);

      const onResize = () => {
        build();
        placeScene();
      };
      window.addEventListener("resize", onResize);

      const tl = gsap.timeline({ delay: START_DELAY });
      const step = (i) => ({ progress: STEPS[i] / 100, ...COUNTER_STEP, onUpdate: openUpTo });

      tl.to(q(".pl-counter-inner"), { yPercent: 0, y: 0, ...COUNTER_IN }, 0); // CSS start reads as px y
      tl.to(state, step(0), 0);

      // Gate: pause the timeline here until the promise settles.
      const gate = (promise, at) => {
        let ready = false;
        promise.then(() => {
          ready = true;
          if (alive && tl.paused()) tl.resume();
        });
        tl.call(
          () => {
            if (!ready) tl.pause();
          },
          null,
          at,
        );
      };

      // Steps on a fixed rhythm: each one starts STEP_GAP after the previous one started.
      const strip = q(".pl-strip")[0];
      for (let i = 1; i < STEPS.length; i++) {
        const at = `step${i}`;
        tl.addLabel(at, FIRST_STEP + (i - 1) * STEP_GAP);
        if (i === STEPS.length - 2) gate(fontsReady, at); // 99 waits for fonts
        if (i === STEPS.length - 1) gate(loaded, at); // 100 waits for the page
        tl.to(strip, { yPercent: (-100 * i) / STEPS.length, ...COUNTER_STEP }, at);
        tl.to(state, step(i), at);
      }

      // Exit: counter out, every cell fully open, bars thin out → the scene is bare.
      tl.addLabel("exit", "+=0.15");
      tl.call(() => setPreloaderPhase("exit"), null, "exit");
      tl.to(q(".pl-counter-inner"), { yPercent: -100, ...COUNTER_OUT }, "exit");
      tl.add(() => gsap.to(cells, { k: 1, duration: 0.5, ease: "power2.out", overwrite: true }), "exit");
      tl.to(state, { bar: 0, line: 0, ...DISSOLVE }, "exit");

      // Then the scene shrinks onto the hero square (or fades if this page has none).
      const morphAt = `exit+=${DISSOLVE.duration}`;
      let size = 0;
      let box = null;
      tl.add(() => {
        gsap.ticker.remove(draw);
        gsap.set([canvas, q(".pl-bg")[0]], { autoAlpha: 0 });
        gsap.set(sceneImg, { scale: 1 });
        size = placeScene();
        const rect = document.querySelector(HERO_TARGET)?.getBoundingClientRect();
        box = rect?.width ? rect : null;
      }, morphAt);
      // Inside the timeline (function values read at start), so a click speeds it up too.
      tl.to(
        scene,
        {
          x: () => (box ? box.left + box.width / 2 - window.innerWidth / 2 : 0),
          y: () => (box ? box.top + box.height / 2 - window.innerHeight / 2 : 0),
          scale: () => (box ? box.width / size : 1),
          autoAlpha: () => (box ? 1 : 0),
          ...MORPH,
        },
        morphAt,
      );
      tl.call(finish, null, `exit+=${DISSOLVE.duration + MORPH.duration + 0.05}`);

      // A click speeds it up (loading gates still apply).
      const hurry = () => tl.timeScale(3);
      root.addEventListener("pointerdown", hurry);

      return () => {
        alive = false;
        gsap.ticker.remove(draw);
        cells.forEach((c) => gsap.killTweensOf(c));
        window.removeEventListener("resize", onResize);
        root.removeEventListener("pointerdown", hurry);
        html.style.overflow = "";
      };
    },
    { scope: rootRef },
  );

  if (skipped || finished) return null;

  return (
    <div ref={rootRef} className="preloader" role="status" aria-live="polite" aria-label={t("label")}>
      <div className="pl-bg absolute inset-0 bg-clay" />

      {/* The scene behind the lattice: the hero image, full screen, later shrunk onto the hero square */}
      <div className="pl-scene absolute overflow-hidden bg-charcoal">
        <div className="pl-scene-img absolute inset-0">
          {/* lazy: skipped while .preloader is display:none (repeat visits); on screen it loads at once */}
          <Image src={SCENE} alt="" fill sizes="100vmax" loading="lazy" fetchPriority="high" className="object-cover" />
        </div>
      </div>

      <canvas className="pl-lattice absolute inset-0 size-full" aria-hidden="true" />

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
