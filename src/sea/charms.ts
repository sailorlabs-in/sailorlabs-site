import { BufferAttribute, type BufferGeometry, BufferGeometry as Geometry, Color, DoubleSide, ExtrudeGeometry, type IUniform, LatheGeometry, Matrix4, Mesh, Path, ShaderMaterial, Shape, SphereGeometry, Vector2 } from 'three';
import { barycentric } from './bary';
import { LIGHT } from './kit';
import { paper } from './shaders';
import { rounded } from './skins';

const { sin, cos, PI, hypot, atan2 } = Math;

export const PAINT = { white: '#f4f7fb', navy: '#1b2f63', yellow: '#ffc72e', coral: '#ff6b4a', cyan: '#5fe3ff', mint: '#6fe3b4', grey: '#b9c8de' } as const;
const { white: WHITE, navy: NAVY, yellow: YELLOW, coral: CORAL, cyan: CYAN, mint: MINT, grey: GREY } = PAINT;

export interface Piece {
  /** Loose triangles, nine numbers each. */
  shape: Float32Array;
  tint: string;
  /** How far it bobs on its own, while the rest holds still. */
  bob?: number;
}

export const loose = (g: BufferGeometry, place?: Matrix4) => {
  const flat = g.index ? g.toNonIndexed() : g;
  if (place) flat.applyMatrix4(place);
  // A lathe pinches to a point at its ends and leaves triangles with no size there.
  const p = flat.getAttribute('position').array;
  const kept: number[] = [];
  for (let i = 0; i < p.length; i += 9) {
    const [ax, ay, az, bx, by, bz] = [p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2], p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]];
    if (hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) > 1e-9) kept.push(...p.slice(i, i + 9));
  }
  return Float32Array.from(kept);
};

