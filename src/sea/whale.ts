import type { Pose } from './journey';

/** Where the whale is, and which way it swims. */
export interface Swim {
  x: number;
  y: number;
  z: number;
  /** Along x and z, one long. */
  ahead: [x: number, z: number];
}

const { cos, exp, hypot, max, min, sin } = Math;

/** The round it swims, as seen from the message's stop: how far across and back it goes. In front of the city, and above its roofs. */
const ACROSS = 14;
const BACK = 4.5;
const MIDDLE = { x: 3, z: -8 };
/** Radians a second, which is about two metres: slow, for something this big. */
const PACE = 0.125;
/** How deep it keeps by the way from the questions, past the message, to the surface. */
const DEPTHS: readonly (readonly [route: number, y: number])[] = [[0, -28], [0.44, -26.5], [0.62, -21], [0.82, -16.2], [1, -15], [1.5, -8], [2, -4]];
/** On the right of the picture, where it's found when nothing moves. */
const RESTING = 2.8;
/** Further off than this it's lost in the water. */
const LOST = 60;

const depthAt = (k: number) => {
  const next = max(1, DEPTHS.findIndex(([at]) => at >= min(2, max(0, k))));
  const [[a, from], [b, to]] = [DEPTHS[next - 1], DEPTHS[next]];
  return from + ((to - from) * (min(2, max(0, k)) - a)) / (b - a);
};

/**
 * The biggest thing in the sea. It meets you on the way up from the seabed, passes close by, and then keeps you company: it swims
 * its round behind the message and rises with you to the surface. It moves by the clock and not by the scroll, so it's never
 * hurried past and never gone from one moment to the next.
 */
export function createWhale() {
  /** Seconds since it came in, or less than nothing while it's away. */
  let time = -1;
  let from = 0;
  let close = 0;
  let y = 0;
  const swim: Swim = { x: 0, y: 0, z: 0, ahead: [1, 0] };
  /** Halfway along the near side is 0. It comes by quickly at first, and nearer. */
  const placeAt = (t: number) => {
    const a = from + PACE * t + 0.36 * close * (1 - exp(-t / 3));
    return [MIDDLE.x + ACROSS * sin(a), MIDDLE.z + BACK * cos(a) + 6 * close * exp(-((t / 6) ** 2))] as const;
  };
  return {
    /** `k` is how far you are from the questions, at 0, past the message, at 1, to the letter, at 2, or null while you're off somewhere else. */
    step(dt: number, k: number | null, eye: Pick<Pose, 'x' | 'y' | 'z'>, still: boolean): Swim | null {
      const about = k !== null && k > 0.04 && k < 1.96;
      if (time < 0) {
        if (!about) return null;
        time = 0;
        y = depthAt(k);
        // On the way up it crosses in front of you. Anyone who arrives otherwise sees it come in from the side.
        close = k < 0.7 ? 1 : 0;
        from = close ? -0.9 : -1.5;
      } else time += dt;
      const [x, z] = still ? [MIDDLE.x + ACROSS * sin(RESTING), MIDDLE.z + BACK * cos(RESTING)] : placeAt(time);
      // It goes only when nobody could see it go: you're out of the water, back on the seabed, or far away.
      const gone = eye.y > 0.3 || hypot(x - eye.x, y - eye.y, z - eye.z) > LOST || (k !== null && !about);
      if (gone) {
        time = -1;
        return null;
      }
      if (k !== null) y += (depthAt(k) - y) * (still ? 1 : 1 - exp(-1.5 * dt));
      const [nx, nz] = still ? [x - 1, z] : placeAt(time + 0.3);
      const far = hypot(nx - x, nz - z);
      return Object.assign(swim, { x, y, z, ahead: [(nx - x) / far, (nz - z) / far] });
    },
  };
}
