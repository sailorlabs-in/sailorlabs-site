type Point = [x: number, y: number, z: number];

/** A paper boat as loose triangles, nine numbers each. The bow points along +x. */
export function foldBoat(): Float32Array {
  const bow: Point = [2.6, 1.3, 0];
  const stern: Point = [-2.6, 1.3, 0];
  const keelFore: Point = [1.4, -0.35, 0];
  const keelAft: Point = [-1.4, -0.35, 0];
  const well: Point = [0, 0.35, 0];
  const peak: Point = [0, 2.15, 0];
  const sailFore: Point = [1.15, 0.6, 0];
  const sailAft: Point = [-1.15, 0.6, 0];

  const faces: Point[][] = [];
  for (const side of [1, -1]) {
    const rim: Point = [0, 0.55, 0.95 * side];
    const chine: Point = [0, -0.35, 0.5 * side];
    const sailFoot: Point = [0, 0.4, 0.62 * side];
    faces.push(
      // Hull
      [bow, rim, keelFore],
      [keelFore, rim, chine],
      [chine, rim, keelAft],
      [keelAft, rim, stern],
      [keelFore, chine, keelAft],
      // Inside
      [bow, well, rim],
      [stern, rim, well],
      // Sail
      [peak, sailFore, sailFoot],
      [peak, sailFoot, sailAft],
    );
  }
  return new Float32Array(faces.flat(2));
}

/** Triangles for the +z side, then the same ones mirrored for the other. */
function bothSides(faces: Point[][]): Float32Array {
  const mirrored = faces.map((face) => face.map(([x, y, z]): Point => [x, y, -z]).reverse());
  return new Float32Array([...faces, ...mirrored].flat(2));
}

export const PLEATS = 6;

/**
 * Where the creases of a pleated sheet are, as x, z pairs. The sheet is one unit wide.
 * At fold 0 it lies flat, at 1 it is packed like a fan. `from` is the end that opens first.
 */
export function pleat(fold: number, from: -1 | 1, out = new Float32Array((PLEATS + 1) * 2)): Float32Array {
  const step = 1 / PLEATS;
  let x = 0;
  let z = 0;
  for (let i = 0; i < PLEATS; i++) {
    const order = from < 0 ? i : PLEATS - 1 - i;
    const local = Math.min(1, Math.max(0, fold * 1.6 - (1 - order / (PLEATS - 1)) * 0.6 * (1 - fold)));
    const angle = local * 1.42;
    out[i * 2] = x;
    out[i * 2 + 1] = z;
    x += Math.cos(angle) * step;
    z += Math.sin(angle) * step * (i % 2 ? -1 : 1);
  }
  out[PLEATS * 2] = x;
  out[PLEATS * 2 + 1] = z;
  // Keep the sheet centred while it opens.
  for (let i = 0; i <= PLEATS; i++) out[i * 2] -= x / 2;
  return out;
}

/** Small folded things that come out of each product's sheet. About one unit across, facing +z. */
export const TOKENS = {
  /** A page, creased down the middle, with one corner turned. */
  page: () =>
    new Float32Array(
      [
        [[-0.4, -0.5, 0.1], [0, -0.5, 0], [0, 0.5, 0]],
        [[-0.4, -0.5, 0.1], [0, 0.5, 0], [-0.4, 0.5, 0.1]],
        [[0, -0.5, 0], [0.4, -0.5, 0.1], [0.4, 0.26, 0.1]],
        [[0, -0.5, 0], [0.4, 0.26, 0.1], [0, 0.5, 0]],
        [[0, 0.5, 0], [0.4, 0.26, 0.1], [0.16, 0.5, 0.04]],
        [[0.16, 0.5, 0.04], [0.14, 0.24, 0.16], [0.4, 0.26, 0.1]],
      ].flat(2),
    ),
  /** An envelope with its flap lifting. */
  envelope: () =>
    new Float32Array(
      [
        [[-0.55, -0.36, 0], [0, 0, 0.06], [-0.55, 0.36, 0]],
        [[0.55, -0.36, 0], [0.55, 0.36, 0], [0, 0, 0.06]],
        [[-0.55, -0.36, 0.02], [0.55, -0.36, 0.02], [0, 0.04, 0.1]],
        [[-0.55, 0.36, 0], [0.55, 0.36, 0], [0, 0.62, 0.24]],
        [[-0.55, 0.36, -0.01], [0, 0, 0.05], [0.55, 0.36, -0.01]],
      ].flat(2),
    ),
  bell: () =>
    bothSides([
      [[0, 0.5, 0], [-0.22, 0.34, 0.02], [0, 0.1, 0.2]],
      [[0, 0.5, 0], [0, 0.1, 0.2], [0.22, 0.34, 0.02]],
      [[-0.22, 0.34, 0.02], [-0.3, -0.14, 0.04], [0, 0.1, 0.2]],
      [[0.22, 0.34, 0.02], [0, 0.1, 0.2], [0.3, -0.14, 0.04]],
      [[-0.3, -0.14, 0.04], [-0.46, -0.32, 0.04], [0, 0.1, 0.2]],
      [[0.3, -0.14, 0.04], [0, 0.1, 0.2], [0.46, -0.32, 0.04]],
      [[-0.46, -0.32, 0.04], [0.46, -0.32, 0.04], [0, 0.1, 0.2]],
      [[-0.13, -0.36, 0.05], [0, -0.54, 0.08], [0.13, -0.36, 0.05]],
    ]),
  bubble: () => {
    const rim: Point[] = [[-0.5, 0.2, 0], [-0.34, 0.4, 0], [0.34, 0.4, 0], [0.5, 0.2, 0], [0.5, -0.08, 0], [0.34, -0.26, 0], [-0.06, -0.26, 0], [-0.34, -0.26, 0], [-0.5, -0.08, 0]];
    const middle: Point = [0, 0.08, 0.14];
    return new Float32Array([...rim.map((p, i): Point[] => [middle, rim[(i + 1) % rim.length], p]), [[-0.34, -0.26, 0] as Point, [-0.38, -0.56, 0.05] as Point, [-0.06, -0.26, 0] as Point]].flat(2));
  },
  /** An angle bracket, folded from one strip. */
  bracket: () =>
    bothSides([
      [[0.34, 0.5, 0.05], [0.12, 0.5, 0.09], [-0.36, 0, 0.05]],
      [[0.34, 0.5, 0.05], [-0.36, 0, 0.05], [-0.1, 0, 0.13]],
      [[-0.1, 0, 0.13], [-0.36, 0, 0.05], [0.12, -0.5, 0.09]],
      [[-0.1, 0, 0.13], [0.12, -0.5, 0.09], [0.34, -0.5, 0.05]],
    ]),
} satisfies Record<string, () => Float32Array>;

