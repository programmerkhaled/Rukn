"use client";

import { useEffect, useEffectEvent } from "react";
import { getLenis } from "@/lib/lenis";

// Modal behaviour for overlays (AGENTS.md §5.8): focus moves in and is trapped,
// Esc closes, the page behind stops scrolling (Lenis stop), focus returns on close.
const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

// Tab order inside the dialog: visible controls; a radio group counts once (its checked radio).
const tabbables = (root) =>
  [...root.querySelectorAll(FOCUSABLE)].filter((el) => {
    if (!el.checkVisibility()) return false;
    if (el.type !== "radio") return true;
    const group = root.querySelectorAll(`input[type=radio][name="${el.name}"]`);
    const checked = [...group].find((r) => r.checked) ?? group[0];
    return el === checked;
  });

export function useModal(open, ref, onClose) {
  const close = useEffectEvent(() => onClose());

  useEffect(() => {
    if (!open) return;
    const root = ref.current;
    const previous = document.activeElement;
    const lenis = getLenis();
    const html = document.documentElement;

    lenis?.stop();
    if (!lenis) html.style.overflow = "hidden";
    (root.querySelector("[data-autofocus]") ?? tabbables(root)[0])?.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const items = tabbables(root);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = root.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      lenis?.start();
      html.style.overflow = "";
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open, ref]);
}
