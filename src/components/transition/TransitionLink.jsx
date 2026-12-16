"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { useTransitionRouter } from "./TransitionProvider";

// A locale-aware Link that plays the leave transition before navigating.
// New-tab clicks (modifier keys, middle button) and same-page links behave as usual.
export function TransitionLink({ href, onClick, transition, ...rest }) {
  const { navigate } = useTransitionRouter();
  const pathname = usePathname();

  const handleClick = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (href === pathname) return;
    event.preventDefault();
    navigate(href, transition);
  };

  return <Link href={href} onClick={handleClick} {...rest} />;
}
