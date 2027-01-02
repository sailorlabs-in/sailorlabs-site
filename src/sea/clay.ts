/** A lump of clay: corners, colours and triangles that the builders in grown.ts add to. No three.js here, so that it can run in a worker. */
export type P = [x: number, y: number, z: number];
/** Red, green and blue as on a screen, from 0 to 255. */
export type Paint = [r: number, g: number, b: number];
/**
 * What a corner is like: how far the current takes it, how much light comes through, and whether it pulls back from the pointer. Each from 0 to 1.
 * `shade` is 0 deep inside and 1 in the open.
 */
export interface Feel {
  sway?: number;
  thin?: number;
  shy?: number;
  shade?: number;
}
/** What it's made of. The shader lays each one on in its own way. */
export const STUFF = { rock: 0, branch: 1, brain: 2, soft: 3, fan: 4, sponge: 5, mantle: 6, leaf: 7, shell: 8 } as const;
export type Stuff = keyof typeof STUFF;

const { sin, cos, hypot, sqrt, max, min, floor, PI } = Math;
export const TURN = PI * 2;
export const clamp = (v: number, lo = 0, hi = 1) => max(lo, min(hi, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (a: number, b: number, v: number) => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
export const hex = (s: string): Paint => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as Paint;
export const blend = (a: Paint, b: Paint, k: number): Paint => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: P): P => {
  const l = hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** A direction across another, turned by `angle` round it. */
export const across = (d: P, angle: number): P => {
  const a = unit(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const b = cross(d, a);
  return [a[0] * cos(angle) + b[0] * sin(angle), a[1] * cos(angle) + b[1] * sin(angle), a[2] * cos(angle) + b[2] * sin(angle)];
};

/** The same numbers every time for the same seed. */
export function dice(seed: number) {
  let s = seed >>> 0;
  const roll = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Object.assign(roll, { between: (a: number, b: number) => a + (b - a) * roll(), loose: () => roll() + roll() - 1 });
}
export type Dice = ReturnType<typeof dice>;

const at = (a: number, b: number, c: number) => {
  let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** Smooth bumps between -1 and 1. */
export function bumps(x: number, y: number, z: number) {
  const [i, j, k] = [floor(x), floor(y), floor(z)];
  let [u, v, w] = [x - i, y - j, z - k];
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  w = w * w * (3 - 2 * w);
  const row = (b: number, c: number) => mix(at(i, b, c), at(i + 1, b, c), u);
  return mix(mix(row(j, k), row(j + 1, k), v), mix(row(j, k + 1), row(j + 1, k + 1), v), w) * 2 - 1;
}
export function rough(x: number, y: number, z: number, layers = 4) {
  let [sum, size] = [0, 0.5];
  for (let i = 0; i < layers; i++) {
    sum += bumps(x, y, z) * size;
    [x, y, z, size] = [x * 2.03 + 11.3, y * 2.03 + 5.1, z * 2.03 + 7.7, size / 2];
  }
  return sum;
}

/** One finished shape, ready for the graphics card. */
export interface Mould {
  position: Float32Array<ArrayBuffer>;
  normal: Int8Array<ArrayBuffer>;
  /** Colour, then shade. */
  tint: Uint8Array<ArrayBuffer>;
  /** Sway, thinness, shyness, and what it's made of. */
  feel: Uint8Array<ArrayBuffer>;
  index: Uint32Array<ArrayBuffer>;
  /** How far it reaches from its foot, and how high. */
  wide: number;
  high: number;
}

export class Clay {
  private p: number[] = [];
  private t: number[] = [];
  private f: number[] = [];
  private i: number[] = [];
  private stuff = 0;
  of(stuff: Stuff) {
    this.stuff = STUFF[stuff];
    return this;
  }
  get corners() {
    return this.p.length / 3;
  }
  corner(p: P, paint: Paint, { sway = 0, thin = 0, shy = 0, shade = 1 }: Feel = {}) {
    this.p.push(p[0], p[1], p[2]);
    this.t.push(paint[0], paint[1], paint[2], shade * 255);
    this.f.push(sway * 255, thin * 255, shy * 255, this.stuff * 16);
    return this.p.length / 3 - 1;
  }
  face(a: number, b: number, c: number) {
    this.i.push(a, b, c);
  }
  /** Rows of corners joined up with each other. */
  skin(rows: number[][], round: boolean) {
    for (let r = 1; r < rows.length; r++) {
      const [a, b] = [rows[r - 1], rows[r]];
      for (let i = 0; i < a.length - (round ? 0 : 1); i++) {
        const j = (i + 1) % a.length;
        this.i.push(a[i], b[i], b[j], a[i], b[j], a[j]);
      }
    }
  }
  /** A tube along a path, closed at its end. `paint` and `feel` are asked for each ring, from 0 at the foot to 1 at the tip. */
  tube(path: P[], radius: (k: number) => number, sides: number, paint: (k: number) => Paint, feel: (k: number) => Feel = () => ({})) {
    let way = unit(sub(path[1], path[0]));
    let side = across(way, 0);
    const rows = path.map((p, n) => {
      const next = n + 1 < path.length ? unit(sub(path[n + 1], path[max(0, n - 1)])) : way;
      // The frame is carried along, so the tube never twists.
      side = unit(add(side, next, -dot(side, next)));
      way = next;
      const up = cross(way, side);
      const k = n / (path.length - 1);
      const [r, c, f] = [radius(k), paint(k), feel(k)];
      return Array.from({ length: sides }, (_, s) => {
        const a = (s / sides) * TURN;
        return this.corner([p[0] + (side[0] * cos(a) + up[0] * sin(a)) * r, p[1] + (side[1] * cos(a) + up[1] * sin(a)) * r, p[2] + (side[2] * cos(a) + up[2] * sin(a)) * r], c, f);
      });
    });
    this.skin(rows, true);
    const last = rows[rows.length - 1];
    const tip = this.corner(add(path[path.length - 1], way, radius(1) * 0.8), paint(1), feel(1));
    last.forEach((a, s) => this.face(a, tip, last[(s + 1) % sides]));
  }
  /** A ball pulled into shape. `reach` gives how far it goes in a direction, `low` how far down it's drawn: -1 for all of it. */
  ball(middle: P, size: P, round: number, high: number, low: number, reach: (d: P) => number, paint: (d: P, p: P) => Paint, feel: (d: P) => Feel = () => ({})) {
    const rows: number[][] = [];
    for (let j = 0; j <= high; j++) {
      const y = cos((j / high) * Math.acos(low));
      const flat = sqrt(max(0, 1 - y * y));
      rows.push(
        Array.from({ length: round }, (_, s) => {
          const a = (s / round) * TURN;
          const d: P = [cos(a) * flat, y, sin(a) * flat];
          const r = reach(d);
          const p: P = [middle[0] + d[0] * r * size[0], middle[1] + d[1] * r * size[1], middle[2] + d[2] * r * size[2]];
          return this.corner(p, paint(d, p), feel(d));
        }),
      );
    }
    this.skin(rows, true);
  }
  finish(): Mould {
    const position = Float32Array.from(this.p);
    const index = Uint32Array.from(this.i);
    const sum = new Float32Array(position.length);
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3];
      const [ux, uy, uz] = [position[b] - position[a], position[b + 1] - position[a + 1], position[b + 2] - position[a + 2]];
      const [vx, vy, vz] = [position[c] - position[a], position[c + 1] - position[a + 1], position[c + 2] - position[a + 2]];
      const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      for (const o of [a, b, c]) for (let k = 0; k < 3; k++) sum[o + k] += n[k];
    }
    const count = position.length / 3;
    const normal = new Int8Array(count * 4);
    let [wide, high] = [0, 0];
    for (let i = 0; i < count; i++) {
      const [x, y, z] = [sum[i * 3], sum[i * 3 + 1], sum[i * 3 + 2]];
      const l = hypot(x, y, z) || 1;
      normal.set([(x / l) * 127, (y / l) * 127, (z / l) * 127], i * 4);
      wide = max(wide, hypot(position[i * 3], position[i * 3 + 2]));
      high = max(high, position[i * 3 + 1]);
    }
    const bytes = (from: number[]) => Uint8Array.from(from, (v) => clamp(Math.round(v), 0, 255));
    return { position, normal, tint: bytes(this.t), feel: bytes(this.f), index, wide, high };
  }
}
