"use client";

import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { gsap, useGSAP, EASES, prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { isRTL } from "@/lib/rtl";
import { siteConfig } from "@/config/site";
import { useChrome } from "./ChromeProvider";
import { LocaleSwitch } from "./LocaleSwitch";

// Tweakable motion values (plan p.5)
const OPEN = { duration: 0.8, ease: EASES.standard };
const CLOSE = { duration: 0.6, ease: EASES.standard };
const BACKDROP = { in: 0.6, out: 0.45 };
const LINES = { delay: 0.25, stagger: 0.06 }; // line reveal values from AGENTS.md §5.1

const PAGES = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
];

const FOCUSABLE = "a[href], button:not([disabled])";

function ChatIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-[1em]">
      <path d="M2 2.5h12v8.5H6.5L3 14v-3H2z" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-[1em]">
      <path d="M1.5 3.5h13v9h-13z M1.5 3.5 8 9l6.5-5.5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

// Small clay card that grows out of the menu button (bottom end corner).
export function MenuPanel() {
  const t = useTranslations("Chrome");
  const locale = useLocale();
  const pathname = usePathname();
  const { menuOpen, setMenuOpen, menuButtonRef } = useChrome();

  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const backdropRef = useRef(null);
  const openedOnce = useRef(false);

  const close = () => setMenuOpen(false);

  // Motion: clip-path from the button rect to the full card, links rise line by line.
  useGSAP(
    () => {
      const panel = panelRef.current;
      const backdrop = backdropRef.current;
      const lines = panel.querySelectorAll("[data-menu-line]");
      const reduce = prefersReducedMotion();

      // Collapsed = only the area under the menu button (its bottom end corner).
      const collapsed = () => {
        const b = menuButtonRef.current?.getBoundingClientRect();
        const p = panel.getBoundingClientRect();
        const top = Math.max(0, p.height - (b?.height ?? 0));
        const side = Math.max(0, p.width - (b?.width ?? 0));
        return isRTL(locale) ? `inset(${top}px ${side}px 0px 0px)` : `inset(${top}px 0px 0px ${side}px)`;
      };

      if (menuOpen) {
        openedOnce.current = true;
        gsap.killTweensOf([panel, backdrop, lines]);
        gsap.set([panel, backdrop], { visibility: "visible" });

        if (reduce) {
          gsap.set(panel, { clipPath: "inset(0px 0px 0px 0px)" });
          gsap.fromTo([panel, backdrop], { opacity: 0 }, { opacity: 1, duration: 0.3 });
          return;
        }

        gsap.set(panel, { opacity: 1 });
        gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: BACKDROP.in, ease: "power2.out" });
        gsap.fromTo(panel, { clipPath: collapsed() }, { clipPath: "inset(0px 0px 0px 0px)", ...OPEN });
        gsap.fromTo(
          lines,
          { yPercent: 140, skewY: -1, clipPath: "inset(0% 0% 100% 0%)" },
          {
            yPercent: 0,
            skewY: 0,
            clipPath: "inset(-40% 0% -28% 0%)",
            duration: 0.8,
            ease: "power2.out",
            stagger: LINES.stagger,
            delay: LINES.delay,
          },
        );
        return;
      }

      if (!openedOnce.current) return; // first render: stay hidden, no close animation

      gsap.killTweensOf([panel, backdrop, lines]);
      const hide = () => gsap.set([panel, backdrop], { visibility: "hidden" });

      if (reduce) {
        gsap.to([panel, backdrop], { opacity: 0, duration: 0.2, onComplete: hide });
        return;
      }

      gsap.to(backdrop, { opacity: 0, duration: BACKDROP.out, ease: "power2.out" });
      gsap.to(panel, { clipPath: collapsed(), ...CLOSE, onComplete: hide });
    },
    { dependencies: [menuOpen, locale], scope: rootRef },
  );

  // Behaviour while open: focus trap, Esc, scroll lock.
  useEffect(() => {
    if (!menuOpen) return;

    const panel = panelRef.current;
    const button = menuButtonRef.current;
    const lenis = getLenis();
    const html = document.documentElement;

    lenis?.stop();
    if (!lenis) html.style.overflow = "hidden";
    panel.querySelector(FOCUSABLE)?.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        button?.focus({ preventScroll: true });
        return;
      }
      if (event.key !== "Tab") return;

      // Cycle manually: the close button sits after other footer controls in the DOM.
      event.preventDefault();
      const items = [...panel.querySelectorAll(FOCUSABLE), button].filter(Boolean);
      const index = items.indexOf(document.activeElement);
      const step = event.shiftKey ? -1 : 1;
      const next = index === -1 ? 0 : (index + step + items.length) % items.length;
      items[next].focus();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      lenis?.start();
      html.style.overflow = "";
    };
  }, [menuOpen, setMenuOpen, menuButtonRef]);

  const onBackdropClick = () => {
    close();
    menuButtonRef.current?.focus({ preventScroll: true });
  };

  return (
    <div ref={rootRef}>
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={onBackdropClick}
        className="invisible fixed inset-0 z-10 bg-sand-veil/70 opacity-0 pointer-events-auto"
      />

      <div
        ref={panelRef}
        id="menu-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t("menuTitle")}
        inert={!menuOpen}
        className="invisible fixed end-page bottom-gutter z-20 aspect-square w-menu overflow-hidden bg-clay text-plaster pointer-events-auto [--focus-color:var(--color-plaster)]"
      >
        <div className="pattern-najdi absolute inset-0 text-plaster opacity-[0.07]" aria-hidden="true" />

        <div className="relative flex h-full flex-col justify-between p-gutter">
          <div className="flex items-start justify-between gap-gutter">
            <nav aria-label={t("navLabel")}>
              <ul className="font-serif text-h3 leading-quote">
                {PAGES.map(({ key, href }) => (
                  <li key={key}>
                    <TransitionLink
                      href={href}
                      onClick={close}
                      aria-current={pathname === href ? "page" : undefined}
                      className="link-underline focus-corners inline-block"
                    >
                      <span data-menu-line className="inline-block">
                        {t(key)}
                      </span>
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>

            <LocaleSwitch variant="list" onNavigate={close} className="shrink-0 text-nav" />
          </div>

          {/* Bottom row keeps clear of the close button in the end corner */}
          <ul className="me-nav-btn flex flex-wrap gap-x-[1.2em] gap-y-1 text-nav">
            <li>
              <a
                href={`https://wa.me/${siteConfig.contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline focus-corners inline-flex items-center gap-[0.4em]"
              >
                <ChatIcon />
                {t("whatsapp")}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="link-underline focus-corners inline-flex items-center gap-[0.4em]"
              >
                <MailIcon />
                {t("email")}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
