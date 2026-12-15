import Link from "next/link";

// الرمز: زاوية (حجر الزاوية) + مربع. ما بينعكس بالـ RTL لأنه شعار.
export function RuknMark({ size = 26, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 23V3H23" stroke="currentColor" strokeWidth="4.2" />
      <rect x="11" y="11" width="6" height="6" fill="currentColor" />
    </svg>
  );
}

export function RuknLogo({ locale = "ar", className = "" }) {
  const isAr = locale === "ar";

  return (
    <Link
      href={`/${locale}`}
      aria-label={isAr ? "ركن — الرئيسية" : "RUKN — Home"}
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <RuknMark size={isAr ? 22 : 18} />
      {isAr ? (
        <span className="font-display text-xl font-extrabold leading-none">رُكن</span>
      ) : (
        <span lang="en" className="font-display text-sm font-semibold uppercase leading-none tracking-brand">
          Rukn
        </span>
      )}
    </Link>
  );
}
