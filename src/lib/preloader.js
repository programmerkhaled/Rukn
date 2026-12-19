// Preloader hand-off (AGENTS.md §5.3). The hero (section 3) listens to know when to enter
// and gives the square its final place through [data-hero-media].

export const PRELOADER_KEY = "rukn-preloaded"; // sessionStorage flag: first visit only
export const SKIP_CLASS = "rukn-preloaded"; // set on <html> by the gate script
export const PRELOADER_EVENT = "rukn:preloader"; // detail.phase: "exit" | "done"
export const HERO_TARGET = "[data-hero-media]";

// Runs in <head> before first paint: hide the overlay on repeat visits.
export const gateScript = `try{if(sessionStorage.getItem("${PRELOADER_KEY}"))document.documentElement.classList.add("${SKIP_CLASS}")}catch(e){}`;

// True on repeat visits. The class can be dropped after load: switching language remounts the
// [locale] layout and React resets <html className>. The session flag survives that, so it is read
// too, and the class is put back for the CSS that hides the overlay.
export function isPreloaded() {
  const html = document.documentElement;
  if (html.classList.contains(SKIP_CLASS)) return true;
  try {
    if (!sessionStorage.getItem(PRELOADER_KEY)) return false;
  } catch {
    return false;
  }
  html.classList.add(SKIP_CLASS);
  return true;
}

let phase = "idle"; // "idle" | "running" | "exit" | "done"

export const getPreloaderPhase = () => phase;

export function setPreloaderPhase(next) {
  phase = next;
  if (next === "done") {
    try {
      sessionStorage.setItem(PRELOADER_KEY, "1");
    } catch {
      // storage blocked: the preloader simply shows again next time
    }
    document.documentElement.classList.add(SKIP_CLASS);
  }
  if (next === "exit" || next === "done") {
    window.dispatchEvent(new CustomEvent(PRELOADER_EVENT, { detail: { phase: next } }));
  }
}

// True when this visit shows no preloader (repeat visit, or already finished).
export const preloaderSkipped = () =>
  typeof document !== "undefined" && isPreloaded() && phase !== "exit";