/** A shape cut from a thick board with softened edges, its middle at `z`. */
export function cut(shape: Shape, thick: number, z = 0, soft = 0.02, place?: Matrix4) {
  const g = new ExtrudeGeometry(shape, { depth: thick - soft * 2, bevelSize: soft, bevelThickness: soft, bevelOffset: -soft, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, z - thick / 2 + soft);
  return loose(g, place);
}

/** A box with rounded corners, from its middle and its size. */
export function card(x: number, y: number, wide: number, high: number, corner: number) {
  const [l, r, b, t] = [x - wide / 2, x + wide / 2, y - high / 2, y + high / 2];
  const s = new Shape();
  s.moveTo(l + corner, b).lineTo(r - corner, b);
  s.absarc(r - corner, b + corner, corner, -PI / 2, 0, false);
  s.lineTo(r, t - corner);
  s.absarc(r - corner, t - corner, corner, 0, PI / 2, false);
  s.lineTo(l + corner, t);
  s.absarc(l + corner, t - corner, corner, PI / 2, PI, false);
  s.lineTo(l, b + corner);
  s.absarc(l + corner, b + corner, corner, PI, PI * 1.5, false);
  return s;
}

export const disc = (x: number, y: number, r: number) => {
  const s = new Shape();
  s.absarc(x, y, r, 0, PI * 2, false);
  return s;
};

/** A bar with round ends, from one point to another. */
export function bar([ax, ay]: [number, number], [bx, by]: [number, number], r: number) {
  const a = atan2(by - ay, bx - ax);
  const s = new Shape();
  s.absarc(bx, by, r, a - PI / 2, a + PI / 2, false);
  s.absarc(ax, ay, r, a + PI / 2, a + PI * 1.5, false);
  s.closePath();
  return s;
}

export const outline = (points: [number, number][]) => new Shape(points.map(([x, y]) => new Vector2(x, y)));

/** The solid thing beside each kind of thing SailorLabs provides. About one unit across, facing +z. */
export const CHARMS = {
  /** A browser window with a page in it, and a pointer in front. */
  window: (): Piece[] => {
    const top = new Shape();
    top.moveTo(-0.6, 0.24).lineTo(0.6, 0.24).lineTo(0.6, 0.36);
    top.absarc(0.5, 0.36, 0.1, 0, PI / 2, false);
    top.lineTo(-0.5, 0.46);
    top.absarc(-0.5, 0.36, 0.1, PI / 2, PI, false);
    return [
      { shape: cut(card(0, 0, 1.18, 0.9, 0.1), 0.12), tint: WHITE },
      { shape: cut(top, 0.16), tint: NAVY },
      ...[CORAL, YELLOW, MINT].map((tint, i): Piece => ({ shape: cut(disc(-0.47 + i * 0.13, 0.35, 0.042), 0.05, 0.085, 0.012), tint })),
      { shape: cut(card(0.2, 0.35, 0.56, 0.09, 0.044), 0.03, 0.085, 0.008), tint: '#3a549a' },
      // A picture of the sun over the sea
      { shape: cut(card(-0.28, -0.03, 0.46, 0.36, 0.05), 0.04, 0.07, 0.012), tint: CYAN },
      { shape: cut(disc(-0.18, 0.05, 0.065), 0.03, 0.09, 0.008), tint: YELLOW },
      { shape: cut(outline([[-0.48, -0.17], [-0.08, -0.17], [-0.08, -0.08], [-0.18, -0.04], [-0.3, -0.1], [-0.4, -0.05], [-0.48, -0.08]]), 0.03, 0.09, 0.006), tint: '#2f7de0' },
      { shape: cut(card(0.27, 0.1, 0.42, 0.07, 0.034), 0.03, 0.07, 0.008), tint: NAVY },
      { shape: cut(card(0.27, -0.03, 0.42, 0.05, 0.024), 0.03, 0.07, 0.008), tint: GREY },
      { shape: cut(card(0.2, -0.13, 0.28, 0.05, 0.024), 0.03, 0.07, 0.008), tint: GREY },
      { shape: cut(card(-0.36, -0.32, 0.3, 0.12, 0.058), 0.05, 0.075, 0.014), tint: CORAL },
      // The pointer
      { shape: cut(outline([[0.2, -0.1], [0.2, -0.6], [0.315, -0.49], [0.39, -0.65], [0.475, -0.61], [0.4, -0.455], [0.555, -0.445]]), 0.09, 0.2, 0.02), tint: YELLOW, bob: 1 },
    ];
  },
  /** An open box with a bell coming out of it. */
  parcel: (): Piece[] => {
    const [half, low, high, thick] = [0.36, -0.55, 0.02, 0.045];
    const sides = [0, 1, 2, 3].flatMap((i): Piece[] => {
      const turned = new Matrix4().makeRotationY((i * PI) / 2);
      const wall = new Matrix4().makeTranslation(0, 0, half - thick / 2);
      // Each flap hangs open from the top of its wall.
      const flap = new Matrix4().makeTranslation(0, high - 0.01, half - thick / 2).multiply(new Matrix4().makeRotationX(i % 2 ? 1.95 : 2.15));
      return [
        { shape: cut(card(0, (low + high) / 2, half * 2, high - low, 0.03), thick, 0, 0.014, turned.clone().multiply(wall)), tint: '#f2ae3d' },
        { shape: cut(card(0, -0.13, half * 1.9, 0.26, 0.03), thick * 0.8, 0, 0.012, turned.clone().multiply(flap).multiply(new Matrix4().makeRotationX(PI))), tint: '#ffcb62' },
      ];
    });
    const flat = new Matrix4().makeTranslation(0, low + 0.03, 0).multiply(new Matrix4().makeRotationX(-PI / 2));
    const profile = [[0, 0.5], [0.05, 0.495], [0.1, 0.47], [0.145, 0.42], [0.165, 0.34], [0.175, 0.24], [0.2, 0.16], [0.245, 0.1], [0.25, 0.075], [0.23, 0.06], [0, 0.07]];
    const ring = new Shape();
    ring.absarc(0, 0.525, 0.05, 0, PI * 2, false);
    const hole = new Path();
    hole.absarc(0, 0.525, 0.028, 0, PI * 2, true);
    ring.holes.push(hole);
    return [
      ...sides,
      { shape: cut(card(0, 0, half * 1.95, half * 1.95, 0.03), 0.04, 0, 0.01, flat), tint: '#b9772a' },
      // Tape down the front, and a label
      { shape: cut(card(0, -0.115, 0.13, 0.25, 0.012), 0.016, half + 0.004, 0.004), tint: WHITE },
      { shape: cut(card(0.17, -0.42, 0.26, 0.15, 0.02), 0.016, half + 0.004, 0.004), tint: WHITE },
      { shape: cut(card(0.14, -0.395, 0.16, 0.026, 0.012), 0.012, half + 0.014, 0.003), tint: NAVY },
      { shape: cut(card(0.115, -0.445, 0.11, 0.026, 0.012), 0.012, half + 0.014, 0.003), tint: GREY },
      { shape: loose(new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 28)), tint: CORAL, bob: 1 },
      { shape: loose(new SphereGeometry(0.06, 14, 10), new Matrix4().makeTranslation(0, 0.045, 0)), tint: NAVY, bob: 1 },
      { shape: cut(ring, 0.04, 0, 0.008), tint: CORAL, bob: 1 },
    ];
  },
  /** The mark that opens and closes a piece of code. */
  bracket: (): Piece[] => [
    ...[-1, 1].flatMap((s) => [1, -1].map((v): Piece => ({ shape: cut(bar([0.55 * s, 0], [0.29 * s, 0.3 * v], 0.085), 0.2, 0, 0.035), tint: CYAN }))),
    { shape: cut(bar([-0.1, -0.4], [0.1, 0.4], 0.08), 0.2, 0.06, 0.035), tint: YELLOW, bob: 0.7 },
  ],
  /** An open book: hard covers, two blocks of curved pages, and one page on its way over. */
  book: (): Piece[] => {
    const wide = 0.58;
    const page = (x: number) => 0.07 + 0.13 * sin(PI * (x / wide) ** 0.55);
    const steps = Array.from({ length: 15 }, (_, i) => (i / 14) * wide);
    /** Something laid on the pages, following their curve. */
    const laid = (s: number, from: number, to: number, y: number, high: number) => {
      const at = Array.from({ length: 9 }, (_, i) => from + ((to - from) * i) / 8);
      return Float32Array.from(
        at.slice(1).flatMap((b, i) => {
          const a = at[i];
          const [p, q, r, t] = [[a * s, y, page(a) + 0.006], [b * s, y, page(b) + 0.006], [b * s, y + high, page(b) + 0.006], [a * s, y + high, page(a) + 0.006]];
          return [p, q, r, p, r, t].flat();
        }),
      );
    };
    /** From a shape seen from above to one standing up. */
    const upright = new Matrix4().makeRotationX(PI / 2);
    const turning = Array.from({ length: 11 }, (_, i) => {
      const k = i / 10;
      return [0.02 + 0.3 * k + 0.05 * sin(k * PI), 0.08 + 0.42 * sin(k * 1.35)];
    });
    return [
      ...[1, -1].flatMap((s): Piece[] => {
        const block = outline([...steps.map((x): [number, number] => [x * s, page(x)]), [wide * s, 0.02], [0, 0.02]]);
        const cover = new Matrix4().makeRotationY(-0.03 * s);
        return [
          { shape: cut(card(0.325 * s, 0, 0.66, 0.92, 0.04), 0.045, -0.01, 0.014, cover), tint: CORAL },
          { shape: cut(block, 0.8, 0, 0.006, upright), tint: '#fff8e8' },
          ...[0.2, 0.11, 0.02, -0.07, -0.16, -0.25].map((y, i): Piece => ({ shape: laid(s, 0.12, i === 2 || i === 5 ? 0.34 : 0.5, y, 0.034), tint: GREY })),
        ];
      }),
      { shape: laid(-1, 0.12, 0.38, 0.285, 0.05), tint: NAVY },
      { shape: cut(card(0, 0, 0.1, 0.92, 0.03), 0.05, -0.02, 0.014), tint: '#d94f31' },
      // The page being turned
      {
        shape: Float32Array.from(
          turning.slice(1).flatMap(([bx, bz], i) => {
            const [ax, az] = turning[i];
            return [ax, -0.37, az, bx, -0.37, bz, bx, 0.37, bz, ax, -0.37, az, bx, 0.37, bz, ax, 0.37, az];
          }),
        ),
        tint: '#fffdf6',
      },
      { shape: cut(outline([[-0.055, -0.38], [0.015, -0.38], [0.015, -0.62], [-0.02, -0.575], [-0.055, -0.62]]), 0.014, 0.075, 0.003), tint: YELLOW },
    ];
  },
} satisfies Record<string, () => Piece[]>;

