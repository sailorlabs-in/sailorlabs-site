/** What a stretch of a project's page is about: the closed model, all of it open, one part, one step of its story, or nothing in particular. */
export type Beat = { show: 'closed' | 'whole' | 'rest' } | { show: 'part' | 'flow'; at: number };

interface Placed {
  at: readonly [number, number, number];
}

/** One step of a light along its way: which pipe, whether against it, and the part it comes to. */
export interface Hop {
  pipe: number;
  back: boolean;
  to: number;
}

/** How close together the parts stand before the model opens, as a share of their full distance. */
export const CLOSED = 0.72;
/** Room round the outermost parts, and round one on its own. */
const EDGE = 2.1;
const ALONE = 2.7;
const HALF = Math.tan((40 * Math.PI) / 360);

export interface Look {
  /** What the camera looks at, from the middle of the model. */
  x: number;
  y: number;
  z: number;
  away: number;
  yaw: number;
  pitch: number;
  /** How far open the model is. */
  spread: number;
  /** How far the picture is pushed off the middle of the screen, to leave room for the words. */
  right: number;
  up: number;
}

/**
 * Where the camera stands for one beat. The model gets the right side of a wide screen, and the top half of a tall one.
 * `top` is the share of the screen the header covers.
 */
function standAt(beat: Beat, parts: readonly Placed[], aspect: number, top: number): Look {
  const portrait = aspect < 0.9;
  const [wide, high] = portrait ? [0.94, 0.48 - top] : [0.44, 0.86 - top];
  const fit = (w: number, h: number) => Math.max(w / (2 * HALF * aspect * wide), h / (2 * HALF * high));
  const frame = { right: portrait ? 0 : 0.2, up: portrait ? 0.235 - top / 2 : -top / 2 };
  if (beat.show === 'part') {
    const [x, y, z] = parts[beat.at].at;
    return { ...frame, x, y, z, away: fit(ALONE, ALONE) + 0.4, yaw: beat.at % 2 ? -0.3 : 0.3, pitch: 0.12, spread: 1 };
  }
  const spread = beat.show === 'closed' || beat.show === 'rest' ? CLOSED : 1;
  const reach = (axis: 0 | 1) => parts.map((p) => p.at[axis]);
  const [l, r, b, t] = [Math.min(...reach(0)), Math.max(...reach(0)), Math.min(...reach(1)), Math.max(...reach(1))];
  const away = fit((r - l) * spread + EDGE, (t - b) * spread + EDGE) + 0.8;
  return { ...frame, x: ((l + r) / 2) * spread, y: ((b + t) / 2) * spread, z: 0, away: beat.show === 'rest' ? away * 1.35 : away, yaw: beat.show === 'flow' ? 0.1 : 0, pitch: beat.show === 'closed' ? 0.16 : 0.09, spread };
}

/** The same for anywhere between two beats. */
export function lookAt(route: number, beats: readonly Beat[], parts: readonly Placed[], aspect: number, top = 0): Look {
  const at = Math.min(beats.length - 1, Math.max(0, route));
  const i = Math.floor(at);
  const a = standAt(beats[i], parts, aspect, top);
  if (at === i) return a;
  const b = standAt(beats[i + 1], parts, aspect, top);
  const s = at - i;
  const k = s * s * (3 - 2 * s);
  for (const key of Object.keys(a) as (keyof Look)[]) a[key] += (b[key] - a[key]) * k;
  // It draws back a little on the way from one part to the next, so you see where you're going.
  a.away *= 1 + 0.18 * Math.sin(Math.PI * s);
  return a;
}

/** Seconds from one part to the next, and the pause before it sets off again. */
const HOP = 1.15;
const REST = 0.7;

/** Where the light is after so many seconds: which hop, how far along it, and whether it shows. */
export function hopAt(seconds: number, hops: number) {
  const s = seconds % (hops * HOP + REST);
  const hop = Math.min(hops - 1, Math.floor(s / HOP));
  const k = Math.min(1, s / HOP - hop);
  return { hop, k: k * k * (3 - 2 * k), show: Math.max(0, 1 - Math.max(0, s - hops * HOP) / (REST * 0.6)) };
}
