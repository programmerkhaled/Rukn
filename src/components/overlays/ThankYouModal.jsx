"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { gsap, useGSAP, EASES, prefersReducedMotion } from "@/lib/gsap";
import { useModal } from "@/lib/useModal";
import { RuknMark } from "@/components/brand/RuknMark";

// Thank-you dialog after the interest form (AGENTS.md §5.8). The card opens from its
// centre like the hero square (inset 50% → 0) and the RUKN corners settle around it.
// ---- Tweakable values ----
const OPEN = { duration: 0.8, ease: EASES.standard };
const CLOSE = { duration: 0.45, ease: "power2.in" };
const CORNERS = { duration: 0.9, ease: "power3.out", delay: 0.25, offset: 18 }; // px out → 0

// `data` stays set after closing so the copy remains while the card fades out.
export function ThankYouModal({ open, data, onClose }) {
  const t = useTranslations("Lead");
  const rootRef = useRef(null);
  const cardRef = useRef(null);

  useModal(open, cardRef, onClose);

  useGSAP(
    () => {
      const root = rootRef.current;
      const card = cardRef.current;
      const backdrop = root.querySelector(".thanks-backdrop");
      const corners = root.querySelectorAll(".thanks-corner");
      const reduce = prefersReducedMotion();
      gsap.killTweensOf([card, backdrop, corners]);

      if (open) {
        gsap.set(root, { visibility: "visible" });
        if (reduce) {
          gsap.fromTo([card, backdrop], { opacity: 0 }, { opacity: 1, duration: 0.3 });
          return;
        }
        gsap.set(card, { opacity: 1 });
        gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.5 });
        gsap.fromTo(card, { clipPath: "inset(50% 50% 50% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...OPEN });
        corners.forEach((corner) => {
          const [sx, sy] = corner.dataset.dir.split(",").map(Number);
          gsap.fromTo(
            corner,
            { x: sx * CORNERS.offset, y: sy * CORNERS.offset, opacity: 0 },
            { x: 0, y: 0, opacity: 1, ...CORNERS },
          );
        });
        return;
      }

      if (root.style.visibility !== "visible") return;
      const hide = () => gsap.set(root, { visibility: "hidden" });
      gsap.to([card, backdrop], { opacity: 0, ...(reduce ? { duration: 0.2 } : CLOSE), onComplete: hide });
    },
    { dependencies: [open], scope: rootRef },
  );

  return (
    <div ref={rootRef} className="invisible fixed inset-0 z-[82] grid place-items-center p-page">
      <div aria-hidden="true" onClick={onClose} className="thanks-backdrop absolute inset-0 bg-charcoal/55" />

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="thanks-title"
        aria-describedby="thanks-body"
        inert={!open}
        className="relative w-[min(100%,calc(36vw*var(--s)))] bg-plaster p-overlay-pad text-center text-charcoal mobile:w-full"
      >
        {/* The four RUKN corners frame the card (physical corners: the mark never mirrors) */}
        {[
          ["top-gutter left-gutter border-t border-l", "-1,-1"],
          ["top-gutter right-gutter border-t border-r", "1,-1"],
          ["bottom-gutter left-gutter border-b border-l", "-1,1"],
          ["bottom-gutter right-gutter border-b border-r", "1,1"],
        ].map(([pos, dir]) => (
          <span key={dir} data-dir={dir} aria-hidden="true" className={`thanks-corner absolute size-[1.4em] border-clay ${pos}`} />
        ))}

        <RuknMark className="mx-auto size-[2.4em] text-clay" />
        <h2 id="thanks-title" className="mt-gutter font-display text-h3">
          {data ? t("thanksTitle", { name: data.name.split(/\s+/)[0] }) : null}
        </h2>
        <p id="thanks-body" className="mx-auto mt-[0.8em] max-w-[32ch] text-body opacity-80">
          {data ? t(data.method === "whatsapp" ? "thanksWhatsapp" : "thanksCall") : null}
        </p>

        <div className="mt-gutter flex flex-wrap items-center justify-center gap-[0.8em] text-body">
          {data?.waUrl ? (
            <a href={data.waUrl} target="_blank" rel="noopener noreferrer" className="cta-btn bg-clay px-[1.6em] py-[0.9em] text-plaster">
              {t("openWhatsapp")}
            </a>
          ) : null}
          <button type="button" data-autofocus onClick={onClose} className="border border-charcoal/30 px-[1.6em] py-[0.9em]">
            {t("done")}
          </button>
        </div>
      </div>
    </div>
  );
}
