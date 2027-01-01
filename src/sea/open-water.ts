import type { Pose } from './journey';

/** A piece of land seen from above, out to where the water gets deep. */
export interface Shore {
  x: number;
  z: number;
  r: number;
}
type Spot = { x: number; z: number };

const { asin, abs, atan2, hypot, max, min, random, tan, PI } = Math;
/** Half the height of the picture, a metre away. */
const VIEW = tan(PI / 9);

/** Where the coast stands. The seal's rock is close to the camera, and the islands are far out. */
export function coastAt(portrait: boolean, aspect: number): { land: Shore; islets: Shore; rocks: Shore } {
  if (portrait) return { land: { x: 7.2, z: -74, r: 11 }, islets: { x: -11.5, z: -92, r: 6 }, rocks: { x: -1.25, z: 6, r: 3 } };
  const wide = min(1.15, aspect / 1.6);
  return { land: { x: 25 * wide, z: -50, r: 11 }, islets: { x: 7.6 * wide, z: -68, r: 6 }, rocks: { x: -0.45 * wide, z: 5.3, r: 3 } };
}

/** Open water between a place and the nearest land, in metres. */
export const offshore = (x: number, z: number, shores: readonly Shore[]) => min(...shores.map((s) => hypot(x - s.x, z - s.z) - s.r));

/** How far to the side of any land something looks from here, in radians. Less than nothing means it's in line with some. */
export const besideLand = (x: number, z: number, half: number, eye: Spot, shores: readonly Shore[]) =>
  min(
    ...shores.map((s) => {
      const far = hypot(s.x - eye.x, s.z - eye.z);
      return abs(atan2(x - eye.x, eye.z - z) - atan2(s.x - eye.x, eye.z - s.z)) - asin(min(1, s.r / far)) - asin(min(1, half / hypot(x - eye.x, z - eye.z)));
    }),
  );

const between = (from: number, to: number) => from + (to - from) * random();

/** Out of many places, the first with all the room it needs. `room` says how much is to spare, and failing that the best one wins. */
function search<T>(make: () => T, room: (at: T) => number): T {
  let best = make();
  let most = room(best);
  for (let go = 0; go < 1500 && most < 0; go++) {
    const at = make();
    const spare = room(at);
    if (spare > most) [best, most] = [at, spare];
  }
  return best;
}

/** A part of the picture, from -1 to 1 across and up. */
export interface Box {
  left: number;
  right: number;
  low: number;
  high: number;
}

export interface Leap {
  /** Halfway through the jump. */
  x: number;
  z: number;
  /** How far it carries them: to the left, or to the right when it's less than nothing. */
  across: number;
  /** And towards you. */
  nearer: number;
  /** How far out of the water they come. */
  high: number;
}

/** How much deep water dolphins want round a jump. */
export const DOLPHIN_ROOM = 18;
/** How far the line of a jump keeps from the middle of a boat. */
export const BOAT_ROOM = 6;

/** How high in the picture something is, from -1 to 1. */
const upAt = (y: number, away: number, eye: Pose) => tan(atan2(y - eye.y, away) - eye.pitch) / VIEW;

/**
 * How much water shows between the top of something and the shore behind it, for whichever island it's in line with.
 * A splash right in front of a beach looks as if it were on it, however far away the beach really is.
 */
export const belowShore = (x: number, z: number, half: number, top: number, eye: Pose, shores: readonly Shore[]) =>
  min(1, ...shores.filter((s) => besideLand(x, z, half, eye, [s]) < 0).map((s) => upAt(0, hypot(s.x - eye.x, s.z - eye.z) - s.r, eye) - top));

/** What a jump covers of the picture, from the first splash to the last. */
export function seenAt({ x, z, across, nearer, high }: Leap, eye: Pose, aspect: number): Box {
  const away = eye.z - z - abs(nearer) / 2;
  const up = (y: number) => upAt(y, away, eye);
  const [half, wide] = [abs(across) / 2 + 1.1, away * VIEW * aspect];
  return { left: (x - eye.x - half) / wide, right: (x - eye.x + half) / wide, low: up(-0.3), high: up(high + 0.45) };
}

/** How far apart two boxes are. Less than nothing means they overlap. */
const apart = (a: Box, b: Box) => max(a.left - b.right, b.left - a.right, a.low - b.high, b.low - a.high);

