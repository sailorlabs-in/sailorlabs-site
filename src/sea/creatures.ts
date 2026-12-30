/**
 * Bodies for everything that lives here, as loose triangles (nine numbers each).
 * Animals face +x with their back toward +y. Plants stand on y = 0.
 */
type Point = [x: number, y: number, z: number];
type Face = [Point, Point, Point];
/** One slice through a body: place along it, height above and below the middle line, half width, and lift. */
type Slice = [x: number, up: number, down: number, half: number, lift?: number];

const soup = (faces: Face[]) => new Float32Array(faces.flat(2));

/** One more slice between every two, on a smooth curve through them all. */
function eased(slices: Slice[]): Slice[] {
  const all = slices.map(([x, up, down, half, lift = 0]) => [x, up, down, half, lift]);
  return all.flatMap((b, i) => {
    const c = all[i + 1];
    if (!c) return [b as unknown as Slice];
    const [a, d] = [all[i - 1] ?? b, all[i + 2] ?? c];
    const between = b.map((v, k) => {
      const curve = (9 * (v + c[k]) - a[k] - d[k]) / 16;
      // Never thinner than its neighbours, or a tail could turn inside out.
      return k === 0 || k === 4 ? (v + c[k]) / 2 : Math.max(Math.min(v, c[k]), curve);
    });
    return [b as unknown as Slice, between as unknown as Slice];
  });
}

/** Stretches a skin over slices, nose to tail. */
function loft(slices: Slice[], sides = 14): Face[] {
  const rings = eased(slices).map(([x, up, down, half, lift = 0]) =>
    Array.from({ length: sides }, (_, i): Point => {
      const a = (i / sides) * Math.PI * 2;
      const c = Math.cos(a);
      return [x, lift + c * (c > 0 ? up : down), Math.sin(a) * half];
    }),
  );
  const faces: Face[] = [];
  for (let r = 0; r + 1 < rings.length; r++) {
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      faces.push([rings[r][i], rings[r][j], rings[r + 1][i]], [rings[r][j], rings[r + 1][j], rings[r + 1][i]]);
    }
  }
  return faces;
}

/** A flat fin: a fan of triangles round its first point. */
const fin = (...p: Point[]): Face[] => p.slice(2).map((_, i) => [p[0], p[i + 1], p[i + 2]]);
/** The same fin on both sides. */
const pair = (...p: Point[]) => [...fin(...p), ...fin(...p.map(([x, y, z]): Point => [x, y, -z]))];

/** A wing in strips, so it can bend along its length. */
function wings(root: [front: number, back: number], tip: [front: number, back: number], from: number, to: number, strips: number, lift = 0): Face[] {
  const faces: Face[] = [];
  for (const side of [1, -1]) {
    for (let i = 0; i < strips; i++) {
      const edge = (k: number): [Point, Point] => {
        const z = (from + (to - from) * k) * side;
        const y = lift * k;
        return [[root[0] + (tip[0] - root[0]) * k ** 1.4, y, z], [root[1] + (tip[1] - root[1]) * k ** 0.8, y, z]];
      };
      const [a, b] = edge(i / strips);
      const [c, d] = edge((i + 1) / strips);
      faces.push([a, c, b], [b, c, d]);
    }
  }
  return faces;
}

export const reefFish = () =>
  soup([
    ...loft([[1, 0.02, 0.02, 0.02], [0.82, 0.2, 0.15, 0.12], [0.5, 0.4, 0.34, 0.2], [0.1, 0.5, 0.44, 0.22], [-0.32, 0.36, 0.33, 0.15], [-0.62, 0.15, 0.14, 0.06], [-0.78, 0.11, 0.11, 0.03]]),
    ...fin([-0.74, 0, 0], [-0.76, 0.1, 0], [-1.18, 0.42, 0], [-1.26, 0.2, 0], [-1.12, 0, 0], [-1.26, -0.2, 0], [-1.18, -0.42, 0], [-0.76, -0.1, 0]),
    ...fin([0.1, 0.4, 0], [0.42, 0.42, 0], [0.12, 0.76, 0], [-0.36, 0.66, 0], [-0.6, 0.16, 0]),
    ...fin([-0.2, -0.3, 0], [0, -0.42, 0], [-0.34, -0.68, 0], [-0.6, -0.15, 0]),
    ...pair([0.24, -0.04, 0.2], [-0.12, -0.3, 0.48], [-0.22, -0.12, 0.44], [-0.02, 0.02, 0.2]),
  ]);

