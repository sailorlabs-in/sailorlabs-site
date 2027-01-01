import { Data3DTexture, LinearFilter, LinearMipmapLinearFilter, MathUtils, RepeatWrapping } from 'three';

/** What a skin is made of. The number picks the pattern in the shader. */
export const HIDE = { scales: 0, plates: 1, smooth: 2, grooved: 3, growth: 4, soft: 5, fur: 6 } as const;
export type Hide = [kind: number, fineness: number, depth: number, gloss: number];

/** How many bumps fit across the block of noise in `clouds`, and the steepest slope it can hold. */
const CELLS = 6;
const STEEP = 2;

export const embossed = /* glsl */ `
/** Tilts a surface by how fast its relief changes across the screen: to the right, and down. */
vec3 tilted(vec3 n, vec3 at, vec2 slope, float deep) {
  vec3 px = dFdx(at);
  vec3 py = dFdy(at);
  vec3 a = cross(py, n);
  vec3 b = cross(n, px);
  float area = dot(px, a);
  return normalize(abs(area) * n - deep * sign(area) * (slope.x * a + slope.y * b));
}
vec3 embossed(vec3 n, vec3 at, float high, float deep) {
  return tilted(n, at, vec2(dFdx(high), dFdy(high)), deep);
}`;

/**
 * Skin for everything in the water: scales, shell, hide and coral, worked out from where a pixel is on
 * the body. No pictures to load, and it stays sharp up close. Needs `noise`.
 */
export const skins = /* glsl */ `
uniform vec4 uHide; // what kind, how fine, how deep, how wet

/** Overlapping scales, open towards the tail. Highest in the middle of each. */
float scales(vec2 p) {
  float row = floor(p.x);
  vec2 f = vec2(fract(p.x), fract(p.y + 0.5 * mod(row, 2.0)) - 0.5);
  float d = length(vec2(f.x * 0.85, f.y * 1.15));
  return (1.0 - d * 0.7) * (1.0 - 0.75 * smoothstep(0.5, 0.62, d));
}
/** Six-sided plates with a groove between. */
float plates(vec2 p) {
  vec2 s = vec2(1.0, 1.732);
  vec2 a = mod(p, s) - 0.5 * s;
  vec2 b = mod(p + 0.5 * s, s) - 0.5 * s;
  vec2 g = abs(dot(a, a) < dot(b, b) ? a : b);
  float d = max(dot(g, normalize(s)), g.x) * 2.0;
  return 1.0 - smoothstep(0.78, 0.95, d) * 0.9 - 0.12 * d;
}
/** How high the skin stands at a place on the body, from 0 to 1. */
float relief(vec3 p) {
  float fine = uHide.y;
  vec2 along = vec2(-p.x, p.y) * fine;
  if (uHide.x < 0.5) {
    // Fins have rays where the body has scales.
    float fin = 1.0 - smoothstep(0.006, 0.03, abs(p.z));
    return mix(scales(along), 0.6 + 0.3 * sin((p.y * 0.8 + p.x) * fine * 5.5), fin);
  }
  if (uHide.x < 1.5) return plates(p.xz * fine) * 0.8 + 0.2 * noise(p.xz * fine * 7.0);
  vec2 q = vec2(p.x + p.z * 0.7, p.y - p.z * 0.6) * fine;
  float rough = noise(q) * 0.6 + noise(q * 3.4 + 3.0) * 0.4;
  if (uHide.x < 2.5) return rough;
  if (uHide.x < 3.5) return mix(rough, 0.5 + 0.5 * sin(p.z * 46.0), smoothstep(-0.02, -0.16, p.y) * smoothstep(-0.6, 0.2, p.x) * 0.8);
  // Coral and rock: pitted all over.
  if (uHide.x < 5.5) return rough * 0.6 + 0.4 * smoothstep(0.25, 0.7, noise(q * 5.0));
  // Short fur lying towards the tail, with dark spots that break up at the edge.
  float hair = noise(vec2(p.x * 2.4, (p.y - p.z * 0.5) * 9.0) * fine) * 0.6 + noise(vec2(p.x * 5.0, (p.y + p.z * 0.4) * 19.0) * fine) * 0.4;
  float spots = smoothstep(0.6, 0.65, noise(q * 1.9 + 4.0) * 0.6 + noise(q * 4.4 + 9.0) * 0.3 + hair * 0.12);
  return 0.62 + (hair - 0.5) * 0.7 - spots * 0.72;
}
${embossed}
/** Sunlight bent by the waves into a moving net. It falls on whatever faces up, and thins out with depth. */
float caustics(vec3 at, float t) {
  vec2 p = at.xz + at.y * 0.3;
  float a = abs(noise(p * 1.5 + t * 0.24) - 0.5);
  float b = abs(noise(p * 1.9 - t * 0.2 + 7.0) - 0.5);
  return (smoothstep(0.1, 0.0, a) + smoothstep(0.1, 0.0, b)) * (0.28 + 0.72 * exp(at.y * 0.05));
}
/** The shine on something wet, with a little of the rainbow you see on fish. */
vec3 shine(vec3 n, vec3 look, float gloss) {
  float facing = max(dot(n, -look), 0.0);
  vec3 half_ = normalize(normalize(vec3(-0.3, 0.9, 0.35)) - look);
  float glint = pow(max(dot(n, half_), 0.0), 26.0);
  vec3 film = 0.5 + 0.5 * cos(6.2832 * (facing * 1.4 + vec3(0.0, 0.33, 0.67)));
  return (vec3(0.85, 0.95, 1.0) * glint * 0.75 + film * pow(1.0 - facing, 2.0) * 0.16) * gloss;
}`;

