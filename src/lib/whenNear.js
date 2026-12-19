// Run a setup only when its element gets close to the screen (TBT, §16).
// Setting up line splits and scroll animations for the whole page at once forced one layout per
// element in a single long task. Now: every call made during one React commit is batched, their
// positions are read together (one layout), and the ones on or near the screen run right away,
// still before the first paint (no flash of unsplit text). The rest wait for an
// IntersectionObserver that fires `ahead` viewport heights before they scroll in.
// ---- Tweakable value ----
export const AHEAD = 0.5; // viewport heights of lead before an element reaches the screen

const queue = [];
const observers = new Map(); // ahead -> IntersectionObserver
const pending = new Map(); // element -> run

const observerFor = (ahead) => {
  if (!observers.has(ahead)) {
    observers.set(
      ahead,
      new IntersectionObserver(
        (entries) => entries.forEach((e) => e.isIntersecting && pending.get(e.target)?.()),
        { rootMargin: `${ahead * 100}% 0px ${ahead * 100}% 0px` },
      ),
    );
  }
  return observers.get(ahead);
};

function flush() {
  const items = queue.splice(0).filter((item) => !item.done);
  const vh = window.innerHeight;
  // All reads first (one layout), then the setups (their own writes and reads).
  const near = items.map(({ el, ahead }) => {
    const r = el.getBoundingClientRect();
    return r.top < vh * (1 + ahead) && r.bottom > -vh * ahead;
  });
  items.forEach((item, i) => {
    if (near[i]) item.run();
    else {
      pending.set(item.el, item.run);
      observerFor(item.ahead).observe(item.el);
    }
  });
}

// whenNear(el, setup) → cancel. Call it inside useGSAP with a contextSafe setup, and return the
// cancel function from the useGSAP callback so an unmounted element never sets up.
export function whenNear(el, setup, ahead = AHEAD) {
  const item = { el, ahead, done: false };
  item.run = () => {
    if (item.done) return;
    item.cancel();
    setup();
  };
  item.cancel = () => {
    item.done = true;
    if (pending.get(el) === item.run) {
      pending.delete(el);
      observers.get(ahead)?.unobserve(el);
    }
  };
  if (!queue.length) queueMicrotask(flush);
  queue.push(item);
  return item.cancel;
}
