// Justify Arabic without widening the gaps between words: kashida (tatweel "ـ") stretches
// one join per word, the traditional way to justify Arabic. Works on one visual line that
// sits in its own block (e.g. a SplitText line). Latin has no kashida: it stays start-aligned
// (letter-spacing a wide display face like Unbounded to fill a line looked stretched).

const TATWEEL = "ـ";
const MAX_PER_WORD = 8; // longest kashida in one word, in tatweels
// Letters that join the letter after them (dual-joining).
const JOINS_NEXT = new Set("بتثجحخسشصضطظعغفقكلمنهيئى");
const LETTER = /[ؠ-ي]/;
const MARK = /[ً-ٰٟ]/; // harakat, shadda…: the tatweel goes after them
const ALEF = new Set("اأإآ");

const textNodes = (el) => {
  const nodes = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) nodes.push(walker.currentNode);
  return nodes;
};

const contentWidth = (el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().width;
};

// Places in a string where a tatweel may go: after a letter that joins the next letter.
// Never inside lam-alef (it would break the ligature) or before a hamza on the line.
function kashidaSlots(text) {
  const slots = [];
  let word = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (/\s/.test(c)) {
      word++;
      continue;
    }
    if (!JOINS_NEXT.has(c)) continue;
    let j = i + 1;
    while (j < text.length && MARK.test(text[j])) j++;
    const next = text[j];
    if (!next || !LETTER.test(next) || next === "ء") continue;
    if (c === "ل" && ALEF.has(next)) continue;
    slots.push({ pos: j, word });
  }
  return slots;
}

// One kashida per word, at its last join (the classical spot, before the final letter), and
// it grows a tatweel at a time, word after word, longest words first (this is the fill order).
function kashidaOrder(slots, rounds = MAX_PER_WORD) {
  const words = new Map();
  slots.forEach((slot) => {
    const w = words.get(slot.key);
    words.set(slot.key, { slot, joins: (w?.joins ?? 0) + 1 }); // later slots overwrite: keeps the last
  });
  const list = [...words.values()].sort((a, b) => b.joins - a.joins).map((w) => w.slot);
  const order = [];
  for (let r = 0; r < rounds; r++) order.push(...list);
  return order;
}

export function justifyArabicLine(line, target = line.clientWidth) {
  const nodes = textNodes(line);
  const originals = nodes.map((n) => n.data);
  const slots = nodes.flatMap((n, ni) => kashidaSlots(n.data).map((s) => ({ ...s, node: ni, key: `${ni}:${s.word}` })));
  if (!slots.length) return;

  const counts = new Map();
  const apply = () =>
    nodes.forEach((node, ni) => {
      let text = originals[ni];
      slots
        .filter((s) => s.node === ni && counts.get(s))
        .sort((a, b) => b.pos - a.pos)
        .forEach((s) => {
          text = text.slice(0, s.pos) + TATWEEL.repeat(counts.get(s)) + text.slice(s.pos);
        });
      node.data = text;
    });

  // A tatweel is one fixed glyph: measure it once on its own (inside a word the first one
  // also undoes the pair kerning, so it reads wider), estimate the count, then top up and
  // step back with a few measures per line instead of one per tatweel.
  const order = kashidaOrder(slots);
  const base = contentWidth(line);
  if (base >= target) return;
  const probe = document.createElement("span");
  probe.textContent = TATWEEL.repeat(10);
  line.append(probe);
  const tatweel = probe.getBoundingClientRect().width / 10;
  probe.remove();
  if (!(tatweel > 0)) return;

  let n = Math.min(order.length, Math.floor((target - base) / tatweel));
  const place = () => {
    counts.clear();
    order.slice(0, n).forEach((slot) => counts.set(slot, (counts.get(slot) ?? 0) + 1));
    apply();
    return contentWidth(line);
  };
  let width = place();
  while (width > target && n > 0) {
    n--;
    width = place();
  }
  while (n < order.length && width + tatweel <= target) {
    n++;
    width = place();
    if (width > target) {
      n--;
      place();
      break;
    }
  }
}

// Justify every Arabic line but the last. Lines must not wrap while measured (nowrap).
export function justifyLines(lines, lang) {
  if (!lang?.startsWith("ar")) return;
  lines.forEach((line, i) => {
    line.style.whiteSpace = "nowrap";
    if (i === lines.length - 1) return;
    // Measure the natural width: a CSS text-align-last: justify would already fill the line.
    line.style.textAlignLast = "start";
    justifyArabicLine(line);
    line.style.textAlignLast = ""; // the CSS rule then absorbs the last sub-kashida pixels
  });
}
