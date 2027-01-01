/** What a skin is made of. The number picks the pattern in the shader. */
export const HIDE = { scales: 0, plates: 1, smooth: 2, grooved: 3, growth: 4, soft: 5, fur: 6 } as const;
export type Hide = [kind: number, fineness: number, depth: number, gloss: number];

export const embossed = /* glsl */ `
/** Tilts a surface by how fast its relief changes across the screen. */
vec3 embossed(vec3 n, vec3 at, float high, float deep) {
  vec3 px = dFdx(at);
  vec3 py = dFdy(at);
  vec3 a = cross(py, n);
  vec3 b = cross(n, px);
  float area = dot(px, a);
  return normalize(abs(area) * n - deep * sign(area) * (dFdx(high) * a + dFdy(high) * b));
}`;

/**
 * Skin for everything in the water: scales, shell, hide and coral, worked out from where a pixel is on
 * the body. No pictures to load, and it stays sharp up close. Needs `noise`.
 */
export const skins = /* glsl */ `
uniform vec4 uHide; // what kind, how fine, how deep, how wet

/** Noise that fills space, for skin that goes round a body without stretching anywhere. */
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 q = i.xy + i.z * vec2(37.0, 17.0);
  vec2 o = q + vec2(37.0, 17.0);
  float low = mix(mix(hash(q), hash(q + vec2(1, 0)), f.x), mix(hash(q + vec2(0, 1)), hash(q + vec2(1, 1)), f.x), f.y);
  float high = mix(mix(hash(o), hash(o + vec2(1, 0)), f.x), mix(hash(o + vec2(0, 1)), hash(o + vec2(1, 1)), f.x), f.y);
  return mix(low, high, f.z);
}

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
  if (uHide.x < 4.5) return rough * 0.6 + 0.4 * smoothstep(0.25, 0.7, noise(q * 5.0));
  if (uHide.x > 5.5) {
    // Short fur lying towards the tail, with dark spots that break up at the edge.
    float hair = noise(vec2(p.x * 2.4, (p.y - p.z * 0.5) * 9.0) * fine) * 0.6 + noise(vec2(p.x * 5.0, (p.y + p.z * 0.4) * 19.0) * fine) * 0.4;
    float spots = smoothstep(0.6, 0.65, noise(q * 1.9 + 4.0) * 0.6 + noise(q * 4.4 + 9.0) * 0.3 + hair * 0.12);
    return 0.62 + (hair - 0.5) * 0.7 - spots * 0.72;
  }
  // An octopus: soft skin gathered into small, uneven bumps.
  return smoothstep(0.15, 0.85, noise3(p * fine * 2.5));
}
/** An octopus wears its colour in layers: cloudy patches, a net of darker veins, and fine specks over both. */
vec3 mottled(vec3 p, vec3 skin, float much, float detail) {
  vec3 q = p * uHide.y;
  // Three lookups do for all of it, since this is most of what the animal costs to draw.
  float broad = noise3(q * 0.55 + 3.0);
  float fine = noise3(q * 1.5 + 17.0);
  float cloud = broad * 0.6 + fine * 0.4;
  vec3 c = skin * mix(0.55, 1.16, smoothstep(0.3, 0.62, cloud));
  // Here and there the pale skin underneath shows through.
  c = mix(c, skin * 0.5 + vec3(0.40, 0.33, 0.26), smoothstep(0.55, 0.74, fine * 0.65 + (1.0 - broad) * 0.35) * 0.75);
  c *= 1.0 - 0.14 * (1.0 - smoothstep(0.0, 0.14, abs(fine - 0.45))) * detail;
  c *= 1.0 - 0.26 * smoothstep(0.55, 0.8, noise3(q * 4.8 + 23.0)) * detail;
  return mix(skin, c, much);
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
