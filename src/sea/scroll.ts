/** The letter: its width and height, and how tightly it rolls up. */
export const PAPER = { wide: 1.2, high: 1.62, across: 30, up: 4 };
const CORE = 0.17;
/** Each time round lies on the one before, so it gets a little wider. */
const PLY = 0.012;
/** Times the message changes: written, rolled and sealed, seen by everyone, waiting, delivered. One step on the page for each. */
export const BEATS = 4;

const part = (t: number, from: number, to: number) => {
  const k = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

/** Places on the flat letter, for writing on it: two numbers per corner, -1 to 1 across. */
export function paperPlaces(): Float32Array {
  const { wide, high, across, up } = PAPER;
  const out: number[] = [];
  for (let i = 0; i < across; i++) {
    for (let j = 0; j < up; j++) {
      const at = (a: number, b: number) => [((i + a) / across) * 2 - 1, (((j + b) / up) * 2 - 1) * (high / wide)];
      out.push(...at(0, 0), ...at(1, 0), ...at(1, 1), ...at(0, 0), ...at(1, 1), ...at(0, 1));
    }
  }
  return Float32Array.from(out);
}

/**
 * The letter rolled up this far, from 0 to 1, starting at its right edge. The paper is bent and never
 * stretched, and it's kept in the middle, so the finished roll stands on its own axis.
 */
export function rollAt(k: number, places: Float32Array, out = new Float32Array((places.length / 2) * 3)) {
  const { wide } = PAPER;
  const flat = wide * (1 - k);
  // The middle of the picture moves from the middle of the sheet to the middle of the roll.
  const [cx, cz] = [flat + (wide / 2 - flat) * (1 - k), CORE * k];
  for (let i = 0; i < places.length / 2; i++) {
    const s = ((places[i * 2] + 1) / 2) * wide;
    let [x, z] = [s, 0];
    if (s > flat) {
      const turn = (s - flat) / CORE;
      // The end of the sheet is on the inside.
      const r = CORE - (PLY * turn) / (2 * Math.PI);
      x = flat + Math.sin(turn) * r;
      z = CORE - Math.cos(turn) * r;
    }
    out[i * 3] = x - cx;
    out[i * 3 + 1] = (places[i * 2 + 1] * wide) / 2;
    out[i * 3 + 2] = z - cz;
  }
  return out;
}

/** What everything in the scene is doing at this point in the story. All from 0 to 1. */
export function storyAt(t: number) {
  return {
    /** The letter rolls up, goes down the neck, and the cork follows. */
    roll: part(t, 0, 0.42),
    drop: part(t, 0.4, 0.74),
    cork: part(t, 0.62, 1),
    /** The flask lights up, and so do all who are there. */
    glow: part(t, 1.05, 1.4),
    seen: part(t, 1.3, 1.75),
    /** The one who's away: the message waits in line for them. */
    queue: part(t, 2.1, 2.8),
    /** Off it goes, and an answer comes back. */
    carry: part(t, 3.05, 3.6),
    landed: part(t, 3.55, 4),
  };
}

/** Which part of the story to show when the reader is this far through the steps. Each change is quick, then waits. */
export function beatAt(progress: number, steps: number): number {
  const at = Math.min(steps - 0.0001, Math.max(0, progress * steps));
  const step = Math.floor(at);
  if (!step) return 0;
  const k = Math.min(1, (at - step) / 0.7);
  return step - 1 + k;
}
