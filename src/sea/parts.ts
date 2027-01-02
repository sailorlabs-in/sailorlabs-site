import { LatheGeometry, Matrix4, Path, Shape, SphereGeometry, Vector2 } from 'three';
import { bar, card, CHARMS, cut, disc, loose, outline, PAINT, type Piece } from './charms';

const { sin, cos, PI } = Math;
const { white: WHITE, navy: NAVY, yellow: YELLOW, coral: CORAL, cyan: CYAN, mint: MINT, grey: GREY } = PAINT;

/** The picture on a window's screen: its size, and how far forward and down it sits. */
export const SCREEN = { wide: 1.6, high: 1, y: -0.1, z: 0.09 };

const turned = (profile: [number, number][], sides = 36, y = 0) => loose(new LatheGeometry(profile.map(([x, h]) => new Vector2(x, h)), sides), new Matrix4().makeTranslation(0, y, 0));

function ring(r: number, hole: number) {
  const s = disc(0, 0, r);
  const gap = new Path();
  gap.absarc(0, 0, hole, 0, PI * 2, true);
  s.holes.push(gap);
  return s;
}

function cog(r: number, teeth: number, hole: number) {
  const points: [number, number][] = [];
  for (let i = 0; i < teeth; i++) {
    for (const [at, far] of [[-0.32, 0.8], [-0.2, 1], [0.2, 1], [0.32, 0.8]]) {
      const a = ((i + at) / teeth) * PI * 2;
      points.push([cos(a) * r * far, sin(a) * r * far]);
    }
  }
  const s = outline(points);
  const gap = new Path();
  gap.absarc(0, 0, hole, 0, PI * 2, true);
  s.holes.push(gap);
  return s;
}

/** A pointer, its tip at the given place. */
const pointer = (x: number, y: number, k: number) =>
  outline(([[0, 0], [0, -0.5], [0.115, -0.39], [0.19, -0.55], [0.275, -0.51], [0.2, -0.355], [0.355, -0.345]] as [number, number][]).map(([a, b]) => [x + a * k, y + b * k]));

const BELL: [number, number][] = [[0, 0.5], [0.05, 0.495], [0.1, 0.47], [0.145, 0.42], [0.165, 0.34], [0.175, 0.24], [0.2, 0.16], [0.245, 0.1], [0.25, 0.075], [0.23, 0.06], [0, 0.07]];

/**
 * The solid things a project is built from, each about a unit and a half across and facing +z.
 * `paint` changes the colours of the few that take them.
 */