export const angelFish = () =>
  soup([
    ...loft([[0.85, 0.02, 0.02, 0.02], [0.66, 0.22, 0.2, 0.08], [0.35, 0.62, 0.6, 0.12], [0, 0.8, 0.78, 0.13], [-0.35, 0.55, 0.54, 0.09], [-0.6, 0.16, 0.16, 0.04], [-0.72, 0.13, 0.13, 0.02]]),
    ...fin([-0.7, 0, 0], [-0.72, 0.13, 0], [-1.2, 0.36, 0], [-1.05, 0, 0], [-1.2, -0.36, 0], [-0.72, -0.13, 0]),
    ...fin([0.1, 0.7, 0], [-0.55, 1.62, 0], [-0.62, 1.2, 0], [-0.42, 0.42, 0]),
    ...fin([0.1, -0.7, 0], [-0.55, -1.62, 0], [-0.62, -1.2, 0], [-0.42, -0.42, 0]),
    ...pair([0.3, -0.5, 0.06], [0.02, -1.35, 0.16], [0.12, -0.6, 0.06]),
  ]);

export const mackerel = () =>
  soup([
    ...loft([[1.25, 0.02, 0.02, 0.02], [0.95, 0.14, 0.13, 0.09], [0.5, 0.22, 0.21, 0.13], [0, 0.22, 0.21, 0.13], [-0.5, 0.14, 0.13, 0.08], [-0.92, 0.05, 0.05, 0.03]], 8),
    ...fin([-0.88, 0, 0], [-1.32, 0.34, 0], [-1.08, 0, 0], [-1.32, -0.34, 0]),
    ...fin([0.2, 0.2, 0], [0.02, 0.42, 0], [-0.14, 0.18, 0]),
    ...fin([-0.42, 0.13, 0], [-0.58, 0.28, 0], [-0.66, 0.08, 0]),
    ...fin([-0.42, -0.13, 0], [-0.58, -0.28, 0], [-0.66, -0.08, 0]),
  ]);

export const shark = () =>
  soup([
    ...loft([[2.2, 0.03, 0.03, 0.05, 0.05], [1.85, 0.2, 0.14, 0.22, 0.02], [1.2, 0.36, 0.3, 0.33], [0.4, 0.44, 0.36, 0.36], [-0.5, 0.32, 0.26, 0.25], [-1.4, 0.15, 0.13, 0.1, 0.03], [-1.95, 0.08, 0.08, 0.05, 0.06]], 12),
    ...fin([0.55, 0.38, 0], [0.02, 1.02, 0], [-0.1, 0.92, 0], [-0.12, 0.34, 0]),
    ...fin([-1.85, 0.08, 0], [-2.65, 0.95, 0], [-2.5, 0.68, 0], [-2.15, 0.1, 0], [-2.4, -0.38, 0], [-1.95, -0.02, 0]),
    ...fin([-1.15, 0.18, 0], [-1.4, 0.38, 0], [-1.42, 0.14, 0]),
    ...pair([0.95, -0.12, 0.28], [0.05, -0.34, 1.18], [-0.02, -0.3, 1.05], [0.35, -0.14, 0.3]),
    ...pair([-0.7, -0.18, 0.14], [-1.1, -0.36, 0.42], [-1.02, -0.16, 0.12]),
  ]);

export const whale = () =>
  soup([
    ...loft([[2.7, 0.12, 0.18, 0.16, -0.05], [2.35, 0.34, 0.42, 0.42], [1.7, 0.52, 0.66, 0.6], [0.8, 0.62, 0.72, 0.66], [-0.2, 0.55, 0.55, 0.54], [-1.2, 0.34, 0.3, 0.3, 0.08], [-2.1, 0.16, 0.14, 0.13, 0.16], [-2.55, 0.08, 0.08, 0.06, 0.2]], 14),
    ...pair([-2.4, 0.2, 0.02], [-2.75, 0.24, 0.55], [-3.25, 0.3, 1.12], [-3.0, 0.26, 0.45], [-2.85, 0.22, 0]),
    ...pair([1.35, -0.35, 0.52], [0.75, -0.75, 1.35], [0.2, -0.95, 1.85], [0.4, -0.75, 1.3], [0.85, -0.42, 0.55]),
    ...fin([-0.9, 0.42, 0], [-1.35, 0.66, 0], [-1.4, 0.36, 0]),
  ]);

