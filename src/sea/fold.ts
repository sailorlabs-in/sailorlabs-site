type Point = [x: number, y: number, z: number];

/** Half the sheet's width, and the strip left over at the bottom once the corners are in. A4 has these proportions. */
export const HALF = 1.9;
export const BRIM = HALF * (Math.SQRT2 - 1);
/** Folds between the flat sheet and the boat. */
export const FOLDS = 4;
/** Paper has a thickness, or the layers would fight over who is in front. */
const PLY = 0.014;

/** Where a corner of the creased sheet is, on the flat sheet. The middle fold is y = 0. */
interface Spot {
  across: number;
  down: number;
  panel: 'corner' | 'roof' | 'brim';
}

const quarter: Spot[][] = [
  [['corner', 0, 0], ['corner', HALF, 0], ['corner', HALF, HALF]],
  [['roof', 0, 0], ['roof', HALF, HALF], ['roof', 0, HALF]],
  [['brim', 0, HALF], ['brim', HALF, HALF], ['brim', HALF, HALF + BRIM]],
  [['brim', 0, HALF], ['brim', HALF, HALF + BRIM], ['brim', 0, HALF + BRIM]],
].map((face) => face.map(([panel, across, down]) => ({ panel, across, down }) as Spot));

/** Every corner of every triangle, with its side: right or left, front half or back half. */
const corners = [1, -1].flatMap((front) =>
  [1, -1].flatMap((right) =>
    // Mirrored triangles are turned round, so the written side is always the front of the paper.
    quarter.flatMap((face) => (front * right > 0 ? face.toReversed() : face).map((spot) => ({ ...spot, right, front }))),
  ),
);

/** Places on the flat sheet, for writing on it: two numbers per corner, -1 to 1 across. */
export const sheetPlaces = () => Float32Array.from(corners.flatMap((c) => [(c.across * c.right) / HALF, (-c.down * c.front) / HALF]));

const part = (t: number, from: number) => Math.min(1, Math.max(0, t - from));

/**
 * The sheet after `t` folds: in half, corners to the middle, brim up both sides, then pulled open into a boat.
 * The first three are real folds, turning about the crease, so nothing stretches.
 */
export function foldAt(t: number): Float32Array {
  const [half, tuck, turnUp, open] = [part(t, 0), part(t, 1), part(t, 2), part(t, 3)].map((k, i) => (i < 3 ? k * Math.PI : k));
  const out = new Float32Array(corners.length * 3);
  corners.forEach(({ across, down, panel, right, front }, i) => {
    let p: Point = [across * right, -down, 0];
    if (front < 0) p = [p[0], down * Math.cos(half), -down * Math.sin(half) - (PLY * (1 - Math.cos(half))) / 2];

    if (panel === 'corner' && tuck > 0) {
      // About the diagonal, from the top of the middle fold down to the edge.
      const along = (across + down) / 2;
      const away = (across - down) / 2;
      const deep = p[2] - PLY / 2;
      const swung = away * Math.cos(tuck) - (deep * Math.sin(tuck)) / Math.SQRT2;
      p = [(along + swung) * right, -(along - swung), PLY / 2 + away * Math.SQRT2 * Math.sin(tuck) + deep * Math.cos(tuck)];
    }
    if (panel === 'brim' && turnUp > 0) {
      const high = down - HALF;
      const deep = front > 0 ? -1.5 * PLY : 0.5 * PLY;
      p = [p[0], -HALF - high * Math.cos(turnUp), front * (1.5 * PLY + high * Math.sin(turnUp)) + deep * Math.cos(turnUp)];
    }
    // Kept in the middle of the picture as it gets smaller.
    p[1] += ((1 - Math.cos(half)) / 2) * ((HALF + BRIM) / 2);

    if (open > 0) {
      const afloat = boatPlace(across, down, panel, right, front);
      const k = open * open * (3 - 2 * open);
      p = p.map((v, axis) => v + (afloat[axis] - v) * k) as Point;
      // Pulled apart, it bulges before it settles.
      if (panel === 'brim') p[2] += front * Math.sin(Math.PI * k) * 0.35;
    }
    out.set(p, i * 3);
  });
  return out;
}

/** Where each corner ends up on the boat: the brim becomes the hull and the point of the hat its sail. */
function boatPlace(across: number, down: number, panel: Spot['panel'], right: number, front: number): Point {
  const lift = -0.75;
  if (panel === 'brim') {
    const rim = down > HALF;
    if (across) return rim ? [2.6 * right, 1.3 + lift, 0] : [1.4 * right, -0.35 + lift, 0];
    return rim ? [0, 0.55 + lift, 0.95 * front] : [0, -0.35 + lift, 0.5 * front];
  }
  if (across === 0 && down === 0) return [0, 2.15 + lift, 0];
  if (across && down) return [1.3 * right, -0.32 + lift, 0];
  // Both layers of a tucked corner lie against the front of the sail.
  const side = panel === 'corner' ? 1 : front;
  const layer = panel === 'corner' ? (front > 0 ? PLY : 2 * PLY) : 0;
  return [0, -0.32 + lift, side * 0.44 + layer];
}

/** How many folds are done when the reader is this far through the steps. Each fold is quick, then waits. */
export function foldsAt(progress: number, steps: number): number {
  const at = Math.min(steps - 0.0001, Math.max(0, progress * steps));
  const step = Math.floor(at);
  if (!step) return 0;
  const k = Math.min(1, (at - step) / 0.6);
  return step - 1 + k * k * (3 - 2 * k);
}
