import { BufferAttribute, BufferGeometry, Color, Data3DTexture, DoubleSide, type IUniform, LinearFilter, Mesh, RedFormat, RepeatWrapping, type Scene, ShaderMaterial, Vector3 } from 'three';
import { barycentric } from './bary';
import { whale } from './creatures';
import { ball, type Face, type Point, smooth, tube } from './rig';
import { createSeal } from './seal';
import type { Pose } from './journey';
import { type Box, coastAt, type Dive, diveAt } from './open-water';
import { LIGHT } from './kit';
import { embossed, rounded } from './skins';
import { waveAt } from './waves';

const { sin, cos, max, min, hypot, floor, PI } = Math;
const TURN = 2 * PI;

/** What something is made of. The number picks the texture in the shader. */
const KIND = { plain: 0, ground: 1, stone: 2, bark: 3, leaf: 4, hide: 5 } as const;

const landVertex = /* glsl */ `
attribute vec3 bary;
attribute vec3 tint;
attribute vec2 stuff; // how far the wind moves it, and what it's made of
uniform float uTime;
varying vec3 vWorld;
varying vec3 vRest; // before the wind, so its texture stays put
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vNormal;
varying float vKind;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  float wind = sin(uTime * 0.9 + world.x * 0.35) + 0.5 * sin(uTime * 2.1 + world.x * 0.9 + world.z);
  world.xyz += vec3(wind, -0.35 * wind, 0.4 * wind) * stuff.x * 0.16;
  vWorld = world.xyz;
  vRest = position;
  vBary = bary;
  vTint = tint;
  vKind = stuff.y;
  vNormal = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const landFragment = /* glsl */ `