export type Charm = keyof typeof CHARMS;

const vertex = /* glsl */ `
attribute vec3 bary;
attribute vec4 tint; // colour, and how far it bobs
uniform float uTime;
varying vec3 vWorld;
varying vec3 vBody;
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vNormal;
void main() {
  vec4 world = modelMatrix * vec4(position + vec3(0.0, sin(uTime * 1.5) * 0.035 * tint.w, 0.0), 1.0);
  vWorld = world.xyz;
  vBody = position;
  vBary = bary;
  vTint = tint.rgb;
  vNormal = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const fragment = /* glsl */ `
varying vec3 vWorld;
varying vec3 vBody;
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vNormal;
#ifdef PART
  uniform float uDim; // how far it has sunk into the water
  uniform float uGlow;
#endif
${LIGHT}
${paper}
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  look /= dist;
  vec3 n = normalize(vNormal);
  if (dot(n, look) > 0.0) n = -n;
  // Folded from stiff, coloured paper, like everything that's made here.
  vec3 sheet = fibres(vTint, vec2(vBody.x + vBody.z * 0.7, vBody.y - vBody.z * 0.5) * 0.8);
  vec3 e = smoothstep(vec3(0.0), fwidth(vBary) * 1.4, vBary);
  vec3 c = held(sheet, n, 1.0, 0.25, vWorld);
  c += (uWaterTop + 0.1) * pow(max(0.0, 1.0 - abs(dot(n, look))), 3.0) * 0.22;
  #ifdef PART
    c += (vTint * 0.5 + 0.08) * uGlow * (0.35 + 0.65 * pow(max(0.0, 1.0 - abs(dot(n, look))), 1.5));
    c = sunk(c, look, uDim);
  #endif
  #ifdef LOST
    // It has been down here a while: silt in the folds, and only the lamp to see it by.
    float silt = smoothstep(0.35, 0.75, noise(vBody.xz * 2.3 + 3.0) * 0.7 + 0.3 * n.y);
    vec3 old = mix(sheet * vec3(0.80, 0.82, 0.74), vec3(0.34, 0.31, 0.24), silt * 0.45) * (0.9 + 0.1 * min(min(e.x, e.y), e.z));
    gl_FragColor = sea(lit(old, n, 0.55 + 0.45 * smoothstep(-0.4, 1.2, vBody.y), 0.5, vWorld), vWorld, edges(vBary));
  #else
    gl_FragColor = vec4(planned(c, edges(vBary), dist), 1.0);
  #endif
  #include <colorspace_fragment>
}`;

/** Puts the pieces of a model together. A `part` can dim and glow on its own. One that's `lost` lies on the seabed, in whatever light there is. */
export function assemble(pieces: readonly Piece[], shared: Record<string, IUniform>, as: 'whole' | 'part' | 'lost' = 'whole') {
  const position = Float32Array.from(pieces.flatMap((p) => Array.from(p.shape)));
  const tint = pieces.flatMap(({ shape, tint, bob = 0 }) => {
    const { r, g, b } = new Color(tint);
    return Array.from({ length: shape.length / 3 }, () => [r, g, b, bob]).flat();
  });
  const geometry = new Geometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(rounded(position, 40), 3));
  geometry.setAttribute('tint', new BufferAttribute(Float32Array.from(tint), 4));
  geometry.setAttribute('bary', barycentric(position.length / 3));
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, defines: as === 'whole' ? {} : { [as.toUpperCase()]: 1 }, uniforms: shared, side: DoubleSide }));
  mesh.frustumCulled = false;
  return mesh;
}

export function createCharm(kind: Charm, shared: Record<string, IUniform>) {
  const mesh = assemble(CHARMS[kind](), shared);
  mesh.visible = false;
  return mesh;
}
