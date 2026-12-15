import { Alexandria, Unbounded, Readex_Pro, Markazi_Text } from "next/font/google";

// Display (عربي): Alexandria — بيمسك الحروف العربية بعد Unbounded
export const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  variable: "--font-alexandria",
  display: "swap",
});

// Display (إنجليزي وأرقام): Unbounded — بديل Monument Extended
export const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
  display: "swap",
  // No Arial-based "Unbounded Fallback": Arial has Arabic glyphs and would win over Alexandria.
  adjustFontFallback: false,
});

// Body: Readex Pro — عربي وإنجليزي بنفس العائلة
export const readex = Readex_Pro({
  subsets: ["arabic", "latin"],
  variable: "--font-readex",
  display: "swap",
});

// Serif للاقتباسات فقط — بدون preload عشان ما يثقل أول تحميل
export const markazi = Markazi_Text({
  subsets: ["arabic", "latin"],
  variable: "--font-markazi",
  display: "swap",
  preload: false,
});

export const fontVariables = [alexandria, unbounded, readex, markazi]
  .map((font) => font.variable)
  .join(" ");