/**
 * Somewhere new for the dolphins to jump: in deep water, clear of the boats and the words, and not where they just were.
 * They stay low, so that from where you are there's always water between them and the islands.
 */
export function leapAt(portrait: boolean, aspect: number, eye: Pose, boats: readonly Spot[], words: readonly Box[], last: Leap | null): Leap {
  const { land, islets, rocks } = coastAt(portrait, aspect);
  return search(
    () => {
      const away = between(portrait ? 22 : 18, portrait ? 36 : 31);
      // On a wide screen, half of them are tried below the words, where only a low jump fits.
      const below = !portrait && random() < 0.5;
      return {
        x: eye.x + between(portrait ? -0.6 : below ? -0.35 : 0, portrait ? 0.6 : below ? 0.25 : 0.95) * VIEW * aspect * away,
        z: eye.z - away,
        across: between(4.6, 6.6) * (random() < 0.5 ? -1 : 1),
        nearer: between(-2, 2),
        high: below ? between(0.45, 0.9) : between(0.6, eye.y - 0.5),
      };
    },
    (leap) => {
      const seen = seenAt(leap, eye, aspect);
      return min(
        offshore(leap.x, leap.z, [land, islets]) - DOLPHIN_ROOM,
        offshore(leap.x, leap.z, [rocks]) - 6,
        ...boats.map((b) => hypot(max(0, abs(b.x - leap.x) - abs(leap.across) / 2), b.z - leap.z) - BOAT_ROOM),
        // At least half of it out from behind a boat, or nobody would see it. On a phone they look over the top, so only the sail is in the way.
        ...boats.map((b) => {
          const [at, far] = [(b.x - eye.x) / (eye.z - b.z) / (VIEW * aspect), (portrait ? 0.7 : 2.6) / (eye.z - b.z) / (VIEW * aspect)];
          const hidden = max(0, min(seen.right, at + far) - max(seen.left, at - far));
          return 20 * (0.5 - hidden / (seen.right - seen.left));
        }),
        20 * belowShore(leap.x, leap.z, 1.5, seen.high, eye, [land, islets]),
        ...words.map((w) => 20 * (apart(seen, w) - 0.02)),
        last ? hypot(leap.x - last.x, leap.z - last.z) - 4 : 1,
      );
    },
  );
}

export interface Dive {
  x: number;
  z: number;
  size: number;
  /** Which way it swims as it goes down: out to sea, so you see the pale side of its tail. */
  yaw: number;
}

/** How much deep water a whale needs on every side, its own length and plenty more. */
export const WHALE_ROOM = 18;
/** How wide its tail is, and how high it stands at most, for each unit of size. */
const TAIL = 2.76;
const TAIL_HIGH = 2;

/** Somewhere for a whale to dive: far out in deep water. On a wide screen it's never in line with land either, so it can't look as if it came up on a beach. */
export function diveAt(portrait: boolean, aspect: number, eye: Pose, words: readonly Box[], last: Dive | null): Dive {
  const { land, islets } = coastAt(portrait, aspect);
  const size = portrait ? 1.25 : 3.2;
  const edge = VIEW * aspect;
  const tail = (size * TAIL) / 2;
  return search(
    () => {
      // A phone has land right across the view, so there the whale keeps well this side of it, and lower than its shore.
      const away = portrait ? between(34, 40) : between(96, 112);
      const at = portrait ? between(-0.6, 0.6) : between(-0.1, 0.5);
      return { x: eye.x + at * edge * away, z: eye.z - away, size, yaw: PI + between(-0.45, 0.45) };
    },
    ({ x, z }) =>
      min(
        offshore(x, z, [land, islets]) - (portrait ? WHALE_ROOM * 1.2 : WHALE_ROOM),
        portrait ? 20 * belowShore(x, z, tail, upAt(size * TAIL_HIGH, eye.z - z, eye), eye, [land, islets]) : 200 * besideLand(x, z, tail, eye, [land, islets]),
        // The form would hide it. On a phone that has scrolled away by then.
        ...(portrait ? [] : words.map((w) => 20 * (max(w.left - (x - eye.x + tail) / (eye.z - z) / edge, (x - eye.x - tail) / (eye.z - z) / edge - w.right) - 0.01))),
        last ? hypot(x - last.x, z - last.z) - 1.5 : 1,
      ),
  );
}
