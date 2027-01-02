import { DataTexture, LinearFilter, RepeatWrapping, RGFormat, ShaderChunk } from 'three';
import { wavesToGLSL } from './waves';

/**
 * One place for water, light, paint and quiet. Every shader in the sea works out its colour with `lit` and ends with `sea`, and that is
 * what makes everything one picture. Colours here are linear. Numbers about water are per metre.
 */

/** A square of random numbers, each row and column joined to the next, with a second copy moved aside so that three dimensions cost one lookup. */
export function createGrain() {
  const SIZE = 256;
  let seed = 7;
  const value = Uint8Array.from({ length: SIZE * SIZE }, () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 11) & 255);
  const data = new Uint8Array(SIZE * SIZE * 2);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      data[(y * SIZE + x) * 2] = value[y * SIZE + x];
      data[(y * SIZE + x) * 2 + 1] = value[((y + 17) % SIZE) * SIZE + ((x + 37) % SIZE)];
    }
  const texture = new DataTexture(data, SIZE, SIZE, RGFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

/** Call before anything compiles. On built-in graphics, the same paint is laid with fewer strokes. */
export const setDetail = (plain: boolean) => void ((ShaderChunk as Record<string, string>).detail = plain ? '#define PLAIN' : '');

/** Uniforms and noise that corners use too. Goes at the top of a shader, and is already inside LIGHT. */
export const COMMON = /* glsl */ `
#include <detail>
uniform float uTime, uNight, uPlan, uFlip; // uFlip is -1 while a reflection is being drawn
uniform vec3 uEye;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float slowNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
/** The slow push and pull of the water near the bottom. Neighbours lean together, one after another. */
vec2 current(vec2 xz) {
  float wave = uTime * 0.62 - dot(xz, vec2(0.21, 0.13));
  return vec2(sin(wave) + 0.35 * sin(wave * 2.3 + xz.y), 0.45 * sin(wave * 0.7 + 1.3 + xz.x * 0.2));
}
${wavesToGLSL()}
/** Above zero where the lens is under. The lens is a dome in front of the eye, so the waterline crosses the picture. */
float wetness(vec3 eye, vec3 d, float t) {
  vec3 glass = eye + d * 1.5;
  // It slops about a little as it climbs.
  return seaHeight(glass.xz, t) - glass.y + 0.03 * sin(d.x * 7.0 + t * 2.3) + 0.014 * sin(d.x * 17.0 - t * 3.7);
}`;

/** The light and the water, for a fragment shader. */
export const LIGHT = /* glsl */ `${COMMON}
uniform sampler2D uGrain;
uniform vec3 uLightDir, uLightColor, uHaze, uShade;
uniform vec3 uWaterTop, uWaterMid, uWaterLow;
uniform float uRays, uMurk; // how strong the shafts are, and how soon things are lost in the water
uniform vec4 uLamp; // the submarine's searchlight: where, and how bright
uniform vec3 uLampWay;
uniform vec4 uSpark; // the small light that carries the message
uniform vec3 uCityWay, uCityShine; // which way the city is, and what of its light gets this far
uniform vec4 uQuiet; // the box the words are in, in pixels from the bottom left: its middle, then half its size
uniform float uCalm, uTall;
uniform float uBare; // 1 when the picture goes straight to the screen, without the finishing pass
uniform float uStanding; // how much of the light in the water the finishing pass draws instead

/** Smooth noise, looked up instead of worked out. The lookup names its level of detail, so it may stand in a branch. */
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  return textureLod(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).x;
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 two = textureLod(uGrain, (i.xy + vec2(37.0, 17.0) * i.z + f.xy + 0.5) / 256.0, 0.0).xy;
  return mix(two.x, two.y, f.z);
}
float fbm(vec2 p) {
  float sum = 0.0, size = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += size * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    size *= 0.5;
  }
  return sum;
}

// ---- the water ----

const vec3 SUNK = vec3(0.235, 0.88, -0.41); // where light comes from once it has been through the surface

/** Shafts of light, fanning out from where the sun meets the surface. */
float shafts(vec3 d) {
  vec3 a = normalize(cross(SUNK, vec3(0.0, 0.0, 1.0)));
  vec3 b = cross(SUNK, a);
  float angle = atan(dot(d, a), dot(d, b));
  float beam = noise(vec2(angle * 7.0 + 90.0, uTime * 0.16)) * noise(vec2(angle * 17.0 + 99.0, uTime * 0.23 + 4.0));
  return smoothstep(0.14, 0.7, beam) * pow(max(dot(d, SUNK), 0.0), 1.6);
}
/** Open water in any direction, laid in with a wide brush so that it's never one flat blue. The city is only ever a glow in it. */
vec3 waterAt(vec3 d) {
  vec3 c = d.y > 0.0 ? mix(uWaterMid, uWaterTop, smoothstep(0.0, 0.8, d.y)) : mix(uWaterMid, uWaterLow, smoothstep(0.0, 0.62, -d.y));
  #ifdef PLAIN
    float flat_ = noise(vec2(d.x + d.z * 0.7, d.y * 1.6) * 3.2 + 20.0);
    return c * (0.8 + 0.4 * flat_) + uCityShine * pow(max(dot(d, uCityWay), 0.0), 5.0);
  #endif
  float wash = noise3(d * vec3(2.6, 4.2, 2.6) + vec3(20.0 + uTime * 0.012, 20.0, 20.0)) * 0.62 + noise3(d * vec3(6.5, 11.0, 6.5) + vec3(50.0, 50.0 - uTime * 0.015, 50.0)) * 0.38;
  c *= 0.8 + 0.4 * wash;
  c = mix(c, c * vec3(0.72, 1.1, 1.02), smoothstep(0.35, 0.75, noise3(d * 3.3 + 70.0)) * 0.35);
  return c + uCityShine * pow(max(dot(d, uCityWay), 0.0), 5.0) * (0.75 + 0.5 * wash);
}
vec3 openWater(vec3 d) { return waterAt(d) + mix(uWaterTop, vec3(0.5, 0.9, 1.0), 0.45) * shafts(d) * uRays * (1.0 - 0.8 * uStanding); }

/** What's left of daylight this far down. Red goes first, then orange and yellow, then green. */
vec3 daylight(float deep) {
  vec3 left = exp(-deep * vec3(0.06, 0.026, 0.017)) * exp(-max(deep - 22.0, 0.0) * 0.042);
  return mix(left, left * vec3(0.16, 0.26, 0.42) + vec3(0.0, 0.004, 0.012), uNight * step(0.01, deep));
}
/** Sunlight bent by the waves into a moving net. It falls on whatever faces up, and thins out with depth. */
float caustics(vec3 at) {
  // None of it gets this far down. The whole picture is this deep, so the graphics card can really skip the rest.
  if (uEye.y < -33.0) return 0.0;
  vec2 p = at.xz - at.y * SUNK.xz * 0.9;
  vec2 drift = vec2(uTime * 0.17, -uTime * 0.12);
  float warp = noise(p * 0.5 + 11.0) * 1.3;
  float one = abs(noise(p * 1.15 + drift + warp) - noise(p * 1.3 - drift.yx + 31.0));
  #ifdef PLAIN
    return pow(1.0 - smoothstep(0.0, 0.28, one), 3.0);
  #endif
  float two = abs(noise(p * 2.3 - drift * 1.4 + 57.0) - noise(p * 2.0 + drift.yx * 1.2 + warp));
  return pow(1.0 - smoothstep(0.0, 0.3, one), 3.0) * 0.8 + pow(1.0 - smoothstep(0.0, 0.26, two), 3.0) * 0.4;
}

// ---- the small lights ----

/** What the submarine's lamp and the message's light put on a place. Down here it's the only light with red in it. */
vec3 lampAt(vec3 world, vec3 n, float thin) {
  vec3 sum = vec3(0.0);
  vec3 to = uLamp.xyz - world;
  float far = length(to);
  to /= max(far, 0.001);
  float ahead = dot(-to, uLampWay);
  float cone = smoothstep(0.82, 0.96, ahead) + 0.15 * smoothstep(0.2, 0.9, ahead);
  sum += vec3(1.0, 0.84, 0.6) * uLamp.w * cone / (1.15 + 0.024 * far * far) * exp(-far * vec3(0.045, 0.014, 0.01)) * (0.2 + 0.8 * max(dot(n, to), 0.0) + 0.35 * thin);
  if (uSpark.w <= 0.0) return sum;
  to = uSpark.xyz - world;
  far = length(to);
  sum += vec3(1.0, 0.78, 0.42) * uSpark.w / (0.6 + far * far * 0.5) * (0.35 + 0.65 * max(dot(n, to / max(far, 0.001)), 0.0));
  return sum;
}

// ---- paint ----

/** Lays colour on as gouache: long strokes of a dry brush, and pools where the wash was wetter, warmer here and cooler there. */
vec3 gouache(vec3 base, vec3 p, float fine) {
  vec2 q = vec2(p.x + p.z * 0.62, p.y - p.z * 0.55) * fine;
  float seen = 1.0 - smoothstep(0.25, 0.9, length(fwidth(q)) * 5.0);
  float pool = noise(q * 0.9 + 13.0) - 0.5;
  #ifdef PLAIN
    return max(base * (1.0 + pool * 0.5 + (noise(vec2(q.x * 3.0 + pool * 2.0, q.y * 12.0) + 5.0) - 0.5) * 0.3 * seen), 0.0);
  #endif
  float stroke = noise(vec2(q.x * 2.2 + pool * 2.0, q.y * 9.0) + 5.0) * 0.6 + noise(vec2(q.x * 5.0, q.y * 21.0) + 71.0) * 0.4 - 0.5;
  base *= 1.0 + pool * 0.42 + stroke * 0.34 * seen;
  return max(base * (1.0 + vec3(0.16, 0.02, -0.16) * (noise(q * 1.7 + 41.0) - 0.5) * 2.0), 0.0);
}
/** A little light from behind the eye, because the sun is in front of it. */
const vec3 FILL = vec3(-0.447, 0.745, 0.497);
/**
 * The light on a surface, the same for everything. base is its colour in plain daylight. shade is 0 in a hollow and 1 in the open.
 * thin is 1 where light comes through it, as through a fin or a frond, and 0 for something solid. day is what the water has left of the light.
 */
vec3 lightOn(vec3 base, vec3 n, float shade, float thin, vec3 world, vec3 day) {
  if (uFlip < 0.0) { world.y = -world.y; n.y = -n.y; }
  float deep = max(0.0, -world.y);
  float under = smoothstep(0.0, 0.8, deep);
  vec3 sun = normalize(mix(uLightDir, SUNK, under));
  float face = dot(n, sun), up = 0.5 + 0.5 * n.y, fill = smoothstep(-0.55, 0.8, dot(n, FILL));
  // Two soft steps of tone, as if laid down one over the other.
  float tone = smoothstep(-0.22, 0.24, face) * 0.55 + smoothstep(0.34, 0.78, face) * 0.45;
  vec3 air = mix(uShade * 0.42, uHaze * 0.5, up) + mix(uShade, uLightColor, 0.55) * fill * mix(0.4, 0.3, uNight);
  vec3 water = mix(vec3(0.27, 0.34, 0.38), vec3(0.62, 0.84, 0.9), up) + vec3(0.2, 0.24, 0.24) * fill;
  float net = caustics(world) * under * exp(-deep * 0.055) * max(n.y + 0.3, 0.0) * (1.0 - 0.8 * uNight);
  vec3 c = base * mix(air, water, under) * (0.35 + 0.65 * shade);
  c += base * uLightColor * tone * (0.3 + 0.7 * shade) * mix(0.9, 0.62, under) * mix(1.0, 0.45, uNight);
  c += (base * 1.25 + 0.03) * vec3(0.85, 1.0, 0.92) * net * shade * 0.95;
  c += base * uLightColor * smoothstep(0.05, 0.9, -face) * thin * (0.5 + 0.5 * net) * 0.8;
  return c * day + base * lampAt(world, n, thin) * (0.4 + 0.6 * shade);
}
vec3 lit(vec3 base, vec3 n, float shade, float thin, vec3 world) { return lightOn(base, n, shade, thin, world, daylight(max(0.0, -world.y * uFlip))); }
/** The same for what the page keeps room for. It hangs right in front of you, so it keeps its colours at any depth. */
vec3 held(vec3 base, vec3 n, float shade, float thin, vec3 world) { return lightOn(base, n, shade, thin, vec3(world.x, max(world.y, -7.0), world.z), vec3(1.08, 0.99, 0.94) * mix(1.0, 1.35, uNight)); }
/** The glint on something wet. */
vec3 wet(vec3 n, vec3 look, float gloss, vec3 world) {
  float deep = max(0.0, -world.y);
  vec3 sun = normalize(mix(uLightDir, SUNK, smoothstep(0.0, 0.8, deep)));
  float glint = pow(max(dot(n, normalize(sun - look)), 0.0), 34.0);
  vec3 to = normalize(uLamp.xyz - world);
  float lamp = pow(max(dot(n, normalize(to - look)), 0.0), 40.0);
  return (uLightColor * glint * daylight(deep) * 0.8 + lampAt(world, to, 0.0) * lamp * 0.7) * gloss;
}

// ---- the blueprint ----

/** The same scene drawn as lines. It spreads from the eye, so uPlan is how many metres it has reached. line is 1 on an edge. */
vec3 planned(vec3 c, float line, float away) {
  if (uPlan <= 0.0) return c;
  float ahead = uPlan - away;
  vec3 drawn = mix(vec3(0.008, 0.075, 0.34), vec3(0.42, 0.66, 1.0), clamp(line, 0.0, 1.0) * (0.25 + 0.75 * exp(-away * 0.03)));
  c = mix(c, drawn, smoothstep(0.0, 0.4, ahead));
  return c + vec3(0.5, 0.8, 1.0) * exp(-abs(ahead) * 2.2) * 0.8;
}
float edges(vec3 bary) {
  vec3 e = smoothstep(vec3(0.0), fwidth(bary) * 1.3, bary);
  return 1.0 - min(min(e.x, e.y), e.z);
}
/** One line every so many metres, always a pixel or so wide, gone where they'd crowd together. */
float ruled(float at, float gap) {
  float x = at / gap;
  float w = max(fwidth(x), 0.00001);
  return (1.0 - smoothstep(0.0, w * 1.3, abs(fract(x - 0.5) - 0.5))) * (1.0 - smoothstep(0.12, 0.4, w));
}
float globe(vec3 d) { return max(ruled(asin(clamp(d.y, -1.0, 1.0)), 0.1309), ruled(atan(d.x, -d.z), 0.1309)) * 0.42; }

// ---- the last step of every shader ----

/** Whether this pixel looks through water. */
bool submerged(vec3 d) { return uEye.y < -2.6 || (uEye.y < 2.6 && wetness(uEye, d, uTime) > 0.0); }
/** How far inside the calm round the words this pixel is, 0 to 1. Its edge is ragged, like a wash that was left to run. */
float calmOn(vec2 at) {
  if (uCalm < 0.01) return 0.0;
  // The edge only ever wanders outwards, so the words themselves always lie on quiet water.
  float ragged = noise(at / uTall * 2.6 + uTime * 0.03 + 60.0) * 0.12;
  float off = length(max(abs(at - uQuiet.xy) - uQuiet.zw, 0.0)) / uTall;
  return (1.0 - smoothstep(0.0, 0.24, off - ragged)) * uCalm;
}
float calmHere() { return calmOn(gl_FragCoord.xy); }
/** Quiet, deep water, for words to lie on. */
vec3 stilled(vec3 d) { return waterAt(d) * mix(vec3(0.27, 0.37, 0.46), vec3(0.3, 0.42, 0.54), smoothstep(3.0, 20.0, -uEye.y)); }
/** Nothing is left behind the words themselves. A hint of an animal there would only look like a shadow. */
vec3 calmed(vec3 c, vec3 d) {
  #ifdef PAINTED
    // The submarine always keeps beside the words, so it only steps back into the dusk.
    return mix(c, stilled(d), smoothstep(0.3, 1.0, calmHere()) * 0.62);
  #endif
  return mix(c, stilled(d), smoothstep(0.0, 0.9, calmHere()) * 0.99);
}
/** Something held up to be seen that has sunk back for now: at 1 it's a shape in the water, at 2 it's gone. Behind the words it's gone too. */
vec3 sunk(vec3 c, vec3 d, float deep) {
  c = mix(c, waterAt(d) * (0.8 + 0.2 * clamp(deep - 1.0, 0.0, 1.0)), min(deep, 1.0));
  float calm = calmHere();
  return mix(c, stilled(d), mix(min(1.0, calm * 1.15), 0.93 * calm, clamp(deep - 1.0, 0.0, 1.0)));
}

/**
 * Everything between the eye and a place: water that takes the colours out one at a time, or the haze of a clear morning, then the
 * quiet round the words, then the blueprint. glow is light of its own, which carries further. Its alpha tells the finishing pass that it may be touched.
 */
vec4 sea(vec3 c, vec3 glow, vec3 world, float line) {
  vec3 look = world - uEye;
  float away = length(look);
  vec3 d = look / max(away, 0.001);
  if (submerged(d)) {
    c *= exp(-away * vec3(0.02, 0.007, 0.005));
    c = mix(waterAt(d), c, exp(-away * uMurk)) + glow * exp(-away * vec3(0.05, 0.032, 0.026));
    c = calmed(c, d);
  } else c = mix(c, uHaze, 1.0 - exp(-max(away - 8.0, 0.0) * mix(0.0048, 0.011, uNight))) + glow;
  return vec4(planned(max(c, 0.0), line, away), 1.0);
}
vec4 sea(vec3 c, vec3 world, float line) { return sea(c, vec3(0.0), world, line); }`;
