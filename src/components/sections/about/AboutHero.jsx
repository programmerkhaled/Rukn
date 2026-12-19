"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useChrome } from "@/components/chrome/ChromeProvider";
import { PRELOADER_EVENT, SKIP_CLASS } from "@/lib/preloader";

// About hero: one pinned scene, its own language (no marquee, no square).
// The statement's two words sit at opposite corners (start-top, end-bottom) around an arched
// window, overlapping its edges. Entry: the arch opens from its centre (photo settles 1.5 → 1)
// while the words rise in by line (§5.1, duration 1). Scroll: the words part (up / down), the
// arch opens to a full-bleed photo, then a caption rises. Shapes / sizes live in globals.css.
// ---- Tweakable values ----
const ENTRY = { duration: 1.5, ease: "power4.out" }; // arch + photo, like the hero square (§5.4)
const WORDS = { delay: 0.3, duration: 1, ease: "power2.out", stagger: 0.12 };
const META = { delay: 1.1, duration: 0.65, ease: "power2.inOut" };
const AFTER_PRELOADER_EXIT = 1; // s after the preloader starts leaving
const DISTANCE = 1.6; // pinned scroll length, in viewport heights
const SCRUB = 0.6;
const PART = 0.32; // how far the words travel, in viewport heights
const CHROME_LIGHT_AT = 0.72; // progress after which the header / footer sit on the photo

const preloaderActive = () =>
  !!document.querySelector(".preloader") && !document.documentElement.classList.contains(SKIP_CLASS);

export function AboutHero({ eyebrow, since, words, summary, scrollLabel, caption, image, alt }) {
  const ref = useRef(null);
  const { setTheme } = useChrome();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const root = ref.current;
      const q = gsap.utils.selector(root);
      const arch = q(".arch-box")[0];
      const [top, bottom] = q(".hero-word");
      const inner = q(".hero-word-inner");

      // The arch as an inset() of the full-screen layer, in px (GSAP cannot tween calc()).
      const closed = () => {
        const r = arch.getBoundingClientRect();
        const box = root.getBoundingClientRect();
        const radius = r.width / 2;
        return `inset(${r.top - box.top}px ${box.right - r.right}px ${box.bottom - r.bottom}px ${r.left - box.left}px round ${radius}px ${radius}px 0px 0px)`;
      };
      const open = "inset(0px 0px 0px 0px round 0px 0px 0px 0px)";

      // ---- 1. Entry ----
      const entry = gsap.timeline({ paused: preloaderActive() });
      entry.fromTo(q(".window-intro"), { clipPath: "inset(50% 50% 50% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...ENTRY }, 0);
      entry.fromTo(q(".window-img"), { scale: 1.5 }, { scale: 1, ...ENTRY }, 0);
      entry.fromTo(
        inner,
        { yPercent: 140, skewY: -1, clipPath: "inset(0% 0% 100% 0%)" },
        { yPercent: 0, skewY: 0, clipPath: "inset(-40% 0% -28% 0%)", duration: WORDS.duration, ease: WORDS.ease, stagger: WORDS.stagger },
        WORDS.delay,
      );
      entry.fromTo(q(".hero-meta"), { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 1, yPercent: 0, duration: META.duration, ease: META.ease }, META.delay);

      // ---- 2. Scroll: words part, the arch opens to full bleed, the caption rises ----
      const scene = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${window.innerHeight * DISTANCE}`,
          pin: true,
          scrub: SCRUB,
          invalidateOnRefresh: true,
          onUpdate: (self) => setTheme(self.isActive && self.progress >= CHROME_LIGHT_AT ? "light" : "dark"),
          onLeave: () => setTheme("dark"),
          onLeaveBack: () => setTheme("dark"),
        },
      });
      scene.fromTo(q(".window-clip"), { clipPath: closed }, { clipPath: open, duration: 1 }, 0);
      scene.fromTo(q(".window-zoom"), { scale: 1.3 }, { scale: 1, duration: 1 }, 0);
      scene.to(top, { y: () => -window.innerHeight * PART, autoAlpha: 0, duration: 0.6 }, 0);
      scene.to(bottom, { y: () => window.innerHeight * PART, autoAlpha: 0, duration: 0.6 }, 0);
      scene.to(q(".hero-fade"), { autoAlpha: 0, duration: 0.25 }, 0);
      scene.fromTo(q(".window-caption"), { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.25 }, 0.75);

      document.fonts?.ready.then(() => scene.scrollTrigger?.refresh());

      let call;
      const onPreloader = (event) => {
        if (event.detail?.phase !== "exit") return;
        call = gsap.delayedCall(AFTER_PRELOADER_EXIT, () => entry.play());
      };
      window.addEventListener(PRELOADER_EVENT, onPreloader);
      return () => {
        window.removeEventListener(PRELOADER_EVENT, onPreloader);
        call?.kill();
        setTheme("dark");
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby="about-title" className="about-hero relative h-svh overflow-hidden bg-plaster text-charcoal">
      {/* The arch (measured), then the full-screen layer clipped to it */}
      <div aria-hidden="true" className="arch-box" />
      <div className="window-clip absolute inset-0">
        <div className="window-intro absolute inset-0 bg-stone">
          <div className="window-zoom absolute inset-0">
            <div className="window-img absolute inset-0">
              <Image src={image} alt={alt} fill preload fetchPriority="high" sizes="100vw" className="object-cover" />
            </div>
          </div>
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-charcoal/55 via-transparent to-transparent" />
        </div>
      </div>

      {/* Top row: eyebrow (start) · since + summary (end) */}
      <div className="hero-fade absolute inset-x-page top-(--hero-edge) flex items-start justify-between gap-gutter">
        <p className="hero-meta text-nav mobile:hidden">{eyebrow}</p>
        <div className="hero-meta max-w-[calc(24vw*var(--s))] text-end mobile:ms-auto mobile:max-w-[72vw]">
          <p lang="en" className="text-nav text-clay">
            {since}
          </p>
          <p className="mt-[0.8em] text-body">{summary}</p>
        </div>
      </div>

      {/* The statement: two words at opposite corners, over the arch's edges */}
      {/* difference: dark over the plaster, inverted (light) where a word crosses the photo */}
      <h1 id="about-title" className="font-display text-plaster mix-blend-difference">
        <span className="hero-word absolute start-(--spacing-page) top-[calc(var(--hero-edge)+6svh)] block leading-h1 mobile:top-[calc(var(--hero-edge)+14svh)]">
          <span className="hero-word-inner block">{words[0]}</span>
        </span>{" "}
        <span className="hero-word absolute end-(--spacing-page) bottom-[calc(var(--hero-edge)+2svh)] block leading-h1 mobile:bottom-[calc(var(--hero-edge)+8svh)]">
          <span className="hero-word-inner block">{words[1]}</span>
        </span>
      </h1>

      <p className="hero-fade hero-meta absolute inset-x-0 bottom-(--hero-edge) text-center text-nav opacity-70 mobile:hidden">
        {scrollLabel}
      </p>

      <p className="window-caption absolute inset-x-page bottom-(--hero-edge) max-w-[36ch] text-h3 text-plaster">{caption}</p>
    </section>
  );
}