/**
 * The skin of an octopus. It's read from a block of smooth noise, which also knows its own slope: a slope measured between
 * neighbouring pixels comes in squares of two by two, and shows up as blocks.
 */
export const softSkin = /* glsl */ `
uniform highp sampler3D uCloud;
/** Turned out of line with the block, and each layer another way, so that no pattern lines up. */
const mat3 ONE = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6);
const mat3 TWO = mat3(0.6, 0.0, 0.8, 0.64, 0.6, -0.48, -0.48, 0.8, 0.36);
/** Which way the noise slopes, then how high it stands. */
vec4 cloud(vec3 p) {
  return texture(uCloud, p / ${CELLS}.0) * vec4(vec3(${2 * STEEP}), 1.0) - vec4(vec3(${STEEP}), 0.0);
}
/** It wears its colour in layers: cloudy patches, a net of darker veins, and fine specks over both. Returns the tilt of the skin too. */
vec3 mottled(vec3 p, vec3 skin, float much, out vec2 slope) {
  vec3 q = ONE * p * uHide.y;
  vec4 broad = cloud(q * 0.42 + 3.3);
  // The large patches push the small ones about, which frays their edges.
  vec4 mid = cloud(TWO * q * 1.05 + broad.xyz * 0.3 + 1.7);
  vec3 r = TWO * p * uHide.y * 2.6;
  vec4 fine = cloud(r + mid.xyz * 0.12);
  vec3 t = ONE * r * 2.3;
  vec4 pores = cloud(t);
  float patches = broad.w * 0.62 + mid.w * 0.38;
  vec3 c = skin * mix(0.58, 1.14, smoothstep(0.37, 0.6, patches + (fine.w - 0.5) * 0.12));
  // Here and there the pale skin underneath shows through.
  c = mix(c, skin * 0.5 + vec3(0.40, 0.33, 0.26), smoothstep(0.54, 0.7, mid.w * 0.58 + (1.0 - broad.w) * 0.26 + fine.w * 0.16) * 0.72);
  c *= 1.0 - 0.16 * smoothstep(0.1, 0.0, abs(mid.w - 0.47));
  c *= (0.86 + 0.28 * smoothstep(0.3, 0.7, fine.w)) * (0.8 + 0.3 * smoothstep(0.22, 0.52, pores.w));
  slope = much * (vec2(dot(fine.xyz, dFdx(r)), dot(fine.xyz, dFdy(r))) + 0.35 * vec2(dot(pores.xyz, dFdx(t)), dot(pores.xyz, dFdy(t))));
  return mix(skin, c, much);
}`;

/** Smooth noise that joins up with itself on every side: its slope in the first three numbers, and its height in the last. */
export function clouds() {
  const size = CELLS * 8;
  MathUtils.seededRandom(41);
  const leans = new Float32Array(CELLS ** 3 * 3);
  for (let i = 0; i < leans.length; i += 3) {
    const [up, round] = [MathUtils.seededRandom() * 2 - 1, MathUtils.seededRandom() * 2 * Math.PI];
    const flat = Math.sqrt(1 - up * up);
    leans.set([flat * Math.cos(round), flat * Math.sin(round), up], i);
  }
  const made = new Uint8Array(size ** 3 * 4);
  const steps = Array.from({ length: 8 }, (_, i) => {
    const f = (i + 0.5) / 8;
    return { f, ease: f * f * f * (f * (f * 6 - 15) + 10), rate: 30 * f * f * (f * (f - 2) + 1) };
  });
  const byte = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);
  for (let at = 0; at < size ** 3; at++) {
    const [x, y, z] = [at % size, Math.floor(at / size) % size, Math.floor(at / size / size)];
    const [a, b, c] = [steps[x % 8], steps[y % 8], steps[z % 8]];
    let [high, dx, dy, dz] = [0, 0, 0, 0];
    for (let corner = 0; corner < 8; corner++) {
      const [i, j, k] = [corner & 1, (corner >> 1) & 1, corner >> 2];
      const g = ((((z >> 3) + k) % CELLS) * CELLS * CELLS + (((y >> 3) + j) % CELLS) * CELLS + (((x >> 3) + i) % CELLS)) * 3;
      const [gx, gy, gz] = [leans[g], leans[g + 1], leans[g + 2]];
      const v = gx * (a.f - i) + gy * (b.f - j) + gz * (c.f - k);
      const [u, w, t] = [i ? a.ease : 1 - a.ease, j ? b.ease : 1 - b.ease, k ? c.ease : 1 - c.ease];
      high += u * w * t * v;
      dx += u * w * t * gx + (i ? a.rate : -a.rate) * w * t * v;
      dy += u * w * t * gy + (j ? b.rate : -b.rate) * u * t * v;
      dz += u * w * t * gz + (k ? c.rate : -c.rate) * u * w * v;
    }
    made.set([byte(dx / STEEP / 2 + 0.5), byte(dy / STEEP / 2 + 0.5), byte(dz / STEEP / 2 + 0.5), byte(high * 0.8 + 0.5)], at * 4);
  }
  const block = new Data3DTexture(made, size, size, size);
  block.magFilter = LinearFilter;
  // Far off, smaller copies of it stand in, so nothing shimmers.
  block.minFilter = LinearMipmapLinearFilter;
  block.generateMipmaps = true;
  block.wrapS = block.wrapT = block.wrapR = RepeatWrapping;
  block.needsUpdate = true;
  return block;
}

