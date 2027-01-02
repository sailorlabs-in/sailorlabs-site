/**
 * The colours each kind of animal wears, drawn from the real species. All of them live in the Indo-Pacific. A number picks one in the
 * shader, so every fish shares one program. Places are on the body: x runs from the tail to the nose, y up, and z out to the side.
 */
export const COAT = { plain: 0, sergeant: 1, fusilier: 2, banner: 3, mackerel: 4, turtle: 5, manta: 6, shark: 7, lantern: 8, anthias: 9, clown: 10, humpback: 11, spinner: 12, trevally: 13, gull: 14, cleaner: 15 } as const;
export type Coat = keyof typeof COAT;

/** Needs the kit and the skins. None of it measures slopes, so it may all stand in branches. */
export const coats = /* glsl */ `
uniform float uCoat;
float band(float at, float middle, float half_, float edge) { return 1.0 - smoothstep(half_, half_ + edge, abs(at - middle)); }
/** own is light the animal makes itself. */
vec3 coat(vec3 p, vec3 tint, out vec3 own) {
  own = vec3(0.0);
  float x = p.x, y = p.y, out_ = abs(p.z);
  float ragged = noise(p.xy * 11.0 + 3.0) - 0.5, broad = noise(vec2(x + p.z * 0.6, y - p.z * 0.4) * 2.6 + 9.0);
  if (uCoat < 0.5) return tint;
  if (uCoat < 1.5) {
    // Indo-Pacific sergeant: silver, a yellow back, and five dark bars that narrow towards the belly.
    vec3 c = mix(vec3(0.70, 0.80, 0.80), vec3(0.88, 0.70, 0.16), smoothstep(0.06, 0.34, y + ragged * 0.1)) * tint;
    float bars = 0.0;
    for (int i = 0; i < 5; i++) bars = max(bars, band(x + ragged * 0.03, 0.47 - 0.275 * float(i), 0.05 + 0.05 * smoothstep(-0.3, 0.4, y), 0.03));
    c = mix(c, vec3(0.035, 0.05, 0.085), bars * smoothstep(-0.42, -0.2, y));
    return mix(c, vec3(0.30, 0.36, 0.40), smoothstep(-0.76, -1.1, x) * 0.6);
  }
  if (uCoat < 2.5) {
    // Blue and gold fusilier: gold over the back and the whole tail, parted from the blue by a slanting line.
    vec3 c = mix(vec3(0.05, 0.30, 0.72), vec3(0.16, 0.58, 0.92), smoothstep(-0.16, 0.1, y + ragged * 0.05)) * tint;
    c = mix(c, vec3(0.78, 0.88, 0.94), smoothstep(-0.04, -0.17, y) * smoothstep(-0.6, -0.2, x));
    return mix(c, vec3(0.96, 0.70, 0.08), smoothstep(-0.02, 0.02, y - 0.03 - 0.26 * x + ragged * 0.03));
  }
  if (uCoat < 3.5) {
    // Schooling bannerfish: white, two broad black bands, and gold on everything behind.
    vec3 c = vec3(0.90, 0.91, 0.86) * tint;
    c = mix(c, vec3(0.95, 0.72, 0.08), smoothstep(-0.38, -0.5, x - 0.16 * y + ragged * 0.03) * smoothstep(1.0, 0.7, y));
    float bands = max(band(x, 0.30 + 0.06 * y, 0.115, 0.02), band(x, -0.26 - 0.34 * y, 0.12, 0.02) * smoothstep(0.95, 0.75, y));
    bands = max(bands, band(x, 0.62 - 0.1 * y, 0.05, 0.02) * smoothstep(0.0, 0.08, y));
    return mix(c, vec3(0.022, 0.025, 0.035), bands);
  }
  if (uCoat < 4.5) {
    // Mackerel: a green blue back with dark wavy bars, a thread of gold, and flanks like a mirror.
    vec3 c = mix(vec3(0.80, 0.88, 0.90), vec3(0.06, 0.28, 0.34), smoothstep(-0.01, 0.11, y + ragged * 0.03)) * tint;
    float wave = sin(x * 24.0 + 2.4 * sin(y * 26.0 + x * 3.0));
    c = mix(c, vec3(0.01, 0.05, 0.08), smoothstep(0.1, 0.5, wave) * smoothstep(0.02, 0.07, y) * 0.85);
    c = mix(c, vec3(0.80, 0.66, 0.24), band(y, 0.012 + 0.02 * x, 0.008, 0.02) * 0.6);
    return mix(c, vec3(0.20, 0.32, 0.34), smoothstep(-0.72, -1.0, x) * 0.7);
  }
  if (uCoat < 5.5) {
    // Green turtle: amber and olive shields, each streaked outwards from its hub, and freckled skin with pale seams.
    float shell = smoothstep(1.04, 0.96, length(vec2((x + 0.02) / 0.80, p.z / 0.64))) * step(-0.06, y);
    vec2 s = vec2(1.0, 1.732), q = p.xz * uHide.y;
    vec2 a = mod(q, s) - 0.5 * s, b = mod(q + 0.5 * s, s) - 0.5 * s;
    vec2 g = dot(a, a) < dot(b, b) ? a : b;
    float rays = noise(vec2(atan(g.y, g.x + 0.18) * 4.5 + 30.0, length(g) * 2.0 + floor(q.x) * 3.0));
    vec3 plate = mix(vec3(0.15, 0.10, 0.035), vec3(0.52, 0.34, 0.10), smoothstep(0.28, 0.75, rays));
    plate = mix(plate, vec3(0.20, 0.22, 0.07), smoothstep(0.45, 0.8, broad) * 0.6);
    vec2 f = p.xz * 8.5;
    float seam = abs(noise(f) - noise(f.yx * 1.1 + 31.0));
    vec3 skin = mix(vec3(0.66, 0.60, 0.36), vec3(0.20, 0.17, 0.08), smoothstep(0.03, 0.13, seam));
    skin = mix(skin, vec3(0.80, 0.74, 0.50), smoothstep(0.02, -0.06, y) * smoothstep(0.7, 0.2, out_));
    return mix(skin, plate, shell) * tint;
  }
  if (uCoat < 6.5) {
    // Reef manta: near black above with pale shoulders, white below with a few spots that are its alone.
    vec3 c = vec3(0.045, 0.06, 0.085) * (0.8 + 0.5 * broad) * tint;
    float shoulder = band(x, 0.46 - 0.34 * out_, 0.10 + 0.05 * ragged, 0.09) * smoothstep(0.14, 0.3, out_) * smoothstep(1.3, 0.7, out_);
    c = mix(c, vec3(0.42, 0.48, 0.52), shoulder * 0.85);
    vec3 under = vec3(0.82, 0.86, 0.86);
    under = mix(under, vec3(0.06, 0.07, 0.09), smoothstep(0.69, 0.75, noise(p.xz * 6.5 + 5.0)) * smoothstep(0.9, 0.4, out_) * smoothstep(0.3, 0.0, x));
    under = mix(under, vec3(0.20, 0.23, 0.27), smoothstep(0.95, 1.7, out_ + ragged * 0.3));
    for (int i = 0; i < 5; i++) under = mix(under, vec3(0.10, 0.11, 0.13), band(x, 0.46 - 0.085 * float(i) + 0.1 * out_, 0.008, 0.012) * band(out_, 0.2, 0.09, 0.03));
    return mix(c, under, smoothstep(0.005, -0.02, y + 0.012 * ragged));
  }
  if (uCoat < 7.5) {
    // Grey reef shark: bronze grey, white below, and a dark edge along the tail.
    vec3 c = mix(vec3(0.34, 0.37, 0.37), vec3(0.20, 0.23, 0.25), smoothstep(-0.05, 0.3, y)) * (0.85 + 0.3 * broad) * tint;
    c = mix(c, vec3(0.86, 0.87, 0.84), smoothstep(-0.04, -0.14, y + ragged * 0.05 + 0.03 * x) * smoothstep(0.5, 0.3, out_));
    c = mix(c, vec3(0.035, 0.04, 0.05), max(smoothstep(-2.25, -2.5, x + 0.55 * abs(y - 0.1)), smoothstep(0.86, 1.2, out_)) * 0.85);
    for (int i = 0; i < 5; i++) c *= 1.0 - 0.7 * band(x, 1.16 - 0.09 * float(i) - 0.12 * y, 0.006, 0.014) * band(y, 0.02, 0.13, 0.04) * step(0.1, out_);
    return c;
  }
  if (uCoat < 8.5) {
    // Lanternfish: dull silver, with rows of small lamps of its own along the belly.
    vec3 c = mix(vec3(0.42, 0.48, 0.54), vec3(0.045, 0.07, 0.11), smoothstep(-0.06, 0.1, y)) * tint;
    float row = 0.0;
    vec2 at = vec2(x * 8.5, 0.0);
    row = smoothstep(0.34, 0.16, length(vec2(fract(at.x) - 0.5, (y + 0.135 - 0.02 * x * x) * 8.5)));
    at = vec2(x * 4.6 + 0.4, 0.0);
    row = max(row, smoothstep(0.26, 0.10, length(vec2(fract(at.x) - 0.5, (y + 0.03 + 0.05 * sin(floor(at.x) * 2.3)) * 4.6))) * 0.9);
    row = max(row, smoothstep(0.07, 0.03, distance(p.xy, vec2(0.95, -0.045))));
    own = vec3(0.12, 0.72, 0.86) * row * step(0.02, out_) * (0.6 + 0.4 * sin(uTime * 1.3 + tint.g * 90.0));
    return c;
  }
  if (uCoat < 9.5) {
    // Anthias: the colour of its sex, paler below, with a violet line from the eye to the fin.
    vec3 c = tint * mix(1.12, 0.78, smoothstep(-0.3, 0.45, y + ragged * 0.2));
    c = mix(c, vec3(0.97, 0.72, 0.58), smoothstep(-0.16, -0.38, y) * 0.55);
    c = mix(c, vec3(0.42, 0.20, 0.66), band(y, 0.02 - 0.28 * (0.72 - x), 0.018, 0.03) * band(x, 0.5, 0.2, 0.05) * 0.8);
    return mix(c, vec3(0.80, 0.42, 0.72), smoothstep(-0.95, -1.24, x) * 0.6);
  }
  if (uCoat < 10.5) {
    // Clown anemonefish: three white bands with black edges. The middle one bulges forward.
    vec3 c = tint * mix(1.1, 0.85, smoothstep(-0.2, 0.4, y));
    float one = abs(x - 0.44 - 0.05 * y) - 0.075, two = abs(x + 0.06 - 0.10 * exp(-y * y * 40.0)) - 0.11, three = abs(x + 0.68) - 0.05;
    float d = min(one, min(two, three)) + ragged * 0.02;
    c = mix(c, vec3(0.02, 0.02, 0.025), smoothstep(0.045, 0.02, d));
    c = mix(c, vec3(0.90, 0.92, 0.90), smoothstep(0.008, -0.008, d));
    return mix(c, vec3(0.03, 0.03, 0.035), smoothstep(0.58, 0.68, y) + smoothstep(-1.1, -1.22, x) + smoothstep(0.42, 0.47, out_));
  }
  if (uCoat < 11.5) {
    // Humpback: slate, knobs on its head, old scratches, and a white throat in long folds.
    vec3 c = vec3(0.17, 0.22, 0.27) * (0.6 + 0.8 * broad) * tint;
    float belly = smoothstep(-0.18, -0.34, y + ragged * 0.12 + 0.05 * broad) * smoothstep(-1.2, -0.4, x);
    c = mix(c, vec3(0.62, 0.68, 0.70), max(belly, smoothstep(0.8, 1.1, out_ + ragged * 0.5) * smoothstep(-1.0, -0.3, x) * 0.8) * 0.9);
    c *= 1.0 - 0.45 * belly * smoothstep(0.3, 0.9, sin(p.z * 46.0));
    vec2 k = vec2(x, y + out_ * 0.4) * 5.2;
    float knob = smoothstep(0.30, 0.16, length(fract(k) - 0.3 - 0.4 * vec2(hash(floor(k)), hash(floor(k) + 7.0)))) * step(0.45, hash(floor(k) + 3.0)) * smoothstep(1.7, 2.1, x);
    c = mix(c, vec3(0.40, 0.43, 0.42), knob * 0.8);
    return mix(c, vec3(0.38, 0.44, 0.47), smoothstep(0.80, 0.86, noise(vec2(x * 1.4 + y * 5.0, y * 17.0 - x * 9.0))) * 0.6);
  }
  if (uCoat < 12.5) {
    // Spinner dolphin: a dark cape, a grey flank and a white belly, each with a soft edge, and a stripe from eye to flipper.
    vec3 c = mix(vec3(0.36, 0.41, 0.46), vec3(0.085, 0.10, 0.13), smoothstep(0.05, 0.13, y + 0.10 * x * x - 0.05 + ragged * 0.03)) * tint;
    c = mix(c, vec3(0.86, 0.87, 0.84), smoothstep(-0.07, -0.15, y + 0.03 * sin(x * 2.0) + ragged * 0.03) * step(out_, 0.3));
    c = mix(c, vec3(0.07, 0.08, 0.10), band(y, 0.02 - 0.22 * (1.0 - x), 0.016, 0.03) * band(x, 0.75, 0.25, 0.05) * 0.8);
    return mix(c, vec3(0.06, 0.07, 0.09), max(smoothstep(0.28, 0.36, out_), smoothstep(1.4, 1.5, x)) * 0.9);
  }
  if (uCoat < 13.5) {
    // Bigeye trevally: bright silver, a blue green back, and a dark keel before the tail.
    vec3 c = mix(vec3(0.80, 0.87, 0.89), vec3(0.13, 0.30, 0.36), smoothstep(0.08, 0.34, y + ragged * 0.08)) * tint;
    c = mix(c, vec3(0.05, 0.08, 0.10), band(y, 0.0, 0.012, 0.015) * smoothstep(-0.2, -0.4, x) * 0.9);
    c = mix(c, vec3(0.04, 0.05, 0.06), smoothstep(0.03, 0.02, distance(p.xy, vec2(0.46, 0.2))));
    return mix(c, vec3(0.30, 0.34, 0.24), smoothstep(-0.8, -1.15, x) * 0.7);
  }
  if (uCoat > 14.5) {
    // Bluestreak cleaner wrasse: one black stripe from its nose, wider and wider down to its tail, in a blue no other fish wears.
    vec3 c = mix(vec3(0.86, 0.84, 0.66), vec3(0.10, 0.44, 0.98), smoothstep(0.75, -0.1, x));
    return mix(c * tint, vec3(0.012, 0.014, 0.03), band(y, 0.02, 0.022 + 0.085 * smoothstep(1.0, -0.9, x), 0.012));
  }
  // A crested tern or a gull: white, with a grey mantle and dark wing tips.
  vec3 c = mix(tint, vec3(0.50, 0.57, 0.66), smoothstep(0.02, 0.07, y + 0.05 * out_) * smoothstep(0.34, 0.2, x));
  return mix(c, vec3(0.06, 0.08, 0.13), smoothstep(1.02, 1.2, out_));
}`;
