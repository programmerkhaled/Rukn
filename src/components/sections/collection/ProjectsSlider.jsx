"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { gsap, useGSAP, prefersReducedMotion, EASES } from "@/lib/gsap";
import { isRTL } from "@/lib/rtl";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { useTransitionRouter } from "@/components/transition/TransitionProvider";

// Projects slider (AGENTS.md §5.7-8): cards 52vw × 33.7vw, endless drag (clones) with snap.
// Cards sit on one LTR track and are placed with x from a shared offset that wraps
// around, so there is never an end. In RTL the order and the drag run right → left.
// ---- Tweakable values ----
const SNAP = { duration: 1, ease: EASES.slider }; // cubic-bezier(.31,.04,0,.99)
const DRAG = { threshold: 6, throw: 0.3 }; // px before a drag starts · seconds of velocity carried on release
const IMAGE_DRIFT = 8; // xPercent the photo drifts as its card crosses the screen
const MIN_SLIDES = 4; // clones until there are at least this many cards on the track

const pad = (n) => String(n).padStart(2, "0");

export function ProjectsSlider({ title, label, items }) {
  const t = useTranslations("Collection");
  const slideOf = (current) => t("slideOf", { current, total: items.length });
  const locale = useLocale();
  const rtl = isRTL(locale);
  const rootRef = useRef(null);
  const api = useRef(null);
  const [active, setActive] = useState(0);

  const count = items.length;
  const copies = count > 1 ? Math.ceil(MIN_SLIDES / count) : 1;
  const slides = Array.from({ length: count * copies }, (_, i) => ({ ...items[i % count], index: i % count, clone: i >= count }));

  useGSAP(
    () => {
      if (count < 2) return;
      const root = rootRef.current;
      const viewport = root.querySelector(".slider-viewport");
      const sizer = root.querySelector(".slide-sizer");
      const els = gsap.utils.toArray(".slide", root);
      const imgs = els.map((el) => el.querySelector(".slide-img"));
      const reduced = prefersReducedMotion();
      const setX = els.map((el) => gsap.quickSetter(el, "x", "px"));
      const setDrift = imgs.map((img) => gsap.quickSetter(img, "xPercent"));

      const state = { offset: 0, step: 0, card: 0, base: 0, width: 0 };
      let wrap = (v) => v;
      let snapTween;

      const measure = () => {
        const index = state.step ? state.offset / state.step : 0;
        state.card = sizer.offsetWidth;
        state.step = state.card + parseFloat(getComputedStyle(viewport).columnGap);
        state.base = parseFloat(getComputedStyle(viewport).paddingLeft);
        state.width = viewport.clientWidth;
        wrap = gsap.utils.wrap(-state.step, (els.length - 1) * state.step);
        state.offset = index * state.step; // keep the place across resizes
        render();
      };

      // Logical position (0 = first card at the start edge) → physical x on the LTR track.
      const physical = (pos) => (rtl ? state.width - state.base - state.card - pos : state.base + pos);

      function render() {
        els.forEach((el, i) => {
          const x = physical(wrap(i * state.step + state.offset));
          setX[i](x);
          if (reduced) return;
          const center = (x + state.card / 2 - state.width / 2) / state.width; // -0.5 … 0.5 on screen
          setDrift[i](gsap.utils.clamp(-1, 1, center) * -IMAGE_DRIFT);
        });
      }

      const indexOf = (offset) => gsap.utils.wrap(0, count, Math.round(-offset / state.step));

      const snapTo = (offset) => {
        snapTween?.kill();
        setActive(indexOf(offset));
        snapTween = gsap.to(state, {
          offset,
          duration: reduced ? 0 : SNAP.duration,
          ease: SNAP.ease,
          onUpdate: render,
        });
      };

      const nearest = (offset) => Math.round(offset / state.step) * state.step;
      // next: cards move toward the start, so the offset goes down by one step
      const go = (delta) => snapTo(nearest(snapTween?.isActive() ? snapTween.vars.offset : state.offset) - delta * state.step);
      // Bring a card (by track index) to the start edge, the short way round.
      const show = (i) => snapTo(state.offset - wrap(i * state.step + state.offset));

      // ---- Drag (pointer events; links still click when there was no drag) ----
      const drag = { down: false, active: false, id: 0, startX: 0, start: 0, lastX: 0, lastT: 0, v: 0 };
      const sign = rtl ? -1 : 1;

      const onDown = (e) => {
        if (e.button !== 0) return;
        Object.assign(drag, { down: true, active: false, id: e.pointerId, startX: e.clientX, start: state.offset, lastX: e.clientX, lastT: e.timeStamp, v: 0 });
      };
      const onMove = (e) => {
        if (!drag.down || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.startX;
        if (!drag.active) {
          if (Math.abs(dx) < DRAG.threshold) return;
          drag.active = true;
          snapTween?.kill();
          drag.start = state.offset - sign * dx;
          viewport.setPointerCapture(e.pointerId);
          viewport.classList.add("is-dragging");
        }
        const dt = Math.max(1, e.timeStamp - drag.lastT);
        drag.v = (sign * (e.clientX - drag.lastX) * 1000) / dt; // logical px / s
        drag.lastX = e.clientX;
        drag.lastT = e.timeStamp;
        state.offset = drag.start + sign * dx;
        render();
      };
      const onUp = (e) => {
        if (!drag.down || e.pointerId !== drag.id) return;
        drag.down = false;
        if (!drag.active) return;
        viewport.classList.remove("is-dragging");
        snapTo(nearest(state.offset + drag.v * DRAG.throw));
      };
      // A drag must not end as a click on the card under the pointer.
      const onClick = (e) => {
        if (!drag.active) return;
        e.preventDefault();
        e.stopPropagation();
        drag.active = false;
      };
      // Keyboard focus on a card brings it into view (the viewport never scrolls itself).
      const onFocus = (e) => {
        if (!e.target.matches(":focus-visible")) return; // mouse clicks focus links too
        const el = e.target.closest(".slide");
        if (el) show(els.indexOf(el));
      };

      viewport.addEventListener("pointerdown", onDown);
      viewport.addEventListener("pointermove", onMove);
      viewport.addEventListener("pointerup", onUp);
      viewport.addEventListener("pointercancel", onUp);
      viewport.addEventListener("click", onClick, true);
      viewport.addEventListener("focusin", onFocus);
      api.current = { go };

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(viewport);

      return () => {
        observer.disconnect();
        snapTween?.kill();
        api.current = null;
        viewport.removeEventListener("pointerdown", onDown);
        viewport.removeEventListener("pointermove", onMove);
        viewport.removeEventListener("pointerup", onUp);
        viewport.removeEventListener("pointercancel", onUp);
        viewport.removeEventListener("click", onClick, true);
        viewport.removeEventListener("focusin", onFocus);
      };
    },
    { scope: rootRef, dependencies: [rtl, count] },
  );

  return (
    <section ref={rootRef} aria-roledescription="carousel" aria-label={label} className="py-stack text-charcoal">
      <div className="page-grid mb-gutter items-end">
        <h2 className="col-span-6 flex items-center gap-[0.6em] text-nav tablet:col-span-4 mobile:col-span-2">
          <span lang="en">(03)</span>
          <span aria-hidden="true" className="h-px w-[3em] bg-stone" />
          <span>{title}</span>
        </h2>

        {count > 1 && (
          <div className="col-span-6 flex items-center justify-end gap-[0.8em] text-nav tablet:col-span-4 mobile:col-span-2">
            <p lang="en" aria-live="polite" className="me-[0.6em] whitespace-nowrap tabular-nums">
              <span className="sr-only">{slideOf(active + 1)}</span>
              <span aria-hidden="true" dir="ltr">
                {pad(active + 1)} / {pad(count)}
              </span>
            </p>
            <SliderButton label={t("prev")} onClick={() => api.current?.go(-1)} back />
            <SliderButton label={t("next")} onClick={() => api.current?.go(1)} />
          </div>
        )}
      </div>

      {/* LTR track: cards are placed by x from the physical left (see above); content keeps the page direction */}
      <div dir="ltr" className="slider-viewport relative touch-pan-y overflow-clip px-page gap-x-gutter select-none">
        {count > 1 && <div aria-hidden="true" className="slide-sizer invisible w-slide aspect-[52/33.7] mobile:aspect-[4/5]" />}
        {slides.map((slide, i) => (
          <div
            key={i}
            dir={rtl ? "rtl" : "ltr"}
            role={slide.clone ? undefined : "group"}
            aria-roledescription={slide.clone ? undefined : "slide"}
            aria-label={slide.clone ? undefined : slideOf(slide.index + 1)}
            aria-hidden={slide.clone || undefined}
            inert={slide.clone || undefined}
            className={`slide w-slide aspect-[52/33.7] mobile:aspect-[4/5] ${count > 1 ? "absolute top-0 left-0" : "relative"}`}
          >
            <ProjectCard {...slide} />
          </div>
        ))}
      </div>
    </section>
  );
}

// A click grows the collection colour out of the card (§5.6); the project page starts on it.
function ProjectCard({ href, name, city, meta, price, image, alt, index, color }) {
  const { navigate } = useTransitionRouter();
  const onClick = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(href, { color, fromRect: event.currentTarget.getBoundingClientRect(), flat: true });
  };

  return (
    <TransitionLink
      href={href}
      onClick={onClick}
      draggable={false}
      data-cursor="card"
      className="group relative block size-full overflow-clip bg-stone text-plaster"
    >
      <div className="slide-img absolute inset-y-0 -start-[10%] -end-[10%]">
        <Image
          src={image}
          alt={alt}
          fill
          draggable={false}
          sizes="(max-width: 650px) 91vw, (max-width: 1024px) 80vw, 52vw"
          className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105"
        />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-charcoal/75 via-charcoal/10 to-charcoal/25" />

      <div className="absolute inset-0 flex flex-col justify-between p-overlay-pad">
        <div className="flex items-start justify-between text-nav">
          <span>{city}</span>
          <span lang="en">({pad(index + 1)})</span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-gutter">
          <div>
            <h3 className="font-display text-h3">{name}</h3>
            <p className="mt-[0.5em] text-nav opacity-80">{meta}</p>
          </div>
          <p className="tag-box shrink-0 text-nav">{price}</p>
        </div>
      </div>
    </TransitionLink>
  );
}

function SliderButton({ label, onClick, back = false }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-nav-btn place-items-center border border-charcoal/25 transition-colors duration-(--duration-hover) hover:bg-charcoal hover:text-plaster"
    >
      {/* Arrow points to the reading end (next) or start (back); mirrors in RTL */}
      <svg viewBox="0 0 20 20" aria-hidden="true" className={`size-[40%] ${back ? "-scale-x-100 rtl:scale-x-100" : "rtl:-scale-x-100"}`}>
        <path d="M2 10h15M11 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}