/**
 * Normals for loose triangles, rounded off wherever they meet at less than a sharp angle.
 * Bodies come out smooth, and the edges of fins and plates stay crisp.
 */
export function rounded(shape: ArrayLike<number>, sharpest = 62) {
  const limit = Math.cos((sharpest * Math.PI) / 180);
  const corners = shape.length / 3;
  const triangles = corners / 3;
  // This runs over a hundred thousand triangles before the first picture, so it makes no garbage.
  const whole = new Int32Array(shape.length);
  for (let i = 0; i < whole.length; i++) whole[i] = Math.round(shape[i] * 1e4);
  /** Corners at the same place, chained: the last one found there, and the one before each. */
  const slots = 2 ** Math.ceil(Math.log2(corners * 2 + 2));
  const last = new Int32Array(slots).fill(-1);
  const before = new Int32Array(corners).fill(-1);
  const slot = new Int32Array(corners);
  for (let c = 0; c < corners; c++) {
    const [x, y, z] = [whole[c * 3], whole[c * 3 + 1], whole[c * 3 + 2]];
    let at = Math.imul(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791), 0x9e3779b1) >>> 0;
    at = (at ^ (at >>> 15)) & (slots - 1);
    for (;;) {
      const o = last[at] * 3;
      if (o < 0 || (whole[o] === x && whole[o + 1] === y && whole[o + 2] === z)) break;
      at = (at + 1) & (slots - 1);
    }
    slot[c] = at;
    before[c] = last[at];
    last[at] = c;
  }
  const faces = new Float32Array(triangles * 4);
  for (let t = 0; t < triangles; t++) {
    const o = t * 9;
    const ux = shape[o + 3] - shape[o];
    const uy = shape[o + 4] - shape[o + 1];
    const uz = shape[o + 5] - shape[o + 2];
    const vx = shape[o + 6] - shape[o];
    const vy = shape[o + 7] - shape[o + 1];
    const vz = shape[o + 8] - shape[o + 2];
    const x = uy * vz - uz * vy;
    const y = uz * vx - ux * vz;
    const z = ux * vy - uy * vx;
    const size = Math.sqrt(x * x + y * y + z * z) || 1;
    faces[t * 4] = x / size;
    faces[t * 4 + 1] = y / size;
    faces[t * 4 + 2] = z / size;
    faces[t * 4 + 3] = size;
  }
  const normals = new Float32Array(shape.length);
  for (let c = 0; c < corners; c++) {
    const t = Math.floor(c / 3) * 4;
    const x = faces[t];
    const y = faces[t + 1];
    const z = faces[t + 2];
    let sx = 0;
    let sy = 0;
    let sz = 0;
    for (let other = last[slot[c]]; other >= 0; other = before[other]) {
      const o = Math.floor(other / 3) * 4;
      const same = faces[o] * x + faces[o + 1] * y + faces[o + 2] * z;
      // Loose triangles can be wound either way round, so opposite counts as alike.
      if (Math.abs(same) < limit) continue;
      const weight = same < 0 ? -faces[o + 3] : faces[o + 3];
      sx += faces[o] * weight;
      sy += faces[o + 1] * weight;
      sz += faces[o + 2] * weight;
    }
    const length = Math.sqrt(sx * sx + sy * sy + sz * sz);
    const known = length > 1e-9;
    normals[c * 3] = known ? sx / length : x;
    normals[c * 3 + 1] = known ? sy / length : y;
    normals[c * 3 + 2] = known ? sz / length : z;
  }
  return normals;
}