export const dolphin = () =>
  soup([
    ...loft([[1.5, 0.04, 0.05, 0.05, -0.08], [1.2, 0.07, 0.08, 0.08, -0.07], [1.08, 0.2, 0.14, 0.16, -0.03], [0.6, 0.32, 0.28, 0.27], [0, 0.32, 0.28, 0.27], [-0.7, 0.18, 0.17, 0.14], [-1.3, 0.06, 0.06, 0.05]], 10),
    ...fin([0.15, 0.28, 0], [-0.25, 0.66, 0], [-0.32, 0.24, 0]),
    ...pair([-1.22, 0, 0.02], [-1.72, 0.02, 0.5], [-1.45, 0, 0]),
    ...pair([0.62, -0.14, 0.22], [0.15, -0.42, 0.56], [0.3, -0.16, 0.24]),
  ]);

export const turtle = () =>
  soup([
    ...loft([[0.82, 0.04, 0.04, 0.12], [0.62, 0.22, 0.1, 0.42], [0.2, 0.36, 0.14, 0.62], [-0.3, 0.32, 0.13, 0.56], [-0.7, 0.13, 0.07, 0.28], [-0.86, 0.02, 0.02, 0.05]], 12),
    ...loft([[1.28, 0.03, 0.03, 0.03, 0.04], [1.16, 0.12, 0.09, 0.1, 0.04], [0.95, 0.12, 0.1, 0.11, 0.02], [0.72, 0.08, 0.07, 0.08]], 8),
    ...pair([0.55, 0, 0.4], [0.42, 0, 0.85], [0.05, 0, 1.45], [-0.12, 0, 1.4], [0.02, 0, 0.9], [0.2, 0, 0.5]),
    ...pair([-0.55, 0, 0.3], [-0.95, 0, 0.72], [-1.08, 0, 0.6], [-0.75, 0, 0.18]),
  ]);

export const manta = () =>
  soup([
    ...loft([[0.72, 0.03, 0.03, 0.2], [0.45, 0.13, 0.1, 0.3], [-0.1, 0.15, 0.1, 0.3], [-0.6, 0.05, 0.04, 0.12], [-0.8, 0.02, 0.02, 0.03]], 10),
    ...wings([0.62, -0.62], [-0.18, -0.24], 0.15, 1.75, 6),
    ...pair([0.66, 0, 0.16], [1.02, -0.06, 0.24], [0.98, -0.02, 0.32], [0.6, 0, 0.32]),
    ...fin([-0.75, 0.02, 0.02], [-2.3, 0, 0], [-0.75, -0.02, -0.02]),
  ]);

export const gull = () =>
  soup([
    ...loft([[0.62, 0.01, 0.01, 0.01], [0.48, 0.06, 0.06, 0.05], [0.3, 0.1, 0.09, 0.09], [0, 0.11, 0.13, 0.11], [-0.35, 0.06, 0.06, 0.06], [-0.5, 0.02, 0.02, 0.03]], 8),
    ...wings([0.24, -0.12], [-0.12, -0.2], 0.06, 1.35, 6, 0.06),
    ...fin([-0.42, 0, 0], [-0.74, 0.01, 0.16], [-0.74, 0.01, -0.16]),
  ]);

export const crab = () =>
  soup([
    ...loft([[0.34, 0.03, 0.03, 0.26, 0.24], [0.2, 0.13, 0.08, 0.48, 0.24], [-0.05, 0.16, 0.09, 0.52, 0.24], [-0.28, 0.06, 0.05, 0.3, 0.22]], 10),
    ...[0.16, 0, -0.16].flatMap((x) => [...pair([x, 0.24, 0.42], [x * 1.6, 0.44, 0.78], [x + 0.07, 0.24, 0.44]), ...pair([x * 1.6, 0.44, 0.78], [x * 2.2, 0, 1], [x * 1.6 + 0.07, 0.4, 0.76])]),
    ...pair([0.22, 0.26, 0.4], [0.5, 0.36, 0.66], [0.34, 0.24, 0.5]),
    ...pair([0.46, 0.34, 0.62], [0.82, 0.5, 0.5], [0.7, 0.36, 0.42], [0.86, 0.32, 0.4], [0.56, 0.24, 0.6]),
  ]);

