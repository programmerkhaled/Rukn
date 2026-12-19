import { ImageResponse } from "next/og";

// Open Graph cards (1200×630), drawn with next/og: the page's colour, the mark and wordmark,
// a big title, a line under it, the price tag, and the Najdi terraces along the bottom edge.
// next/og shapes Arabic letters but has no bidi: Arabic lines are laid out word by word
// in a reversed row (RtlLine), so words read right to left.
// ---- Tweakable values ----
export const OG_SIZE = { width: 1200, height: 630 };
const PAD = 72;
const TITLE_SIZE = { ar: 104, en: 84 };
const PLASTER = "#F2EDE4";
const SAFFRON = "#C79A5B";
// Brand colours (globals.css): page backgrounds by collection, clay for the rest.
export const OG_COLORS = { seafront: "#1E3A47", oasis: "#3D5A3C", city: "#8E4A2C", rare: "#221A16", clay: "#8E4A2C" };
export const ogColor = (collection) => OG_COLORS[collection.bg.replace(/^bg-/, "")];

// Fonts from Google Fonts as full TTF files (next/og reads TTF/OTF, not woff2), fetched once
// per build. Not text-subset: two subset Arabic fonts in one card crash next/og's shaping.
const fontCache = new Map();
function loadFont(family, weight) {
  const key = `${family}:${weight}`;
  if (!fontCache.has(key)) {
    const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}`;
    const load = fetch(url)
      .then((res) => res.text())
      .then((css) => {
        const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
        if (!src) throw new Error(`OG font not found: ${key}`);
        return fetch(src).then((res) => res.arrayBuffer());
      });
    load.catch(() => fontCache.delete(key)); // retry on the next card after a network error
    fontCache.set(key, load);
  }
  return fontCache.get(key);
}

// One line of Arabic: each word a box, the row reversed (no bidi in next/og). Runs of
// Latin words (a phone number, an email) stay together as one box, read left to right.
const ARABIC = /[\u0600-\u06FF]/;
const ARABIC_RUN = /([\u0600-\u06FF]+)/;
const BIDI_MARKS = /[\u200E\u200F\u061C\u202A-\u202E\u2066-\u2069]/g; // Intl adds these to Arabic currency
// An Arabic word broken by punctuation ("\u0631.\u0633") comes out in reversed pieces: pre-reverse them.
const fixWord = (word) => (ARABIC.test(word) && !/^[\u0600-\u06FF]+$/.test(word) ? word.split(ARABIC_RUN).filter(Boolean).reverse().join("") : word);
const rtlChunks = (text) =>
  text
    .replace(BIDI_MARKS, "")
    .split(/\s+/)
    .filter(Boolean)
    .reduce((chunks, word) => {
      const last = chunks.at(-1);
      if (last && !ARABIC.test(word) && !ARABIC.test(last)) chunks[chunks.length - 1] = `${last} ${word}`;
      else chunks.push(fixWord(word));
      return chunks;
    }, []);

function RtlLine({ text, style }) {
  // Moderate gap: next/og measures Arabic words unjoined (wider than drawn), so long joined words
  // already carry extra space while short ones (من) carry almost none.
  return (
    <div style={{ display: "flex", flexDirection: "row-reverse", flexWrap: "wrap", columnGap: "0.3em", ...style, justifyContent: "flex-start" }}>
      {rtlChunks(text).map((chunk, i) => (
        <span key={i}>{chunk}</span>
      ))}
    </div>
  );
}

function Line({ rtl, text, style }) {
  return rtl ? <RtlLine text={text} style={style} /> : <div style={{ display: "flex", ...style }}>{text}</div>;
}

const najdi = (stroke) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="72" viewBox="0 0 64 72" fill="none" stroke="${stroke}" stroke-width="1.3"><path d="M0 40H6V32H14V24H22V16H30V8H34V16H42V24H50V32H58V40H64"/><path d="M24 64L32 52L40 64Z M8 64L12 58L16 64Z M48 64L52 58L56 64Z"/><path d="M0 44H64" stroke-width="0.8"/></svg>`,
  ).toString("base64")}`;

export async function ogImage({ locale, title, subtitle, eyebrow, tag, color = OG_COLORS.clay }) {
  const rtl = locale === "ar";
  const wordmark = rtl ? "رُكن" : "RUKN";
  const [display, body] = await Promise.all([rtl ? loadFont("Alexandria", 600) : loadFont("Unbounded", 500), loadFont("Readex Pro", 400)]);
  const row = rtl ? "row-reverse" : "row";
  const align = rtl ? "flex-end" : "flex-start";

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: color, color: PLASTER, padding: PAD, fontFamily: "Body" }}>
        {/* Top: mark + wordmark (start), eyebrow (end) */}
        <div style={{ display: "flex", flexDirection: row, justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: row, alignItems: "center", gap: 16 }}>
            <svg width="40" height="40" viewBox="0 0 26 26" fill="none">
              <path d="M3 23V3H23" stroke={PLASTER} strokeWidth="4.2" />
              <rect x="11" y="11" width="6" height="6" fill={SAFFRON} />
            </svg>
            <div style={{ display: "flex", fontFamily: "Display", fontSize: rtl ? 40 : 30, ...(rtl ? {} : { letterSpacing: "0.2em" }) }}>{wordmark}</div>
          </div>
          {eyebrow ? <Line rtl={rtl} text={eyebrow} style={{ fontSize: 26, opacity: 0.75 }} /> : null}
        </div>

        {/* Title + subtitle */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: align, marginTop: "auto" }}>
          <Line
            rtl={rtl}
            text={title}
            style={{ fontFamily: "Display", fontSize: TITLE_SIZE[locale], lineHeight: rtl ? 1.35 : 1.05, ...(rtl ? {} : { letterSpacing: "-0.02em" }), justifyContent: align }}
          />
          {subtitle ? <Line rtl={rtl} text={subtitle} style={{ marginTop: 18, fontSize: 32, opacity: 0.85, maxWidth: 900, justifyContent: align }} /> : null}
        </div>

        {/* Bottom: price tag */}
        <div style={{ display: "flex", flexDirection: row, alignItems: "center", marginTop: 40, marginBottom: 36 }}>
          {tag ? <Line rtl={rtl} text={tag} style={{ fontSize: 26, border: `1.5px solid ${PLASTER}`, padding: "10px 22px" }} /> : null}
        </div>

        {/* Najdi terraces along the bottom edge */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 72,
            opacity: 0.22,
            backgroundImage: `url(${najdi(PLASTER)})`,
            backgroundRepeat: "repeat-x",
            backgroundSize: "64px 72px",
          }}
        />
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Display", data: display, weight: rtl ? 600 : 500, style: "normal" },
        { name: "Body", data: body, weight: 400, style: "normal" },
      ],
    },
  );
}

export const ogMeta = (alt) => [{ id: "card", alt, size: OG_SIZE, contentType: "image/png" }];