export const PARTS = {
  /** What people see in their browser. A screenshot goes on it when there is one. */
  window: (): Piece[] => {
    const top = new Shape();
    top.moveTo(-0.87, 0.44).lineTo(0.87, 0.44).lineTo(0.87, 0.54);
    top.absarc(0.77, 0.54, 0.1, 0, PI / 2, false);
    top.lineTo(-0.77, 0.64);
    top.absarc(-0.77, 0.54, 0.1, PI / 2, PI, false);
    return [
      { shape: cut(card(0, 0, 1.72, 1.26, 0.1), 0.14), tint: WHITE },
      { shape: cut(top, 0.19), tint: NAVY },
      ...[CORAL, YELLOW, MINT].map((tint, i): Piece => ({ shape: cut(disc(-0.74 + i * 0.13, 0.54, 0.04), 0.05, 0.1, 0.012), tint })),
      { shape: cut(card(0.2, 0.54, 0.95, 0.1, 0.048), 0.03, 0.1, 0.008), tint: '#3a549a' },
      { shape: cut(card(-0.42, 0.06, 0.66, 0.56, 0.05), 0.03, 0.075, 0.01), tint: CYAN },
      { shape: cut(card(0.38, 0.24, 0.66, 0.11, 0.05), 0.03, 0.075, 0.01), tint: NAVY },
      ...[0.06, -0.08, -0.22].map((y, i): Piece => ({ shape: cut(card(i === 2 ? 0.27 : 0.38, y, i === 2 ? 0.44 : 0.66, 0.06, 0.028), 0.03, 0.075, 0.008), tint: GREY })),
      { shape: cut(card(-0.5, -0.42, 0.5, 0.16, 0.07), 0.04, 0.08, 0.012), tint: CORAL },
    ];
  },
  /** Somebody's phone, with word from your site on it. */
  phone: (): Piece[] => [
    { shape: cut(card(0, 0, 0.72, 1.36, 0.13), 0.13, 0, 0.03), tint: NAVY },
    { shape: cut(card(0, 0, 0.62, 1.22, 0.09), 0.02, 0.07, 0.006), tint: '#2f7de0' },
    { shape: cut(card(0, 0.28, 0.66, 0.3, 0.06), 0.06, 0.13, 0.016), tint: WHITE, bob: 0.6 },
    { shape: cut(disc(-0.21, 0.28, 0.075), 0.03, 0.17, 0.01), tint: YELLOW, bob: 0.6 },
    { shape: cut(card(0.07, 0.33, 0.34, 0.05, 0.024), 0.02, 0.165, 0.006), tint: NAVY, bob: 0.6 },
    { shape: cut(card(0.03, 0.23, 0.26, 0.045, 0.021), 0.02, 0.165, 0.006), tint: GREY, bob: 0.6 },
    { shape: cut(card(0, -0.5, 0.24, 0.045, 0.021), 0.02, 0.09, 0.006), tint: WHITE },
  ],
  /** A rack of three machines. */
  server: (): Piece[] =>
    [0.4, 0, -0.4].flatMap((y, i): Piece[] => [
      { shape: cut(card(0, y, 1.24, 0.34, 0.06), 0.8, 0, 0.03), tint: i === 1 ? '#dfe8f5' : WHITE },
      { shape: cut(card(0, y, 1.1, 0.2, 0.04), 0.04, 0.4, 0.01), tint: NAVY },
      ...[0, 1, 2, 3].map((n): Piece => ({ shape: cut(card(-0.4 + n * 0.12, y, 0.05, 0.12, 0.02), 0.03, 0.425, 0.008), tint: '#3a549a' })),
      { shape: cut(disc(0.28, y, 0.04), 0.04, 0.43, 0.01), tint: i === 1 ? YELLOW : MINT },
      { shape: cut(disc(0.42, y, 0.04), 0.04, 0.43, 0.01), tint: CYAN },
    ]),
  /** Three drums, one on the next. */
  database: (): Piece[] =>
    [0.4, 0, -0.4].flatMap((y, i): Piece[] => [
      { shape: turned([[0, 0.16], [0.5, 0.16], [0.545, 0.145], [0.56, 0.11], [0.56, -0.11], [0.545, -0.145], [0.5, -0.16], [0, -0.16]], 44, y), tint: ['#8fc4ff', '#5fa4f5', '#3d86e6'][i] },
      { shape: turned([[0.5, 0.05], [0.572, 0.045], [0.572, -0.01], [0.5, -0.015]], 44, y), tint: WHITE },
      { shape: loose(new SphereGeometry(0.045, 12, 8), new Matrix4().makeTranslation(0.3, y - 0.075, 0.485)), tint: i ? MINT : YELLOW },
    ]),
  /** Memory: quick, and close at hand. */
  memory: (): Piece[] => [
    ...[0, 1, 2, 3].flatMap((side) => [-0.27, -0.09, 0.09, 0.27].map((at): Piece => ({ shape: cut(bar([0.5, at], [0.7, at], 0.032), 0.07, 0, 0.012, new Matrix4().makeRotationZ((side * PI) / 2)), tint: GREY }))),
    { shape: cut(card(0, 0, 1.06, 1.06, 0.1), 0.2, 0, 0.03), tint: NAVY },
    { shape: cut(card(0, 0, 0.78, 0.78, 0.07), 0.05, 0.12, 0.014), tint: CORAL },
    { shape: cut(outline([[0.08, 0.32], [-0.2, -0.05], [-0.03, -0.05], [-0.09, -0.32], [0.2, 0.06], [0.03, 0.06]]), 0.07, 0.21, 0.014), tint: YELLOW, bob: 0.5 },
  ],
  /** Work waiting its turn. */
  queue: (): Piece[] => [
    { shape: cut(card(0, -0.3, 1.66, 0.2, 0.095), 0.62, 0, 0.03), tint: NAVY },
    ...[-0.6, -0.2, 0.2, 0.6].map((x): Piece => ({ shape: cut(disc(x, -0.3, 0.062), 0.66, 0, 0.012), tint: GREY })),
    ...[YELLOW, CORAL, MINT].flatMap((tint, i): Piece[] => {
      const x = -0.52 + i * 0.52;
      return [
        { shape: cut(card(x, 0, 0.38, 0.38, 0.04), 0.38, 0, 0.02), tint },
        { shape: cut(card(x, 0, 0.09, 0.38, 0.01), 0.4, 0, 0.008), tint: WHITE },
      ];
    }),
  ],
  /** Whatever does the slow jobs out of sight. */
  worker: (): Piece[] => [
    { shape: cut(cog(0.56, 11, 0.2), 0.26, 0, 0.03, new Matrix4().makeTranslation(-0.16, 0.1, 0)), tint: YELLOW },
    { shape: cut(ring(0.3, 0.2), 0.34, 0, 0.02, new Matrix4().makeTranslation(-0.16, 0.1, 0)), tint: '#ffdf80' },
    { shape: cut(cog(0.34, 8, 0.11), 0.22, 0, 0.025, new Matrix4().makeTranslation(0.5, -0.38, 0.02).multiply(new Matrix4().makeRotationZ(0.28))), tint: CYAN },
  ],
  /** Post on its way out. */
  letter: (): Piece[] => [
    { shape: cut(card(0, 0, 1.4, 0.94, 0.06), 0.1, 0, 0.025), tint: WHITE },
    { shape: cut(outline([[-0.66, 0.43], [0.66, 0.43], [0.05, -0.08], [-0.05, -0.08]]), 0.05, 0.075, 0.016), tint: '#cfe0f7' },
    { shape: cut(disc(0, -0.04, 0.13), 0.06, 0.12, 0.02), tint: CORAL },
  ],
  bell: (): Piece[] => {
    const big = BELL.map(([x, y]): [number, number] => [x * 2, y * 2 - 0.58]);
    return [
      { shape: turned(big, 36), tint: YELLOW, bob: 0.5 },
      { shape: loose(new SphereGeometry(0.13, 18, 12), new Matrix4().makeTranslation(0, -0.5, 0)), tint: CORAL, bob: 0.5 },
      { shape: cut(ring(0.1, 0.055), 0.07, 0, 0.014, new Matrix4().makeTranslation(0, 0.48, 0)), tint: YELLOW, bob: 0.5 },
      ...[-1, 1].map((s): Piece => ({ shape: cut(bar([0.66 * s, 0.16], [0.6 * s, 0.4], 0.035), 0.07, 0, 0.014), tint: WHITE, bob: 0.5 })),
    ];
  },
  /** A page of text or code. */
  file: (paint: readonly string[] = [WHITE, CORAL, CYAN, YELLOW]): Piece[] => {
    const [sheet, a, b, c] = paint;
    const lines: [number, number, number, string][] = [[-0.3, 0.3, 0.2, a], [-0.05, 0.3, 0.24, b], [-0.2, 0.12, 0.24, c], [0.14, 0.12, 0.34, a], [-0.12, -0.06, 0.4, b], [0.25, -0.06, 0.2, c], [-0.2, -0.24, 0.24, a], [0.1, -0.24, 0.24, b], [-0.28, -0.42, 0.24, c]];
    return [
      { shape: cut(outline([[-0.5, -0.66], [0.5, -0.66], [0.5, 0.42], [0.26, 0.66], [-0.5, 0.66]]), 0.1, 0, 0.022), tint: sheet },
      { shape: cut(outline([[0.27, 0.64], [0.27, 0.43], [0.48, 0.43]]), 0.05, 0.065, 0.01), tint: b },
      ...lines.map(([x, y, wide, tint]): Piece => ({ shape: cut(card(x, y, wide, 0.085, 0.04), 0.035, 0.062, 0.01), tint })),
    ];
  },
  /** Something that keeps one thing apart from another. */
  lock: (): Piece[] => {
    const arch = new Shape();
    arch.moveTo(0.33, 0).lineTo(0.33, 0.3);
    arch.absarc(0, 0.3, 0.33, 0, PI, false);
    arch.lineTo(-0.33, 0).lineTo(-0.2, 0).lineTo(-0.2, 0.3);
    arch.absarc(0, 0.3, 0.2, PI, 0, true);
    arch.lineTo(0.2, 0);
    return [
      { shape: cut(arch, 0.14, 0, 0.03), tint: GREY },
      { shape: cut(card(0, -0.24, 0.98, 0.78, 0.1), 0.34, 0, 0.035), tint: YELLOW },
      { shape: cut(disc(0, -0.17, 0.1), 0.05, 0.18, 0.012), tint: NAVY },
      { shape: cut(card(0, -0.32, 0.075, 0.26, 0.03), 0.05, 0.18, 0.012), tint: NAVY },
    ];
  },
  /** A pail of pictures. */
  pictures: (): Piece[] => {
    const leaning = (x: number, y: number, z: number, a: number) => new Matrix4().makeTranslation(x, y, z).multiply(new Matrix4().makeRotationZ(a));
    const photo = (place: Matrix4, sky: string, sun: string): Piece[] => [
      { shape: cut(card(0, 0, 0.62, 0.52, 0.04), 0.05, 0, 0.014, place), tint: WHITE },
      { shape: cut(card(0, 0.01, 0.5, 0.39, 0.02), 0.02, 0.032, 0.005, place), tint: sky },
      { shape: cut(disc(0.1, 0.08, 0.07), 0.02, 0.044, 0.005, place), tint: sun },
    ];
    return [
      { shape: turned([[0, -0.62], [0.36, -0.62], [0.4, -0.58], [0.52, 0.02], [0.57, 0.02], [0.57, 0.09], [0.48, 0.09], [0.35, -0.54], [0, -0.55]], 40), tint: CYAN },
      ...photo(leaning(-0.14, 0.26, -0.12, 0.2), '#2f7de0', YELLOW),
      ...photo(leaning(0.17, 0.2, 0.1, -0.16), CORAL, WHITE),
    ];
  },
  calendar: (): Piece[] => [
    { shape: cut(card(0, -0.05, 1.2, 1.16, 0.08), 0.12, 0, 0.025), tint: WHITE },
    { shape: cut(card(0, 0.42, 1.2, 0.3, 0.08), 0.15, 0, 0.025), tint: CORAL },
    ...[-0.32, 0.32].map((x): Piece => ({ shape: cut(bar([x, 0.5], [x, 0.68], 0.045), 0.1, 0.06, 0.018), tint: NAVY })),
    ...Array.from({ length: 12 }, (_, i): Piece => {
      const [x, y] = [-0.39 + (i % 4) * 0.26, 0.12 - Math.floor(i / 4) * 0.25];
      return { shape: cut(card(x, y, 0.18, 0.17, 0.03), i === 6 ? 0.07 : 0.03, i === 6 ? 0.09 : 0.07, 0.01), tint: i === 6 ? MINT : i === 3 || i === 9 ? YELLOW : '#cfdcef' };
    }),
  ],
  /** A whiteboard with two people at work on it. */
  board: (): Piece[] => [
    { shape: cut(card(0, 0, 1.72, 1.2, 0.08), 0.1, 0, 0.025), tint: WHITE },
    { shape: cut(card(-0.52, 0.26, 0.38, 0.28, 0.03), 0.04, 0.07, 0.01), tint: CYAN },
    { shape: cut(card(0.44, 0.3, 0.38, 0.28, 0.03), 0.04, 0.07, 0.01), tint: YELLOW },
    { shape: cut(card(-0.05, -0.32, 0.42, 0.3, 0.15), 0.04, 0.07, 0.01), tint: MINT },
    { shape: cut(bar([-0.28, 0.27], [0.2, 0.29], 0.016), 0.03, 0.065, 0.006), tint: NAVY },
    { shape: cut(bar([0.4, 0.13], [0.08, -0.14], 0.016), 0.03, 0.065, 0.006), tint: NAVY },
    { shape: cut(bar([-0.48, 0.09], [-0.18, -0.15], 0.016), 0.03, 0.065, 0.006), tint: NAVY },
    { shape: cut(pointer(0.46, 0.1, 0.8), 0.06, 0.2, 0.014), tint: CORAL, bob: 1 },
    { shape: cut(pointer(-0.6, -0.12, 0.8), 0.06, 0.2, 0.014), tint: NAVY, bob: 0.6 },
  ],
  /** A small keyboard, with a few of its keys lit. */
  keyboard: (): Piece[] => [
    { shape: cut(card(0, 0, 1.72, 0.84, 0.09), 0.14, 0, 0.03), tint: NAVY },
    ...[0.255, 0.085, -0.085].flatMap((y, row): Piece[] =>
      Array.from({ length: 9 }, (_, i): Piece => {
        const lit = row === 1 && i === 2 ? CYAN : row === 0 && i === 6 ? YELLOW : row === 2 && i === 4 ? CORAL : WHITE;
        return { shape: cut(card(-0.68 + i * 0.17, y, 0.14, 0.14, 0.03), lit === WHITE ? 0.07 : 0.045, 0.1, 0.014), tint: lit };
      }),
    ),
    ...([[-0.595, 0.31], [0, 0.76], [0.595, 0.31]] as const).map(([x, wide]): Piece => ({ shape: cut(card(x, -0.255, wide, 0.14, 0.03), 0.07, 0.1, 0.014), tint: x ? GREY : WHITE })),
  ],
  parcel: CHARMS.parcel,
  bracket: CHARMS.bracket,
} satisfies Record<string, (paint?: readonly string[]) => Piece[]>;

export type PartKind = keyof typeof PARTS;