varying vec3 vWorld;
varying vec3 vRest;
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vNormal;
varying float vKind;
${LIGHT}
${embossed}
float three(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 3.7) * 0.28 + noise(p * 4.3 + 8.1) * 0.14; }
/** Each kind returns its colour, and in w how high the surface stands there. */
vec4 ground(vec3 p, float up) {
  float broad = three(p.xz * 0.55);
  float fine = noise(p.xz * 3.1 + 9.0) * 0.6 + noise(p.xz * 7.3) * 0.4;
  float ripple = 0.5 + 0.5 * sin(p.x * 9.0 + p.z * 21.0 + broad * 12.0);
  vec4 sand = vec4(mix(vec3(0.80, 0.62, 0.36), vec3(0.98, 0.86, 0.62), 0.35 + 0.65 * fine) * (0.94 + 0.08 * ripple), 0.04 * ripple);
  // Meadow and scrub, in patches.
  vec3 green = mix(vec3(0.05, 0.19, 0.06), vec3(0.23, 0.45, 0.10), smoothstep(0.25, 0.62, broad));
  green = mix(green, vec3(0.42, 0.52, 0.14), smoothstep(0.4, 0.8, noise(p.xz * 1.3 + 40.0)) * 0.7);
  float tufts = noise(p.xz * 9.0) * 0.6 + noise(p.xz * 19.0) * 0.4;
  vec4 grass = vec4(green * (0.6 + 0.75 * tufts), tufts * 0.12);
  float beds = noise(vec2(p.y * 6.0 + broad * 3.0, broad * 4.0));
  vec4 cliff = vec4(mix(vec3(0.20, 0.17, 0.16), vec3(0.52, 0.46, 0.40), beds * 0.6 + fine * 0.5), beds * 0.2 + fine * 0.1);
  vec4 c = mix(sand, grass, smoothstep(0.48, 0.72, p.y + (broad - 0.45) * 0.55));
  return mix(c, cliff, smoothstep(0.62, 0.46, up + (fine - 0.45) * 0.35) * smoothstep(0.5, 0.9, p.y));
}
uniform highp sampler3D uBlock;
/** The same bumps, looked up in a block made beforehand. Far cheaper, but too coarse for the biggest shapes. */
float dust(vec3 p) {
  vec3 i = floor(p);
  vec3 f = p - i;
  return texture(uBlock, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 48.0).r;
}
float grain3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 q = i.xy + i.z * vec2(37.0, 17.0);
  vec2 o = q + vec2(37.0, 17.0);
  float low = mix(mix(hash(q), hash(q + vec2(1, 0)), f.x), mix(hash(q + vec2(0, 1)), hash(q + vec2(1, 1)), f.x), f.y);
  float high = mix(mix(hash(o), hash(o + vec2(1, 0)), f.x), mix(hash(o + vec2(0, 1)), hash(o + vec2(1, 1)), f.x), f.y);
  return mix(low, high, f.z);
}
/** How high weathered rock stands, down to its grain: x is the height, y how deep in a crack. The second number fades what a pixel can't hold. */
vec2 weathered(vec3 p, float fine) {
  float broad = grain3(p * 4.2);
  float lumps = dust(p * 11.0 + broad * 2.0);
  float pits = dust(p * 31.0);
  float grit = dust(p * 88.0) * fine;
  // It splits along planes, two sets of them, and not everywhere.
  float split = min(abs(fract(dot(p, vec3(0.9, 0.5, 0.4)) * 1.15 + broad * 0.22) - 0.5), abs(fract(dot(p, vec3(-0.5, 0.35, 0.95)) * 0.9 + lumps * 0.12 + 0.3) - 0.5) + 0.004);
  float crack = (1.0 - smoothstep(0.0, 0.014, split)) * smoothstep(0.42, 0.6, grain3(p * 2.2 + 30.0));
  float bed = abs(fract(p.y * 7.0 + broad * 1.3) - 0.5) * 2.0;
  float high = broad * 0.05 + lumps * 0.034 + pits * pits * 0.017 + grit * 0.0052 - crack * 0.03 + smoothstep(0.0, 0.25, bed) * 0.012;
  return vec2(high, crack);
}
/** Rock close by: its true shape is worked out for each pixel, so it stays sharp. Turns the normal with the surface. */
vec3 rockface(vec3 p, inout vec3 n, float dist, float above) {
  float fine = 1.0 - smoothstep(6.0, 13.0, dist);
  vec2 here = weathered(p, fine);
  float e = max(0.0035, dist * 0.0009);
  vec3 slope = vec3(weathered(p + vec3(e, 0.0, 0.0), fine).x, weathered(p + vec3(0.0, e, 0.0), fine).x, weathered(p + vec3(0.0, 0.0, e), fine).x) - here.x;
  slope /= e;
  vec3 flatter = n;
  n = normalize(n - 1.15 * (slope - dot(slope, n) * n));
  // Salt and pepper minerals in grey stone, warmer where iron has leached out.
  float speck = dust(p * 150.0 + 7.0);
  float tone = dust(p * 2.1 + 20.0);
  vec3 c = vTint * mix(vec3(0.72, 0.74, 0.80), vec3(1.10, 1.02, 0.92), tone);
  c = mix(c, vec3(0.50, 0.33, 0.20), smoothstep(0.58, 0.82, dust(p * vec3(3.2, 9.0, 3.2) + 40.0)) * 0.45);
  c *= 0.62 + here.x * 6.2;
  c *= 1.0 + (smoothstep(0.62, 0.8, speck) * 0.16 - smoothstep(0.36, 0.2, speck) * 0.14) * fine;
  c *= 1.0 - here.y * 0.45;
  // Broad planes of cool and warm, laid on with a wide brush.
  c = gouache(c * mix(vec3(0.82, 0.92, 1.12), vec3(1.16, 1.02, 0.84), smoothstep(0.35, 0.65, dust(p * 1.3 + 3.0))), p, 2.2);
  // Lichen grows in crusts with a crisp, crumbled edge.
  float crust = dust(p * 5.2 + 61.0) * 0.72 + dust(p * 34.0) * 0.28;
  float dry = smoothstep(0.45, 0.7, above);
  c = mix(c, vec3(0.62, 0.40, 0.12) * (0.7 + 0.5 * speck), smoothstep(0.66, 0.71, crust) * dry * 0.7);
  float pale = dust(p * 6.4 + 90.0) * 0.7 + dust(p * 41.0) * 0.3;
  c = mix(c, vec3(0.70, 0.76, 0.66) * (0.7 + 0.5 * speck), smoothstep(0.65, 0.675, pale) * dry * 0.8);
  // Moss lies in the hollows on top, in tufts.
  float tuft = dust(p * vec3(95.0, 40.0, 95.0));
  float moss = smoothstep(0.52, 0.62, dust(p * 3.4 + 12.0) * 0.72 + dust(p * 24.0) * 0.28) * smoothstep(0.62, 0.86, abs(flatter.y));
  c = mix(c, mix(vec3(0.05, 0.11, 0.03), vec3(0.20, 0.30, 0.08), tuft), moss * dry * 0.85);
  // Barnacles and weed where the tide comes and goes.
  // They crowd together in colonies, big ones and small.
  vec3 q = p * 21.0 + 0.8 * (dust(p * 9.0) - 0.5);
  vec3 cell = floor(q);
  float grown = 0.5 + 0.75 * hash(cell.yx + cell.z * 9.0);
  vec3 middle = 0.5 + (0.9 - 0.62 * grown) * (vec3(hash(cell.xy + cell.z), hash(cell.yz + cell.x * 3.0), hash(cell.zx + cell.y * 7.0)) - 0.5);
  vec3 out_ = (fract(q) - middle) / grown;
  float ring = length(out_);
  float colony = smoothstep(0.5, 0.62, dust(p * 2.7 + 50.0) * 0.75 + dust(p * 12.0) * 0.25);
  float tide = smoothstep(0.62, 0.3, above + (tone - 0.5) * 0.3);
  float shell = step(0.24, hash(cell.xz + cell.y * 5.0)) * smoothstep(0.43, 0.36, ring) * tide * fine * colony;
  // A ribbed cone with a dark slit at the top, darker at its foot.
  float ribs = 0.82 + 0.18 * sin(atan(out_.x + out_.z, out_.y) * 7.0);
  vec3 chalk = mix(vec3(0.74, 0.73, 0.66), vec3(0.58, 0.55, 0.52), hash(cell.xz + 4.0)) * ribs * (1.0 - 0.55 * smoothstep(0.24, 0.43, ring));
  c = mix(c, mix(vec3(0.11, 0.12, 0.13), chalk, smoothstep(0.07, 0.14, ring)), shell * 0.9);
  c = mix(c, vec3(0.07, 0.12, 0.05) * (0.7 + tuft), smoothstep(0.3, 0.05, above + (tone - 0.5) * 0.25) * (1.0 - shell) * 0.72);
  return c;
}
vec4 stone(vec3 p, float up) {
  vec2 q = vec2(p.x + p.z * 0.7, p.y - p.z * 0.45);
  float rough = three(q * 3.0);
  float grit = noise(q * 17.0 + 5.0) * 0.55 + noise(q * 41.0) * 0.4;
  // Laid down in beds, then split by cracks.
  float beds = noise(vec2(p.y * 13.0 + rough * 4.0, rough * 2.0));
  float crack = smoothstep(0.0, 0.05, abs(noise(q * 2.3 + rough * 1.6) - 0.5)) * smoothstep(0.0, 0.04, abs(noise(q.yx * 4.1 + 17.0) - 0.5) + 0.012);
  vec3 c = vTint * (0.55 + 0.5 * rough + 0.35 * grit) * (0.82 + 0.3 * beds) * (0.5 + 0.5 * crack);
  c = mix(c, vec3(0.62, 0.50, 0.30), smoothstep(0.62, 0.8, noise(q * 5.0 + 30.0) * 0.7 + grit * 0.4) * 0.55); // lichen
  c = mix(c, vec3(0.16, 0.30, 0.10) * (0.6 + grit), smoothstep(0.55, 0.9, up) * smoothstep(0.42, 0.6, rough) * 0.75);
  return vec4(c, rough * 0.1 + grit * 0.035 + beds * 0.03 + crack * 0.03);
}
vec4 bark(vec3 p) {
  // The scars of old leaves, ring over ring.
  float ring = fract(p.y * 4.2 + 0.25 * noise(p.xz * 14.0 + p.y));
  float fibre = noise(vec2((p.x + p.z) * 34.0, p.y * 7.0));
  return vec4(vTint * (0.5 + 0.45 * smoothstep(0.0, 0.3, ring) + 0.4 * fibre), smoothstep(0.0, 0.3, ring) * 0.05 + fibre * 0.02);
}
vec4 hide(vec3 p) {
  vec2 q = vec2(p.x + p.z * 0.6, p.y * 1.2 - p.z * 0.4);
  float spots = smoothstep(0.56, 0.68, noise(q * 17.0) * 0.65 + noise(q * 39.0) * 0.35);
  float hair = noise(vec2(q.x * 26.0, q.y * 120.0));
  return vec4(vTint * (1.0 - 0.48 * spots) * (0.86 + 0.24 * hair), hair * 0.003);
}
void main() {
  // Only what stands out of the water is mirrored in it.
  if (uFlip < 0.0 && vWorld.y > seaHeight(vWorld.xz, uTime) + 0.05) discard;
  vec3 look = vWorld - uEye;
  float dist = length(look);
  look /= dist;
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(n, look) > 0.0) n = -n;
  vec3 soft = normalize(vNormal);
  n = normalize(dot(soft, n) < 0.0 ? -soft : soft);
  vec3 up = vec3(1.0, uFlip, 1.0);
  float level = abs(n.y);
  vec4 made = vec4(vTint, 0.0);
  float gloss = 0.0;
  // The waves break up the reflection, so there it only needs its colours.
  if (uFlip < 0.0) made.rgb = vKind > 0.5 && vKind < 1.5 ? mix(vec3(0.9, 0.76, 0.5), vec3(0.15, 0.34, 0.09), smoothstep(0.4, 0.8, vRest.y)) : vTint * 0.8;
  else if (vKind > 4.5) { made = hide(vRest); gloss = 0.5; }
  else if (vKind > 3.5) made.rgb *= 0.72 + 0.5 * noise(vRest.xz * 7.0 + vRest.y * 5.0);
  else if (vKind > 2.5) made = bark(vRest);
  else if (vKind > 1.5 && dist < 16.0) { made.rgb = rockface(vRest, n, dist, vWorld.y); gloss = 0.14; }
  else if (vKind > 1.5) { made = stone(vRest, level); gloss = 0.16; }
  else if (vKind > 0.5) made = ground(vRest, level);
  // Rough up close. From afar the bumps are finer than a pixel, so they go.
  vec3 smoothed = n;
  if (made.w > 0.0) n = embossed(n, vWorld, made.w * exp(-dist * 0.012), 1.0);
  vec3 up_ = up;
  float leaf = step(3.5, vKind) * step(vKind, 4.5);
  vec3 c = lit(made.rgb, n, 1.0, leaf * 0.9, vWorld);
  float ahead = max(dot(look, uLightDir), 0.0);
  // The sun is behind it all, so it shines through leaves and catches edges.
  if (vKind > 3.5 && vKind < 4.5) c += made.rgb * vec3(1.0, 1.05, 0.5) * uLightColor * ahead * (0.35 + 0.3 * abs(dot(n, uLightDir)));
  c += uLightColor * pow(1.0 - clamp(dot(n, -look), 0.0, 1.0), 3.0) * ahead * mix(0.32, 0.5, uNight);
  // Dark and wet where the waves reach, with a line of weed and a little foam.
  float wash = 1.0;
  float damp = 0.0;
  if (uFlip > 0.0 && vWorld.y < 1.2) {
    wash = vWorld.y - seaHeight(vWorld.xz, uTime);
    damp = 1.0 - smoothstep(0.02, 0.35, wash + (noise(vRest.xz * 6.0) - 0.5) * 0.16);
    c *= 1.0 - 0.42 * damp;
    c = mix(c, vec3(0.93, 0.97, 1.0) * mix(1.0, 0.4, uNight), smoothstep(0.045, 0.0, abs(wash - 0.012)) * smoothstep(0.4, 0.75, noise(vRest.xz * 8.0 + uTime * 0.2)) * 0.5);
  }
  if (gloss + damp > 0.0) c += uLightColor * pow(max(dot(reflect(look, normalize(n + smoothed * 2.5)), normalize(FILL * up_ + vec3(0.0, 0.4 * uFlip, 0.0))), 0.0), 22.0) * (gloss + damp * 0.35) * mix(0.8, 0.3, uNight);
  // Where the triangles are smaller than a few pixels, their outlines would fill the drawing in.
  vec3 step3 = fwidth(vBary);
  float line = edges(vBary) * (1.0 - smoothstep(0.12, 0.4, max(step3.x, max(step3.y, step3.z))));
  gl_FragColor = sea(c, vWorld, line * exp(-dist * 0.012));
  #include <colorspace_fragment>
}`;

/** Something for the wind and the light: faces, their colour, what they're made of, and how much each corner gives. */
interface Stuff {
  faces: Face[];
  tint: string | ((middle: Point) => string);
  kind?: number;
  bend?: (p: Point) => number;
}

/** The same numbers each time, so the coast looks as it did last time. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Smooth random heights between -1 and 1, the same at the same place. */
function bumps(x: number, y: number, z: number) {
  const [i, j, k] = [floor(x), floor(y), floor(z)];
  const [u, v, w] = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t));
  const at = (a: number, b: number, c: number) => {
    const s = sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - floor(s);
  };
  const row = (b: number, c: number) => at(i, b, c) + (at(i + 1, b, c) - at(i, b, c)) * u;
  const [low, high] = [k, k + 1].map((c) => row(j, c) + (row(j + 1, c) - row(j, c)) * v);
  return (low + (high - low) * w) * 2 - 1;
}
/** Bumps on bumps. */
const rough = (x: number, y: number, z: number, layers = 4) => {
  let [sum, size] = [0, 0.5];
  for (let i = 0; i < layers; i++) {
    sum += bumps(x, y, z) * size;
    [x, y, z, size] = [x * 2.03 + 11.3, y * 2.03 + 5.1, z * 2.03 + 7.7, size / 2];
  }
  return sum;
};

const loose = (soup: Float32Array): Face[] => Array.from({ length: soup.length / 9 }, (_, t) => [0, 3, 6].map((k) => [soup[t * 9 + k], soup[t * 9 + k + 1], soup[t * 9 + k + 2]] as Point) as Face);
/** Turned about the vertical, stretched and moved. */
const put = (faces: Face[], [x, y, z]: Point, [w, h, d]: Point, turn = 0): Face[] =>
  faces.map((f) => f.map(([a, b, c]): Point => [x + (a * cos(turn) + c * sin(turn)) * w, y + b * h, z + (c * cos(turn) - a * sin(turn)) * d]) as Face);
/** Squares between rows of points, each cut in two. */
const mesh = (rows: Point[][], round = false): Face[] =>
  rows.slice(1).flatMap((b, r) => {
    const a = rows[r];
    return Array.from({ length: a.length - (round ? 0 : 1) }, (_, i): Face[] => {
      const j = (i + 1) % a.length;
      return [[a[i], b[i], b[j]], [a[i], b[j], a[j]]];
    }).flat();
  });

/** A hill with a beach round it. `lift` gives its height at a place, so trees know where to stand. */
export function island(wide: number, high: number, seed: number, sides = 112, rings = 38) {
  const r = dice(seed);
  const [p, q, s] = [r() * TURN, r() * TURN, r() * TURN];
  const shore = (a: number) => wide * (1 + 0.14 * sin(2 * a + p) + 0.09 * sin(3 * a + q) + 0.04 * sin(7 * a + s) + 0.018 * sin(17 * a + p));
  const lift = (x: number, z: number) => {
    const a = Math.atan2(z, x);
    const k = hypot(x, z) / shore(a);
    // Two humps, one lower than the other, with ridges running down them.
    const hump = (ox: number, oz: number, size: number) => Math.exp(-(((x / wide - ox) ** 2 + (z / wide - oz) ** 2) / size));
    const ridges = 1 - 2 * Math.abs(rough(x * 0.42 + seed, 0, z * 0.42));
    const hill = high * (0.95 * hump(-0.16, -0.12, 0.09) + 0.5 * hump(0.34, 0.06, 0.05)) * (0.86 + 0.24 * ridges + 0.06 * rough(x * 1.9, seed, z * 1.9));
    const inland = 1 - smooth((k - 0.35) / 0.5);
    return 0.62 * (1 - smooth((k - 0.55) / 0.5)) - 0.75 * smooth((k - 0.8) / 0.25) + hill * inland + 0.09 * rough(x * 1.4, 3, z * 1.4) * (1 - smooth((k - 0.8) / 0.2));
  };
  const rows = Array.from({ length: rings + 1 }, (_, j) =>
    Array.from({ length: sides }, (_, i): Point => {
      const a = (i / sides) * TURN;
      const far = max(0.001, j / rings) * shore(a) * 1.04;
      return [cos(a) * far, lift(cos(a) * far, sin(a) * far), sin(a) * far];
    }),
  );
  const ground: Stuff = { faces: mesh(rows, true), tint: '#ffffff', kind: KIND.ground };
  return { lift, ground };
}

/** Which way the trade wind has leant every tree on the coast: out to the left. */
const LEE = PI - 0.25;
/** A coconut palm: a ringed trunk, and fronds with every leaflet cut out. `turn` is which way it grew before the wind had its say. */
function palm([x, y, z]: Point, high: number, lean: number, turn: number): Stuff[] {
  const [dx, dz] = [cos(turn) * lean * 0.45 + cos(LEE) * high * 0.24, sin(turn) * lean * 0.45 + sin(LEE) * high * 0.24];
  const steps = 26;
  const path = Array.from({ length: steps + 1 }, (_, i): Point => {
    const k = i / steps;
    // It bows over, then reaches for the light again.
    const bow = k * k * (1.35 - 0.35 * k * k);
    return [x + dx * bow, y - 0.15 + high * k, z + dz * bow];
  });
  const top = path[steps];
  const fronds = 15;
  const [ribs, leaflets]: Face[][] = [[], []];
  for (let f = 0; f < fronds; f++) {
    const a = f * 2.4 + turn;
    // The young ones stand up, the old ones hang.
    const age = f / (fronds - 1);
    // Fronds on the windward side are beaten short and bent up and over. Those to leeward stream out.
    const lee = cos(a - LEE);
    const long = high * (0.38 + 0.1 * sin(f * 1.7 + turn) ** 2) * (1 + 0.2 * lee);
    const [rise, droop] = [1.05 - 0.85 * age - 0.16 * lee, 0.95 + 0.3 * age - 0.18 * lee];
    const rib = (k: number): Point => {
      const [out, blown] = [long * k * (1 - 0.18 * k * age), long * 0.26 * k * k];
      return [top[0] + cos(a) * out + cos(LEE) * blown, top[1] + long * (rise * k - droop * k * k), top[2] + sin(a) * out + sin(LEE) * blown];
    };
    const spine = Array.from({ length: 9 }, (_, i) => rib(i / 8));
    ribs.push(...tube(spine, spine.map((_, i): [number, number] => [high * 0.007 * (1.1 - i / 8), high * 0.007 * (1.1 - i / 8)]), 5));
    const pairs = 19;
    for (let i = 1; i < pairs; i++) {
      const k = 0.06 + (0.94 * i) / pairs;
      const [here, next] = [rib(k), rib(k + 0.03)];
      const size = long * 0.3 * sin(PI * min(1, k * 0.8 + 0.16)) * (0.9 + 0.2 * sin(i * 5.3 + f));
      for (const side of [1, -1]) {
        // Out to the side and a little towards the tip, then down.
        const way = (t: number, wide: number): Point => [
          here[0] + (-sin(a) * side * 0.86 + cos(a) * 0.5) * size * t + cos(a) * wide,
          here[1] - size * (0.12 * t + 0.5 * t * t) + (next[1] - here[1]) * (wide > 0 ? 1 : 0) * (1 - t),
          here[2] + (cos(a) * side * 0.86 + sin(a) * 0.5) * size * t + sin(a) * wide,
        ];
        const w = long * 0.032;
        const [b0, b1, m0, m1, tip] = [way(0, 0), way(0, w), way(0.55, -w * 0.25), way(0.55, w * 1.1), way(1, 0)];
        leaflets.push([b0, m0, m1], [b0, m1, b1], [m0, tip, m1]);
      }
    }
  }
  const give = ([a, b, c]: Point) => 0.5 + hypot(a - top[0], b - top[1], c - top[2]) * 0.5;
  const thick = (i: number) => high * (0.036 - 0.018 * (i / steps) + 0.022 * Math.exp(-i * 0.7)) * (i % 2 ? 1 : 0.93);
  return [
    { faces: tube(path, path.map((_, i): [number, number] => [thick(i), thick(i)]), 14), tint: '#b08a64', kind: KIND.bark, bend: ([, b]) => 0.5 * max(0, (b - y) / high) ** 2 },
    { faces: ribs, tint: '#8a9a48', bend: give },
    { faces: leaflets, tint: ([a, b, c]) => (b < top[1] - high * 0.2 ? '#7d9440' : hypot(a - top[0], c - top[2]) > high * 0.26 ? '#5aa650' : '#37853f'), kind: KIND.leaf, bend: give },
    ...[0, 1.3, 2.5, 3.9, 5.1].map((a): Stuff => ({ faces: ball([top[0] + cos(a) * high * 0.034, top[1] - high * (0.03 + 0.008 * sin(a * 3)), top[2] + sin(a) * high * 0.034], [high * 0.024, high * 0.029, high * 0.024], 12, 8), tint: '#7a5a38', kind: KIND.bark, bend: () => 0.5 })),
  ];
}

/** A few clumps grown into each other. */
const thicket = ([x, y, z]: Point, size: number, seed: number): Stuff[] =>
  [[0, 0, 0, 1], [-0.85, -0.08, 0.25, 0.72], [0.8, -0.1, -0.1, 0.8], [0.2, -0.12, 0.7, 0.62]].flatMap(([a, b, c, s], i) => bush([x + a * size, y + b * size, z + c * size], size * s, seed + i * 7));

/** A bush: a dark heart, and leaves standing out all over it. */
function bush([x, y, z]: Point, size: number, seed: number): Stuff[] {
  const r = dice(seed);
  const leaves: Face[] = [];
  const swell = (a: number, h: number) => size * (1 + 0.28 * rough(cos(a) * 1.7 + seed, h * 2, sin(a) * 1.7, 2));
  for (let i = 0; i < 130; i++) {
    const [a, h] = [r() * TURN, r() * 1.05 - 0.05];
    const [flat, far] = [Math.sqrt(max(0, 1 - h * h)), swell(a, h) * (0.86 + r() * 0.2)];
    const [px, py, pz] = [x + cos(a) * flat * far * 1.25, y + h * far * 0.95, z + sin(a) * flat * far];
    const [turn, tip, long] = [a + (r() - 0.5) * 2, 0.1 + r() * 0.7, size * (0.16 + r() * 0.12)];
    const [dx, dy, dz] = [cos(turn) * long, tip * long, sin(turn) * long];
    const [sx, sz] = [-sin(turn) * long * 0.3, cos(turn) * long * 0.3];
    leaves.push([[px, py, pz], [px + dx * 0.5 + sx, py + dy * 0.6, pz + dz * 0.5 + sz], [px + dx, py + dy, pz + dz]], [[px, py, pz], [px + dx, py + dy, pz + dz], [px + dx * 0.5 - sx, py + dy * 0.6, pz + dz * 0.5 - sz]]);
  }
  return [
    { faces: ball([x, y + size * 0.15, z], [size * 0.95, size * 0.6, size * 0.75], 12, 7), tint: '#2c5f34', kind: KIND.leaf, bend: () => 0.06 },
    { faces: leaves, tint: ([a, b, c]) => (sin(a * 9.1 + b * 7.3 + c * 5.7) > 0.2 ? '#5ba34f' : '#3d8445'), kind: KIND.leaf, bend: () => 0.12 },
  ];
}

const STONE = '#9097a6';
/** A boulder: a lump with its sides planed off flat, then weathered. `fine` is how many squares go round it. */
function boulder(at: Point, size: Point, turn: number, tint = STONE, fine = 44, flat = 0): Stuff {
  const r = dice(floor(turn * 1000) + 17);
  const planes = Array.from({ length: 11 }, (): [Point, number] => {
    const [a, h] = [r() * TURN, r() * 1.5 - 0.55];
    const flat = Math.sqrt(max(0, 1 - h * h));
    return [[cos(a) * flat, h, sin(a) * flat], 0.7 + r() * 0.24];
  });
  // Somewhere level to lie.
  if (flat) planes.push([[0.05, 0.998, 0.03], flat]);
  const seed = turn * 31;
  const rows = Array.from({ length: floor(fine * 0.6) + 1 }, (_, j) =>
    Array.from({ length: fine }, (_, i): Point => {
      const [down, a] = [max(0.002, min(0.998, j / floor(fine * 0.6))) * PI, (i / fine) * TURN];
      const [x, y, z] = [sin(down) * cos(a), cos(down), sin(down) * sin(a)];
      let far = 1.02 + 0.2 * rough(x * 1.3 + seed, y * 1.3, z * 1.3, 2);
      for (const [[px, py, pz], cut] of planes) {
        const facing = x * px + y * py + z * pz;
        if (facing > 0.05) far = min(far, cut / facing);
      }
      far *= 1 + 0.1 * rough(x * 3.4 + seed, y * 5.2, z * 3.4, fine > 44 ? 5 : 4);
      // Beds of rock wear back at different rates, so the sides are stepped.
      if (fine > 44) far *= 1 + 0.02 * smooth(bumps(y * 9 + 0.6 * bumps(x * 2, 1, z * 2), seed, 0) * 2 + 0.5) * (1 - y * y);
      return [x * far, y * far, z * far];
    }),
  );
  return { faces: put(mesh(rows, true), at, size, turn), tint, kind: KIND.stone };
}

/** The island with palms on it, behind the boats. */
function bigIsland(): Stuff[] {
  const { lift, ground } = island(9, 5.2, 11);
  const r = dice(5);
  const stand = (x: number, z: number): Point => [x, lift(x, z), z];
  const palms = [[-5.6, 2.6, 4.4], [-4.3, 3.4, 5.2], [-2.7, 3.9, 4], [1.2, 3.6, 4.8], [2.6, 3.1, 5.6], [5.4, 2.4, 4.6], [6.1, 0.8, 3.8], [0.1, -1.6, 4.2]];
  const bushes = [[-3.6, 1.8], [-1.6, 2.4], [0.3, 2.2], [3.7, 1.9], [4.5, 0.4], [-4.6, 0.2], [-0.6, 0.6], [1.8, 0.9], [-2.6, 1.0], [2.9, 0.2], [-5.4, 1.4], [0.9, 3.0]];
  return [
    ground,
    ...palms.flatMap(([x, z, high]) => palm(stand(x, z), high, 0.5 + r() * 1.1, r() * TURN)),
    ...bushes.flatMap(([x, z], i) => thicket(stand(x, z), 0.42 + r() * 0.35, 71 + i * 13)),
    boulder([-8.4, 0.1, 3.4], [1.5, 1.5, 1.2], 0.4),
    boulder([-9.9, 0, 2.2], [0.9, 1, 0.8], 1.9),
    boulder([8.6, 0.1, 3.1], [1.3, 1.9, 1.2], 2.6),
    boulder([10.2, 0, 1.6], [0.8, 1, 0.9], 0.9),
    boulder([-1.0, 0.2, 5.9], [0.5, 0.45, 0.4], 3.3),
    boulder([3.9, 0.2, 5.0], [0.6, 0.5, 0.5], 4.2),
  ];
}

/** Two sea stacks and a lone palm, further out. */
function islet(): Stuff[] {
  const { lift, ground } = island(3.6, 1.6, 29, 90, 28);
  return [
    ground,
    ...palm([-0.9, lift(-0.9, 0.6), 0.6], 4.2, 1.1, 2.7),
    ...palm([0.5, lift(0.5, 0.4), 0.4], 3.1, 0.7, 0.3),
    ...thicket([-0.3, lift(-0.3, 1.2), 1.2], 0.5, 41),
    boulder([3.4, 0.6, 0.2], [1.1, 3.1, 1], 0.7),
    boulder([4.9, 0.2, 0.7], [0.7, 1.5, 0.7], 2.2),
  ];
}

/** The rocks near by, seen from above: where the water meets each, and how wide it is there. */
const ROCKS = [[0, 0, 1.12], [1.42, 0.1, 0.36], [-1.5, 0.15, 0.58], [-2.35, 0.5, 0.42], [-0.85, 1.05, 0.34]] as const;
/** Rocks near by, tall enough for most swells, the biggest with a ledge to lie on. */
function skerry(): Stuff[] {
  return [
    boulder([0, 0, 0], [1.35, 1.12, 1.1], 0.3, '#8b909c', 104, 0.7),
    boulder([1.42, -0.2, 0.1], [0.42, 0.66, 0.42], 1.4, '#7f8694', 52),
    boulder([-1.5, -0.1, 0.15], [0.68, 1.05, 0.66], 2.5, '#7f8694', 64),
    boulder([-2.35, -0.2, 0.5], [0.5, 0.8, 0.46], 5.1, '#7f8694', 48),
    boulder([-0.85, -0.14, 1.05], [0.42, 0.8, 0.38], 3.7, '#868c98', 48),
  ];
}

/** Sails far out, on their way somewhere. */
function sails(): Stuff[] {
  return [[26, -128, 1.35, 1], [35.5, -142, 1.1, 1], [5.4, -140, 1, -1]].flatMap(([x, z, size, way]): Stuff[] => {
    const at = (a: number, b: number, c = 0): Point => [x + a * size * way, b * size, z + c * size];
    /** A sail with the wind in it. */
    const sail = (foot: number, clew: number, low: number, high: number): Face[] => {
      const rows = Array.from({ length: 9 }, (_, j) =>
        Array.from({ length: 6 }, (_, i): Point => {
          const [u, v] = [i / 5, j / 8];
          return at(foot + (clew - foot) * u * (1 - v), low + (high - low) * v, 0.34 * sin(u * PI) * (1 - v) * (0.4 + v));
        }),
      );
      return mesh(rows);
    };
    return [
      { faces: tube([at(-1.55, 0.42), at(-1.1, 0.22), at(0, 0.12), at(1.2, 0.24), at(1.9, 0.5)], [[0.1, 0.16], [0.3, 0.3], [0.38, 0.32], [0.26, 0.26], [0.03, 0.08]].map(([w, d]): [number, number] => [w * size, d * size]), 12), tint: '#2b4a7f' },
      { faces: tube([at(0.12, 0.3), at(0.12, 4.5)], [[0.045 * size, 0.045 * size], [0.025 * size, 0.025 * size]], 6), tint: '#8a6a4c' },
      { faces: sail(0.02, -1.5, 0.75, 4.35), tint: '#ffffff' },
      { faces: sail(0.3, 1.75, 0.62, 3.7), tint: '#f3f7ff' },
    ];
  });
}

/** Hills on the horizon, one range behind the other. */
function hills(): Stuff[] {
  return [
    { far: -156, high: 24, tint: '#6f97cf', from: 0.4 },
    { far: -142, high: 15, tint: '#5684bd', from: 1.3 },
    { far: -124, high: 8, tint: '#47775f', from: 2.1 },
  ].map(({ far, high, tint, from }) => {
    const top = (x: number) => high * max(0, 0.42 * sin(x * 0.021 + from * 3) + 0.3 * sin(x * 0.047 + from * 7) + 0.14 * sin(x * 0.11 + from) + 0.02);
    const rows = Array.from({ length: 11 }, (_, j) =>
      Array.from({ length: 151 }, (_, i): Point => {
        const [x, k] = [-150 + i * 2, j / 10];
        // Spurs run down from the ridge to the shore.
        const spur = 1 - Math.abs(rough(x * 0.09 + from * 9, k * 0.7, from, 4)) * 1.5;
        return [x, -1 + (top(x) + 1) * Math.sqrt(k) * (0.6 + 0.4 * spur), far + (1 - k) * 16];
      }),
    );
    return { faces: mesh(rows).filter((f) => f.some(([, y]) => y > -0.6)), tint };
  });
}

/** A whale on its way down, so all you see is its tail. */
const fluke = (): Stuff[] => [{ faces: loose(whale()).map((f) => f.map(([x, y, z]): Point => [z, -x, y]) as Face), tint: ([, y]) => (y > 2.44 ? '#c3d3ea' : y > 2.2 ? '#7f9bc4' : '#4c6c9c'), kind: KIND.hide }];

function build(stuff: Stuff[]) {
  const corners = stuff.reduce((sum, s) => sum + s.faces.length * 3, 0);
  const [position, normal, tint] = [0, 0, 0].map(() => new Float32Array(corners * 3));
  /** How far the wind moves it, and what it's made of. */
  const stuffed = new Float32Array(corners * 2);
  const colour = new Color();
  const known = new Map<string, Color>();
  const tones = (name: string) => {
    if (!known.has(name)) known.set(name, new Color(name));
    colour.copy(known.get(name)!);
  };
  let at = 0;
  for (const s of stuff) {
    const from = at;
    if (typeof s.tint === 'string') tones(s.tint);
    for (const [a, b, c] of s.faces) {
      const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const [x, y, z] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      const size = Math.sqrt(x * x + y * y + z * z) || 1;
      if (typeof s.tint !== 'string') tones(s.tint([(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]));
      for (let k = 0; k < 3; k++) {
        const p = k ? (k > 1 ? c : b) : a;
        const i = at * 3;
        position[i] = p[0];
        position[i + 1] = p[1];
        position[i + 2] = p[2];
        normal[i] = x / size;
        normal[i + 1] = y / size;
        normal[i + 2] = z / size;
        tint[i] = colour.r;
        tint[i + 1] = colour.g;
        tint[i + 2] = colour.b;
        stuffed[at * 2] = s.bend?.(p) ?? 0;
        stuffed[at * 2 + 1] = s.kind ?? KIND.plain;
        at++;
      }
    }
    // A leaf is as flat as it is. Everything else is rounded off.
    if (s.kind !== KIND.leaf) normal.set(rounded(position.subarray(from * 3, at * 3), 50), from * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  // Bytes will do for these, and there are a great many corners to read.
  geometry.setAttribute('normal', new BufferAttribute(Int8Array.from(normal, (v) => Math.round(v * 127)), 3, true));
  geometry.setAttribute('tint', new BufferAttribute(Uint8Array.from(tint, (v) => Math.round(v * 255)), 3, true));
  geometry.setAttribute('stuff', new BufferAttribute(stuffed, 2));
  geometry.setAttribute('bary', barycentric(corners));
  return geometry;
}

/** Seconds from one time the whale shows its tail to the next, and how long that takes. */
const EVERY = 19;
const DIVE = 10;
/** How deep it waits, so that no swell uncovers it, and how far up it then comes, for each unit of its size. */
const DEPTH = 3.9;
const LIFT = 2.5;

/** A block of random numbers that joins up with itself on every side. */
function grains() {
  const r = dice(97);
  const block = new Data3DTexture(Uint8Array.from({ length: 48 ** 3 }, () => r() * 256), 48, 48, 48);
  block.format = RedFormat;
  block.minFilter = block.magFilter = LinearFilter;
  block.wrapS = block.wrapT = block.wrapR = RepeatWrapping;
  block.unpackAlignment = 1;
  block.needsUpdate = true;
  return block;
}

/** The coast: what stands round the open sea by day and by night. */
export function createShore(scene: Scene, shared: Record<string, IUniform>) {
  const grain = grains();
  const material = new ShaderMaterial({ vertexShader: landVertex, fragmentShader: landFragment, uniforms: { ...shared, uBlock: { value: grain } }, side: DoubleSide });
  const [land, islets, rocks, horizon, far, tail] = [bigIsland, islet, skerry, hills, sails, fluke].map((make) => {
    const mesh = new Mesh(build(make()), material);
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });
  tail.name = 'Whale';
  const seal = createSeal(scene, shared);
  const all = [land, islets, rocks, horizon, far, tail, seal.mesh];
  seal.mesh.scale.setScalar(0.64);
  seal.mesh.rotation.y = -0.3;
  /** Where it lies on the ledge, and how high the rock is there. */
  const seat = new Vector3(0.06, 0, 0.1);
  const rockface = rocks.geometry.getAttribute('position').array;
  for (let i = 0; i < rockface.length; i += 3) if (hypot(rockface[i] - seat.x, rockface[i + 2] - seat.z) < 0.3) seat.y = max(seat.y, rockface[i + 1] - 0.015);
  /** Circles that boats keep out of. */
  const shoals = [{ x: 0, z: 0, r: 2 }];
  const whaleAt = new Vector3();
  let blown = 0;
  /** This dive, which one it is, and what's needed to find the next. */
  let dive: Dive | null = null;
  let turn = NaN;
  /** When it last came into sight of you. Its first dive begins just after that, so nobody arrives halfway through one. */
  let since = NaN;
  let view = { portrait: false, aspect: 1.6, eye: { x: 0, y: 3.4, z: 14, yaw: 0, pitch: 0.09 } as Pose, words: (): readonly Box[] => [] };
  const moveOn = () => {
    dive = diveAt(view.portrait, view.aspect, view.eye, view.words(), dive);
    tail.scale.setScalar(dive.size);
    whaleAt.set(dive.x, 0, dive.z);
  };

  return {
    all,
    shoals,
    /** What the water mirrors. The whale comes and goes, so it's left out. */
    mirrored: [land, islets, rocks],
    /** For the pointer to find. */
    seal,
    /** How high the water stands round it. The islands are too wide for that to be one number. */
    level: (mesh: Mesh, time: number) => (mesh === rocks ? waveAt(rocks.position.x, rocks.position.z, time).y : 0),
    /** The seal and the whale. */
    heads: 2,
    /** `eye` is where the camera stands at night, for the whale to come up in sight of it, and `words` is what would hide it. */
    settle(portrait: boolean, aspect: number, eye: Pose, words: () => readonly Box[]) {
      const coast = coastAt(portrait, aspect);
      for (const [mesh, at] of [[land, coast.land], [islets, coast.islets], [rocks, coast.rocks]] as const) mesh.position.set(at.x, 0, at.z);
      view = { portrait, aspect, eye, words };
      moveOn();
      seal.mesh.position.copy(rocks.position).add(seat);
      Object.assign(shoals[0], { x: rocks.position.x, z: rocks.position.z });
    },
    /** Everything the swell breaks on. */
    ground: (night: boolean) =>
      [
        [land.position.x, land.position.z, 9.2, 3.4],
        [islets.position.x, islets.position.z, 3.6, 2.2],
        [islets.position.x + 3.4, islets.position.z + 0.2, 0.95, 0.9],
        ...(night ? [] : ROCKS.map(([x, z, r]) => [rocks.position.x + x, rocks.position.z + z, r, 1.25])),
      ] as [number, number, number, number][],
    show(near: boolean, night: boolean) {
      land.visible = islets.visible = horizon.visible = near;
      rocks.visible = far.visible = seal.mesh.visible = near && !night;
      tail.visible = near && night;
    },
    /** Moves the whale on. Returns where it stirs the water, now and then. */
    step(time: number, dt: number, still: boolean): Vector3 | null {
      if (seal.mesh.visible) seal.step(still ? 0 : dt);
      if (!tail.visible) {
        since = turn = NaN;
        return null;
      }
      if (since !== since) since = time + 1.2;
      const clock = max(0, time - since);
      // It's out of sight when a turn begins, so that's when it swims somewhere else.
      if (!still && floor(clock / EVERY) !== turn) {
        turn = floor(clock / EVERY);
        moveOn();
      }
      const { size, yaw } = dive!;
      const k = still ? 0.45 : min(1, (clock % EVERY) / DIVE);
      // The tail swings up over the back, hangs a moment, then slips under as the whale swims on and down.
      const up = smooth(k / 0.4) * (1 - smooth((k - 0.52) / 0.48));
      const on = (k - 0.45) * 2.2 * size;
      tail.position.set(whaleAt.x + sin(yaw) * on, (LIFT * up - DEPTH) * size, whaleAt.z + cos(yaw) * on);
      tail.rotation.set(-0.75 + 0.85 * smooth(k / 0.55), yaw, 0.05 * sin(k * 5), 'YXZ');
      if (still || k >= 1 || (blown += dt) < 0.5) return null;
      blown = 0;
      return whaleAt;
    },
    dispose() {
      for (const mesh of [land, islets, rocks, horizon, far, tail]) mesh.geometry.dispose();
      seal.dispose();
      material.dispose();
      grain.dispose();
    },
  };
}