/** Bell first, then tentacles. Everything below y = 0 trails. */
export function jellyfish(): Float32Array {
  const sides = 14;
  const rings = [[0.52, 0.02], [0.48, 0.22], [0.36, 0.42], [0.18, 0.54], [0.02, 0.56], [-0.06, 0.48]];
  const at = ([y, r]: number[], i: number): Point => [Math.cos((i / sides) * Math.PI * 2) * r, y, Math.sin((i / sides) * Math.PI * 2) * r];
  const faces: Face[] = [];
  for (let r = 0; r + 1 < rings.length; r++) {
    for (let i = 0; i < sides; i++) {
      faces.push([at(rings[r], i), at(rings[r], i + 1), at(rings[r + 1], i)], [at(rings[r], i + 1), at(rings[r + 1], i + 1), at(rings[r + 1], i)]);
    }
  }
  for (let t = 0; t < 11; t++) {
    const inner = t % 3 === 0;
    const a = (t / 11) * Math.PI * 2;
    const r = inner ? 0.12 : 0.46;
    const wide = inner ? 0.075 : 0.02;
    const long = inner ? 1.5 : 2.4;
    const steps = 9;
    const edge = (k: number, side: number): Point => {
      const w = wide * (1 - k * 0.8) * side;
      return [Math.cos(a) * r - Math.sin(a) * w, -0.04 - k * long, Math.sin(a) * r + Math.cos(a) * w];
    };
    for (let s = 0; s < steps; s++) {
      const [k, n] = [s / steps, (s + 1) / steps];
      faces.push([edge(k, -1), edge(k, 1), edge(n, -1)], [edge(k, 1), edge(n, 1), edge(n, -1)]);
    }
  }
  return soup(faces);
}

/** A strand of kelp one unit tall, with leaves up both sides. */
export function kelp(): Float32Array {
  const faces: Face[] = [];
  const steps = 22;
  for (let i = 0; i < steps; i++) {
    const [y, n] = [i / steps, (i + 1) / steps];
    faces.push([[-0.003, y, 0], [0.003, y, 0], [0, n, 0.002]]);
    const a = i * 2.4;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const long = 0.075 * (1 - y * 0.45);
    const leaf = (out: number, up: number, turn: number): Point => [c * out - s * turn, y + up, s * out + c * turn];
    faces.push([leaf(0, 0, 0), leaf(long * 0.45, 0.02, 0.012), leaf(long * 0.45, 0.012, -0.012)], [leaf(long * 0.45, 0.02, 0.012), leaf(long, 0.045, 0), leaf(long * 0.45, 0.012, -0.012)]);
  }
  return soup(faces);
}

/** The same shape every time for the same seed. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Branching coral, about one unit tall. */
export function coral(seed = 7): Float32Array {
  const random = dice(seed);
  const faces: Face[] = [];
  const grow = (at: Point, lean: Point, long: number, thick: number, left: number) => {
    const end: Point = [at[0] + lean[0] * long, at[1] + lean[1] * long, at[2] + lean[2] * long];
    const ring = (p: Point, r: number) => [0, 1, 2, 3, 4].map((i): Point => [p[0] + Math.cos(i * 1.2566) * r, p[1], p[2] + Math.sin(i * 1.2566) * r]);
    const [a, b] = [ring(at, thick), ring(end, thick * 0.66)];
    for (let i = 0; i < 5; i++) faces.push([a[i], a[(i + 1) % 5], b[i]], [a[(i + 1) % 5], b[(i + 1) % 5], b[i]]);
    if (!left) {
      const cap: Point = [end[0], end[1] + thick, end[2]];
      for (let i = 0; i < 5; i++) faces.push([b[i], b[(i + 1) % 5], cap]);
      return;
    }
    const turn = random() * 6.28;
    for (let i = 0; i < 3; i++) {
      const a2 = turn + i * 2.09 + random() * 0.7;
      const out = 0.55 + random() * 0.4;
      const size = Math.hypot(out, 1);
      grow(end, [(lean[0] * 0.4 + Math.cos(a2) * out) / size, 1 / size, (lean[2] * 0.4 + Math.sin(a2) * out) / size], long * (0.66 + random() * 0.2), thick * 0.68, left - 1);
    }
  };
  grow([0, -0.1, 0], [0, 1, 0], 0.36, 0.075, 3);
  return soup(faces);
}

