import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

// Named eases (AGENTS.md §5.0). Keep in sync with the --ease-* tokens in globals.css.
export const EASES = {
  standard: "rukn-standard", // cubic-bezier(.7,.6,0,1) — overlays, menus, CTAs
  wipe: "rukn-wipe", // cubic-bezier(.73,.15,.17,.99) — preloader background wipe
  slider: "rukn-slider", // cubic-bezier(.31,.04,0,.99) — projects slider
};

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase, useGSAP);

  CustomEase.create(EASES.standard, ".7,.6,0,1");
  CustomEase.create(EASES.wipe, ".73,.15,.17,.99");
  CustomEase.create(EASES.slider, ".31,.04,0,.99");
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, Flip, CustomEase, useGSAP };
