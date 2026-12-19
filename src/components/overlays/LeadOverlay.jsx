"use client";

import { useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { gsap, useGSAP, EASES, prefersReducedMotion } from "@/lib/gsap";
import { isRTL } from "@/lib/rtl";
import { useModal } from "@/lib/useModal";
import { useChrome } from "@/components/chrome/ChromeProvider";
import { LeadForm } from "./LeadForm";
import { ThankYouModal } from "./ThankYouModal";

// Interest form (AGENTS.md §5.8): a side panel from the reading end (left in RTL),
// 0.8s rukn-standard over a dimmed page. Demo only: nothing is sent to a server.
// The form itself is <LeadForm>; after sending, the panel closes and the thank-you dialog opens.
// ---- Tweakable values ----
const OPEN = { duration: 0.8, ease: EASES.standard };
const CLOSE = { duration: 0.6, ease: EASES.standard };
const ITEMS = { delay: 0.25, stagger: 0.05, duration: 0.7, ease: "power3.out" };
const ITEM_RISE = 24; // px
export function LeadOverlay() {
  const t = useTranslations("Lead");
  const locale = useLocale();
  const { lead, closeLead, thanks, showThanks, closeThanks } = useChrome();
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const openedOnce = useRef(false);

  useModal(lead.open, panelRef, closeLead);

  const onSubmitted = (data) => {
    closeLead();
    showThanks(data);
  };

  useGSAP(
    () => {
      const panel = panelRef.current;
      const backdrop = rootRef.current.querySelector(".lead-backdrop");
      const items = panel.querySelectorAll("[data-lead-item]");
      const from = isRTL(locale) ? -100 : 100; // in from the reading end
      const reduce = prefersReducedMotion();
      gsap.killTweensOf([panel, backdrop, items]);

      if (lead.open) {
        openedOnce.current = true;
        gsap.set([panel, backdrop], { visibility: "visible" });
        if (reduce) {
          gsap.set(panel, { xPercent: 0 });
          gsap.fromTo([panel, backdrop], { opacity: 0 }, { opacity: 1, duration: 0.3 });
          return;
        }
        gsap.set(panel, { opacity: 1 });
        gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: OPEN.duration, ease: "power2.out" });
        gsap.fromTo(panel, { xPercent: from }, { xPercent: 0, ...OPEN });
        gsap.fromTo(items, { y: ITEM_RISE, opacity: 0 }, { y: 0, opacity: 1, ...ITEMS });
        return;
      }

      if (!openedOnce.current) return;
      const hide = () => gsap.set([panel, backdrop], { visibility: "hidden" });
      if (reduce) {
        gsap.to([panel, backdrop], { opacity: 0, duration: 0.2, onComplete: hide });
        return;
      }
      gsap.to(backdrop, { opacity: 0, duration: CLOSE.duration, ease: "power2.out" });
      gsap.to(panel, { xPercent: from, ...CLOSE, onComplete: hide });
    },
    { dependencies: [lead.open, locale], scope: rootRef },
  );

  return (
    <div ref={rootRef}>
      <div aria-hidden="true" onClick={closeLead} className="lead-backdrop invisible fixed inset-0 z-[80] bg-charcoal/45 opacity-0" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-title"
        inert={!lead.open}
        data-lenis-prevent
        className="lead-panel invisible fixed inset-y-0 end-0 z-[81] flex w-overlay flex-col overflow-y-auto bg-plaster p-overlay-pad text-charcoal mobile:w-full"
      >
        <div data-lead-item className="flex items-center justify-between gap-gutter text-nav">
          <p className="flex items-center gap-[0.6em]">
            <span aria-hidden="true" className="h-px w-[2em] bg-stone" />
            {t("label")}
          </p>
          <button type="button" onClick={closeLead} className="link-underline inline-flex items-center gap-[0.5em]">
            {t("close")}
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-[0.9em]">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </div>

        <h2 id="lead-title" data-lead-item className="mt-[0.5em] font-display text-h3">
          {t("title")}
        </h2>
        <p data-lead-item className="mt-[0.5em] text-body opacity-80">
          {t("intro")}
        </p>

        <LeadForm idPrefix="lead" preset={lead.preset} autoFocus onSubmitted={onSubmitted} className="mt-[1.2em] flex-1" />
      </div>

      {/* Shared: the contact page form opens it too */}
      <ThankYouModal open={thanks.open} data={thanks.data} onClose={closeThanks} />
    </div>
  );
}