/** Tube sponges: open pipes in a cluster. */
export function sponge(): Float32Array {
  const random = dice(41);
  const faces: Face[] = [];
  for (let t = 0; t < 6; t++) {
    const a = t * 1.05;
    const [x, z] = t ? [Math.cos(a) * 0.24, Math.sin(a) * 0.24] : [0, 0];
    const tall = 0.45 + random() * 0.6;
    const rings = [[-0.1, 0.08], [tall * 0.5, 0.1], [tall, 0.13], [tall - 0.02, 0.09], [tall * 0.6, 0.06]];
    for (let r = 0; r + 1 < rings.length; r++) {
      for (let i = 0; i < 8; i++) {
        const p = ([y, w]: number[], k: number): Point => [x * (1 + y * 0.5) + Math.cos(k * 0.785) * w, y, z * (1 + y * 0.5) + Math.sin(k * 0.785) * w];
        faces.push([p(rings[r], i), p(rings[r], i + 1), p(rings[r + 1], i)], [p(rings[r], i + 1), p(rings[r + 1], i + 1), p(rings[r + 1], i)]);
      }
    }
  }
  return soup(faces);
}

/** A crown of soft arms on a short foot. */
export function anemone(): Float32Array {
  const faces: Face[] = [];
  for (let i = 0; i < 34; i++) {
    const a = i * 2.399963;
    const r = 0.05 + 0.3 * Math.sqrt(i / 34);
    const lean = 0.25 + r * 1.5;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (k: number, w: number): Point => [c * (r + lean * k * k * 0.55) - s * w, 0.12 + k * 0.62, s * (r + lean * k * k * 0.55) + c * w];
    for (let n = 0; n < 4; n++) {
      const [k, m] = [n / 4, (n + 1) / 4];
      const [w, v] = [0.03 * (1 - k * 0.6), 0.03 * (1 - m * 0.6)];
      faces.push([at(k, -w), at(k, w), at(m, -v)], [at(k, w), at(m, v), at(m, -v)]);
    }
  }
  for (let i = 0; i < 10; i++) {
    const p = (k: number, y: number, r: number): Point => [Math.cos(k * 0.6283) * r, y, Math.sin(k * 0.6283) * r];
    faces.push([p(i, -0.1, 0.24), p(i + 1, -0.1, 0.24), p(i, 0.16, 0.36)], [p(i + 1, -0.1, 0.24), p(i + 1, 0.16, 0.36), p(i, 0.16, 0.36)]);
  }
  return soup(faces);
}

export function starfish(): Float32Array {
  const faces: Face[] = [];
  const middle: Point = [0, 0.16, 0];
  for (let i = 0; i < 10; i++) {
    const p = (k: number): Point => [Math.cos((k * Math.PI) / 5) * (k % 2 ? 0.2 : 0.62), k % 2 ? 0.03 : 0.02, Math.sin((k * Math.PI) / 5) * (k % 2 ? 0.2 : 0.62)];
    faces.push([middle, p(i + 1), p(i)]);
  }
  return soup(faces);
}

export function rock(): Float32Array {
  const random = dice(19);
  const rows = [[0.62, 0.02], [0.52, 0.34], [0.3, 0.62], [0.02, 0.78], [-0.3, 0.8]];
  const points = rows.map(([y, r]) => Array.from({ length: 9 }, (_, i): Point => {
    const w = r * (0.82 + random() * 0.36);
    return [Math.cos(i * 0.698) * w, y * (0.88 + random() * 0.24), Math.sin(i * 0.698) * w];
  }));
  const faces: Face[] = [];
  for (let r = 0; r + 1 < points.length; r++) {
    for (let i = 0; i < 9; i++) {
      const j = (i + 1) % 9;
      faces.push([points[r][i], points[r][j], points[r + 1][i]], [points[r][j], points[r + 1][j], points[r + 1][i]]);
    }
  }
  return soup(faces);
}
