/** What a skin is made of. The number picks the pattern in the shader. */
export const HIDE = { scales: 0, plates: 1, smooth: 2, grooved: 3, growth: 4, soft: 5 } as const;
export type Hide = [kind: number, fineness: number, depth: number, gloss: number];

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
  if (uHide.x < 4.5) return rough * 0.6 + 0.4 * smoothstep(0.25, 0.7, noise(q * 5.0));
  // An octopus: blotches, light and dark.
  return 0.3 + rough * 0.4 + 0.45 * smoothstep(0.62, 0.8, noise(q * 1.9 + 20.0)) - 0.25 * smoothstep(0.4, 0.2, noise(q * 1.9 + 20.0));
}
/** Tilts a surface by how fast its relief changes across the screen. */
vec3 embossed(vec3 n, vec3 at, float high, float deep) {
  vec3 px = dFdx(at);
  vec3 py = dFdy(at);
  vec3 a = cross(py, n);
  vec3 b = cross(n, px);
  float area = dot(px, a);
  return normalize(abs(area) * n - deep * sign(area) * (dFdx(high) * a + dFdy(high) * b));
}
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
  const triangles = shape.length / 9;
  const faces = new Float32Array(triangles * 4);
  const meeting = new Map<string, number[]>();
  const key = (i: number) => `${Math.round(shape[i] * 1e4)},${Math.round(shape[i + 1] * 1e4)},${Math.round(shape[i + 2] * 1e4)}`;
  for (let t = 0; t < triangles; t++) {
    const o = t * 9;
    const [ux, uy, uz] = [0, 1, 2].map((k) => shape[o + 3 + k] - shape[o + k]);
    const [vx, vy, vz] = [0, 1, 2].map((k) => shape[o + 6 + k] - shape[o + k]);
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const size = Math.hypot(...n) || 1;
    faces.set([n[0] / size, n[1] / size, n[2] / size, size], t * 4);
    for (let c = 0; c < 3; c++) {
      const at = key(o + c * 3);
      const known = meeting.get(at);
      if (known) known.push(t);
      else meeting.set(at, [t]);
    }
  }
  const normals = new Float32Array(shape.length);
  for (let t = 0; t < triangles; t++) {
    const [x, y, z] = faces.subarray(t * 4, t * 4 + 3);
    for (let c = 0; c < 3; c++) {
      const i = t * 9 + c * 3;
      const sum = [0, 0, 0];
      for (const other of meeting.get(key(i))!) {
        const [ox, oy, oz, size] = faces.subarray(other * 4, other * 4 + 4);
        const same = ox * x + oy * y + oz * z;
        // Loose triangles can be wound either way round, so opposite counts as alike.
        if (Math.abs(same) < limit) continue;
        const weight = Math.sign(same) * size;
        sum[0] += ox * weight;
        sum[1] += oy * weight;
        sum[2] += oz * weight;
      }
      const length = Math.hypot(...sum);
      normals.set(length > 1e-9 ? sum.map((v) => v / length) : [x, y, z], i);
    }
  }
  return normals;
}
