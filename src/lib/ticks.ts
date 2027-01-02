/** A stretch of the page that shows one thing. Scrolling about inside it changes nothing. */
export interface Spot {
  from: number;
  to: number;
  /** Seconds it takes to play through, for the part of the page that scrolling animates. */
  plays?: number;
  /** At least this many seconds to get past its near edge, where there's something to see on the way. */
  slow?: number;
}

/** Where one tick goes from here, or null if there's nothing further that way. */
export function spotAfter(spots: readonly Spot[], y: number, way: 1 | -1): { y: number; spot: Spot } | null {
  if (way > 0) {
    const spot = spots.find((s) => s.from > y + 2);
    return spot ? { y: spot.from, spot } : null;
  }
  const spot = spots.findLast((s) => s.to < y - 2 && !(s.from <= y && y <= s.to));
  return spot ? { y: spot.to, spot } : null;
}

/** Where to set off from. Crossing the rest of a spot shows nothing new, so the trip starts at its edge and none of it is spent waiting. */
export function edgeOf(spots: readonly Spot[], y: number, way: 1 | -1): number {
  const spot = spots.find((s) => s.from <= y + 2 && y - 2 <= s.to);
  return !spot || spot.plays ? y : way > 0 ? spot.to : spot.from;
}

/**
 * Tells one push from the next. A wheel clicks, but a trackpad sends a long tail of ever smaller
 * nudges after your fingers have left it, and those shouldn't count again.
 */
export function createPushes() {
  let last = -1e9;
  let before = 0;
  return (delta: number, time: number) => {
    const quiet = time - last > 160;
    const size = Math.abs(delta);
    const fresh = quiet || Math.sign(delta) !== Math.sign(before) || size > Math.abs(before) * 1.6 + 4;
    last = time;
    before = delta;
    return { fresh, click: size >= 90 };
  };
}

/** Soft at both ends. The camera eases along its own path as well, so anything steeper feels like a brake. */
const ease = (k: number) => 0.5 - Math.cos(Math.PI * k) / 2;
const TYPING = 'input, textarea, select, button, a, summary, [contenteditable], [role="radio"]';

/** Whether something under the pointer has scrolling of its own left to do, like a long message in the form. */
function scrollsItself(from: EventTarget | null, delta: number) {
  for (let el = from instanceof Element ? from : null; el && el !== document.body; el = el.parentElement) {
    const room = el.scrollHeight - el.clientHeight;
    if (room < 2 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
    if (delta > 0 ? el.scrollTop < room - 1 : el.scrollTop > 1) return true;
  }
  return false;
}

/** One tick of the wheel, one section. Fingers, the scrollbar and the arrow keys work as they always do. While `busy`, ticks count for nothing. */
export function scrollByTicks(spotsNow: () => Spot[], on: () => boolean, busy: () => boolean = () => false) {
  const push = createPushes();
  let frame = 0;
  let began = 0;
  let long = 0;
  let playing = false;
  let target = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    playing = false;
  };

  function glide(from: number, to: number, seconds: number, curve: (k: number) => number, then?: () => void) {
    cancelAnimationFrame(frame);
    target = to;
    long = seconds * 1000;
    began = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - began) / long));
      window.scrollTo({ top: from + (to - from) * curve(k), behavior: 'instant' });
      if (k < 1) frame = requestAnimationFrame(step);
      else {
        frame = 0;
        then?.();
      }
    };
    frame = requestAnimationFrame(step);
  }

  function go(way: 1 | -1) {
    // Another tick on the way there counts from where it was going.
    const here = frame && !playing ? target : window.scrollY;
    const spots = spotsNow();
    const next = spotAfter(spots, here, way);
    if (!next) return;
    const from = frame && !playing ? window.scrollY : edgeOf(spots, here, way);
    playing = false;
    const screens = Math.abs(next.y - from) / window.innerHeight;
    // The way is the same in both directions, and it belongs to the spot at its far end.
    const slow = (way > 0 ? next.spot : spots.find((s) => s.from > next.y + 2))?.slow ?? 0;
    glide(from, next.y, Math.max(slow, Math.min(2.2, 1 + screens * 0.4)), ease, () => {
      const { plays, to } = next.spot;
      if (way < 0 || !plays) return;
      playing = true;
      glide(next.y, to, plays, (k) => k, () => void (playing = false));
    });
  }

  const onWheel = (e: WheelEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.shiftKey || !on() || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    const delta = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1);
    if (scrollsItself(e.target, delta)) return;
    e.preventDefault();
    if (busy()) return;
    const { fresh, click } = push(delta, e.timeStamp);
    const moving = frame !== 0 && !playing;
    // On the way somewhere, only a new push counts, and not before it's well under way.
    if (moving ? fresh && performance.now() - began > long * 0.5 : fresh || click) go(delta > 0 ? 1 : -1);
  };
  const onKey = (e: KeyboardEvent) => {
    const page = e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1 : e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) ? -1 : 0;
    if (page && on() && !e.defaultPrevented && !e.ctrlKey && !e.altKey && !e.metaKey && !(e.target instanceof Element && e.target.closest(TYPING))) {
      e.preventDefault();
      if (!busy()) go(page);
    } else if (!page) stop();
  };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKey);
  window.addEventListener('pointerdown', stop);
  window.addEventListener('touchstart', stop, { passive: true });
  return {
    stop,
    dispose() {
      stop();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('touchstart', stop);
    },
  };
}
export type Ticks = ReturnType<typeof scrollByTicks>;