export type Token = keyof typeof TOKENS;

const quad = (a: Point, b: Point, c: Point, d: Point): Point[][] => [[a, b, c], [a, c, d]];

/** Bigger folded things, one for each kind of thing SailorLabs provides. About one unit across. */
export const CHARMS = {
  /** A browser window: a creased pane, a title bar folded forward, and its three buttons. */
  window: () => {
    const dot = (x: number) => quad([x, 0.3, 0.17], [x + 0.075, 0.3, 0.17], [x + 0.075, 0.375, 0.16], [x, 0.375, 0.16]);
    return new Float32Array(
      [
        ...quad([-0.56, -0.44, 0.1], [0, -0.44, 0], [0, 0.24, 0], [-0.56, 0.24, 0.1]),
        ...quad([0, -0.44, 0], [0.56, -0.44, 0.1], [0.56, 0.24, 0.1], [0, 0.24, 0]),
        ...quad([-0.56, 0.24, 0.14], [0.56, 0.24, 0.14], [0.56, 0.44, 0.08], [-0.56, 0.44, 0.08]),
        ...quad([-0.56, 0.24, 0.14], [0.56, 0.24, 0.14], [0.56, 0.2, 0.05], [-0.56, 0.2, 0.05]),
        ...dot(-0.47), ...dot(-0.35), ...dot(-0.23),
        ...quad([-0.42, 0, 0.09], [-0.06, 0, 0.03], [-0.06, 0.08, 0.03], [-0.42, 0.08, 0.09]),
        ...quad([-0.42, -0.16, 0.09], [-0.16, -0.16, 0.05], [-0.16, -0.08, 0.05], [-0.42, -0.08, 0.09]),
      ].flat(2),
    );
  },
  /** A box with its flaps open. */
  parcel: () => {
    const [r, b, t] = [0.36, -0.42, 0.2];
    const faces: Point[][] = [];
    for (let i = 0; i < 4; i++) {
      const turn = ([x, y, z]: Point): Point => (i === 0 ? [x, y, z] : i === 1 ? [z, y, -x] : i === 2 ? [-x, y, -z] : [-z, y, x]);
      const flap = i % 2 ? 0.26 : 0.34;
      faces.push(
        ...quad([-r, b, r], [r, b, r], [r, t, r], [-r, t, r]).map((f) => f.map(turn)),
        ...quad([-r, t, r], [r, t, r], [r * 0.86, t + flap * 0.62, r + flap], [-r * 0.86, t + flap * 0.62, r + flap]).map((f) => f.map(turn)),
      );
    }
    faces.push(...quad([-r, b, -r], [r, b, -r], [r, b, r], [-r, b, r]));
    return new Float32Array(faces.flat(2));
  },
  bracket: TOKENS.bracket,
  /** An open book, a few pages lifting. */
  book: () =>
    new Float32Array(
      [1, -1]
        .flatMap((s): Point[][] => [
          ...quad([0, -0.4, 0], [0.62 * s, -0.4, 0.16], [0.62 * s, 0.4, 0.16], [0, 0.4, 0]),
          ...quad([0, -0.36, 0.02], [0.52 * s, -0.36, 0.28], [0.52 * s, 0.36, 0.28], [0, 0.36, 0.02]),
          ...quad([0, -0.36, 0.03], [0.34 * s, -0.36, 0.42], [0.34 * s, 0.36, 0.42], [0, 0.36, 0.03]),
        ])
        .flat(2),
    ),
} satisfies Record<string, () => Float32Array>;

export type Charm = keyof typeof CHARMS;
