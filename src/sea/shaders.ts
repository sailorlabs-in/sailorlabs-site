import { PLEATS } from './paper';
import { wavesToGLSL } from './waves';

export const RIPPLES = 10;
export const MAX_BOATS = 6;

export const noise = /* glsl */ `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0;
  float size = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += size * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    size *= 0.5;
  }
  return sum;
}`;

/** Colour of open water in any direction, and which side of the surface a pixel starts on. */
export const water = /* glsl */ `
uniform vec3 uWaterTop;
uniform vec3 uWaterMid;
uniform vec3 uWaterLow;
vec3 waterAt(vec3 d) {
  return d.y > 0.0 ? mix(uWaterMid, uWaterTop, smoothstep(0.0, 0.85, d.y)) : mix(uWaterMid, uWaterLow, smoothstep(0.0, 0.7, -d.y));
}
float clarity(float dist) { return exp(-dist * 0.062); }`;

/** How near a pixel is to the words on the page: things in the water go quiet there. */
export const quiet = /* glsl */ `
uniform vec4 uQuiet; // quiet left of x, right of y and below z, in pixels; and how much
float hushed() {
  float left = 1.0 - smoothstep(uQuiet.x - 140.0, uQuiet.x, gl_FragCoord.x);
  float right = smoothstep(uQuiet.y, uQuiet.y + 140.0, gl_FragCoord.x);
  float low = 1.0 - smoothstep(uQuiet.z - 140.0, uQuiet.z, gl_FragCoord.y);
  return max(max(left, right), low) * uQuiet.w;
}`;

/**
 * The blueprint: the same scene drawn as lines. It spreads from the eye, so uPlan is how many
 * metres it has reached. `line` is 1 on an edge.
 */
export const plan = /* glsl */ `
uniform float uPlan;
vec3 planned(vec3 c, float line, float away) {
  if (uPlan <= 0.0) return c;
  float ahead = uPlan - away;
  vec3 drawn = mix(vec3(0.008, 0.075, 0.34), vec3(0.42, 0.66, 1.0), line * (0.25 + 0.75 * exp(-away * 0.03)));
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
float globe(vec3 d) { return max(ruled(asin(clamp(d.y, -1.0, 1.0)), 0.1309), ruled(atan(d.x, -d.z), 0.1309)) * 0.42; }`;

/** Shafts of light, fanning out from where the sun meets the surface. Needs noise and water. */
const rays = /* glsl */ `
uniform float uRays;
float shafts(vec3 d) {
  vec3 sun = normalize(vec3(0.22, 0.86, -0.46));
  vec3 a = normalize(cross(sun, vec3(0.0, 0.0, 1.0)));
  vec3 b = cross(sun, a);
  float angle = atan(dot(d, a), dot(d, b));
  float beam = noise(vec2(angle * 7.0, uTime * 0.16)) * noise(vec2(angle * 17.0 + 9.0, uTime * 0.23 + 4.0));
  return smoothstep(0.14, 0.7, beam) * pow(max(dot(d, sun), 0.0), 1.6);
}
vec3 openWater(vec3 d) { return waterAt(d) + vec3(0.32, 0.72, 1.0) * shafts(d) * uRays; }`;

/** Above zero where the lens is under. The lens is a dome in front of the eye, so the waterline crosses the picture. */
const lens = /* glsl */ `
float wetness(vec3 eye, vec3 d, float t) {
  vec3 glass = eye + d * 1.5;
  return seaHeight(glass.xz, t) - glass.y;
}`;

/** Rings that spread from the wake and from taps. Returns height, then slope. */
const ripples = /* glsl */ `
uniform vec4 uRipples[${RIPPLES}]; // x, z, start time, strength
vec3 rippleAt(vec2 p) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < ${RIPPLES}; i++) {
    float age = uTime - uRipples[i].z;
    if (uRipples[i].w <= 0.0 || age < 0.0 || age > 6.0) continue;
    vec2 away = p - uRipples[i].xy;
    float r = max(length(away), 0.001);
    float d = r - age * 1.7;
    float fade = exp(-d * d * 0.55) * exp(-age * 0.8) * uRipples[i].w;
    sum.x += sin(d * 3.2) * fade;
    sum.yz += (away / r) * (3.2 * cos(d * 3.2) - 1.1 * d * sin(d * 3.2)) * fade;
  }
  return sum;
}`;

export const seaVertex = /* glsl */ `
uniform float uTime;
varying vec3 vWorld;
${wavesToGLSL()}
${ripples}
void main() {
  vec3 p = position;
  p.y = seaHeight(p.xz, uTime) + rippleAt(p.xz).x * 0.6;
  vWorld = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

export const seaFragment = /* glsl */ `
uniform float uTime;
uniform float uNight;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uEye;
uniform vec3 uDeep;
uniform vec3 uScatter;
uniform vec3 uZenith;
uniform vec3 uHaze;
uniform vec4 uBoats[${MAX_BOATS}]; // x, z, heading, size
uniform int uBoatCount;
uniform sampler2D uMirror;
uniform vec2 uScreen;
varying vec3 vWorld;
${wavesToGLSL()}
${ripples}
${noise}
${water}
${plan}
${rays}
${lens}

/** Slope of the small waves. Any wave finer than a pixel is left out, so nothing shimmers. */
vec2 chop(vec2 p, float footprint) {
  vec2 slope = vec2(0.0);
  float angle = 0.0;
  float frequency = 0.9;
  float height = 0.085;
  float speed = 1.3;
  for (int i = 0; i < OCTAVES; i++) {
    float visible = 1.0 - smoothstep(0.7, 2.6, frequency * footprint);
    if (visible <= 0.0) break;
    vec2 along = vec2(sin(angle), cos(angle));
    float x = dot(along, p) * frequency + uTime * speed;
    // exp(sin) gives sharp crests and wide troughs, like wind on water.
    float pull = exp(sin(x) - 1.0) * cos(x);
    slope += along * pull * frequency * height * visible;
    p -= along * pull * height * 1.1;
    angle += 2.399963;
    frequency *= 1.24;
    height *= 0.8;
    speed *= 1.09;
  }
  return slope;
}

void main() {
  vec2 p = vWorld.xz;
  vec3 toEye = uEye - vWorld;
  float dist = length(toEye);
  vec3 v = toEye / dist;
  float footprint = max(length(dFdx(p)), length(dFdy(p)));
  bool under = wetness(uEye, -v, uTime) > 0.0;
  if (under == gl_FrontFacing) discard;
  // On the blueprint, the sea is its contour lines.
  float swell = max(ruled(vWorld.y, 0.07), max(ruled(p.x, 2.0), ruled(p.y, 2.0)) * 0.35);

  if (under) {
    // From below you see the sky through a round window, and the deep mirrored outside it.
    vec2 lean = seaSlope(p, uTime) + chop(p, footprint) * 1.5 + rippleAt(p).yz;
    vec3 down = normalize(vec3(lean.x, -1.0, lean.y));
    float window = smoothstep(0.5, 0.86, dot(down, v));
    vec3 seen = mix(waterAt(reflect(-v, down)) * 1.25, mix(uHaze, uLightColor, 0.35), window * mix(0.85, 0.4, uNight));
    seen += uLightColor * pow(max(dot(refract(-v, down, 1.33), uLightDir), 0.0), 60.0) * 0.8;
    gl_FragColor = vec4(planned(mix(openWater(-v), seen, clarity(dist)), swell, dist), 1.0);
    #include <colorspace_fragment>
    return;
  }

  // Gusts roughen some patches and leave others smooth.
  float gust = 0.55 + 0.9 * noise(p * 0.11 + uTime * 0.05);
  vec3 ring = rippleAt(p);
  vec2 slope = seaSlope(p, uTime) + chop(p, footprint) * gust + ring.yz * 0.6;
  vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
  // Far waves hide each other, so on average you see their fronts.
  n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.55 * smoothstep(6.0, 80.0, dist)));

  float facing = max(dot(n, v), 0.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0);
  fresnel = min(fresnel, 0.82);

  // What the surface mirrors: sky, light, and the boats.
  vec3 r = reflect(-v, n);
  r.y = abs(r.y);
  vec3 mirrored = mix(uHaze, uZenith, pow(smoothstep(-0.06, 0.52, r.y), 0.62));
  vec2 at = gl_FragCoord.xy / uScreen + vec2(n.x, -abs(n.z)) * vec2(0.09, 0.12) * clamp(12.0 / dist, 0.2, 1.0);
  vec4 boat = texture2D(uMirror, at);

  // What shows from inside: deep water, brighter where light passes through a crest.
  float crest = smoothstep(-0.45, 0.6, seaHeight(p, uTime) + ring.x);
  float through = pow(max(dot(v, -normalize(vec3(uLightDir.x, 0.0, uLightDir.z))), 0.0), 2.0);
  vec3 body = mix(uDeep, uScatter, 0.16 + 0.42 * crest * (0.6 + 0.4 * through) + 0.35 * clamp(dot(slope, normalize(v.xz)) , 0.0, 0.7));

  float shade = 0.0;
  float foam = 0.0;
  for (int i = 0; i < ${MAX_BOATS}; i++) {
    if (i >= uBoatCount) break;
    vec4 b = uBoats[i];
    vec2 q = (p - b.xy) / b.w;
    float c = cos(b.z);
    float s = sin(b.z);
    q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
    float hull = length(q / vec2(1.75, 0.72));
    shade = max(shade, 1.0 - smoothstep(0.7, 1.9, hull));
    foam += (1.0 - smoothstep(0.0, 0.34, abs(hull - 1.02))) * 0.55;
  }
  body *= 1.0 - 0.6 * shade;

  vec3 c = mix(body, mirrored, fresnel);
  c = mix(c, boat.rgb * 0.92, boat.a * clamp(fresnel * 1.35 + 0.16, 0.0, 0.8));

  // Glitter. Rougher with distance, because the small waves there are averaged away.
  vec3 h = normalize(v + uLightDir);
  float tight = mix(420.0, 70.0, smoothstep(4.0, 60.0, dist));
  c += uLightColor * pow(max(dot(n, h), 0.0), tight) * mix(1.5, 0.55, smoothstep(4.0, 60.0, dist)) * (1.0 - boat.a * 0.8);

  // Foam: a thin line round each hull and what's left in the wake.
  for (int i = 0; i < ${RIPPLES}; i++) {
    float age = uTime - uRipples[i].z;
    if (uRipples[i].w <= 0.0 || age < 0.0 || age > 6.0) continue;
    vec2 away = p - uRipples[i].xy;
    foam += exp(-dot(away, away) / (0.25 + age * 0.35)) * exp(-age * 0.7) * uRipples[i].w * 2.6;
  }
  float froth = smoothstep(0.42, 0.78, fbm(p * 5.5 + slope * 0.8 - uTime * 0.12));
  vec3 white = mix(vec3(0.93, 0.97, 1.0), vec3(0.3, 0.42, 0.66), uNight);
  c = mix(c, white, clamp(foam, 0.0, 1.0) * froth * 0.8);

  // At night the water glows where it's stirred, as it does when it's full of plankton.
  if (uNight > 0.5 && dist < 60.0) {
    vec2 cell = floor(p * 7.0);
    float wink = 0.5 + 0.5 * sin(uTime * (0.8 + 1.6 * hash(cell + 5.0)) + hash(cell) * 40.0);
    float drift = smoothstep(0.52, 0.78, noise(p * 0.34 + uTime * 0.03));
    float spark = smoothstep(0.32, 0.0, length(fract(p * 7.0) - 0.3 - 0.4 * vec2(hash(cell + 1.7), hash(cell + 8.3)))) * step(0.82, hash(cell + 2.9)) * wink * wink;
    float far = exp(-dist * 0.05);
    c += vec3(0.16, 0.85, 0.95) * (drift * (0.09 + 0.12 * crest) + spark * (0.25 + drift) * 0.9 + clamp(foam, 0.0, 1.0) * froth * 0.35) * far;
  }

  // By day the horizon stays a line of blue. At night it melts into the sky.
  c = mix(c, uHaze, smoothstep(30.0, 150.0, dist) * mix(0.62, 0.96, uNight));
  gl_FragColor = vec4(planned(c, swell, dist), 1.0);
  #include <colorspace_fragment>
}`;

export const skyVertex = /* glsl */ `
uniform mat4 uUnproject;
uniform mat4 uCamera;
varying vec3 vDir;
void main() {
  vec4 ray = uUnproject * vec4(position.xy, 1.0, 1.0);
  vDir = (uCamera * vec4(ray.xyz / ray.w, 0.0)).xyz;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`;

export const skyFragment = /* glsl */ `
uniform float uTime;
uniform float uNight;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyTop;
uniform vec3 uZenith;
uniform vec3 uHaze;
uniform vec3 uEye;
varying vec3 vDir;
${noise}
${wavesToGLSL()}
${water}
${plan}
${rays}
${lens}

/** Where a heap of cloud can be: flat underneath, billowing on top. */
float heapBody(vec2 p, float n) {
  float towns = noise(vec2(p.x * 0.55 + n * 9.0, 2.0 + n)) * 0.75 + 0.12;
  // The undersides are level, but not ruled.
  float base = 0.24 + n * 0.8 + (noise(vec2(p.x * 2.6 + n * 7.0, 4.0)) - 0.5) * 0.3 + (noise(vec2(p.x * 8.0, 6.0)) - 0.5) * 0.08;
  float top = base + 0.3 + towns * 2.5;
  float shape = smoothstep(base - 0.1, base + 0.16, p.y) * (1.0 - smoothstep(base + 0.1, top, p.y));
  return shape * 0.74 - 1.06 + (towns - 0.5) * 0.62;
}
/** How deep into it a point is. Each layer adds smaller billows to the last. */
float heap(vec2 p, float n, int layers) {
  float lump = 0.0;
  float size = 0.5;
  vec2 q = p * vec2(1.0, 1.15);
  for (int i = 0; i < 7; i++) {
    if (i >= layers) break;
    lump += size * (1.0 - abs(noise(q + n * 17.0) * 2.0 - 1.0));
    q = mat2(1.7, 1.1, -1.1, 1.7) * q + 3.7;
    size *= 0.52;
  }
  return lump * 0.75 + heapBody(p, n);
}

void main() {
  vec3 d = normalize(vDir);
  float wet = wetness(uEye, d, uTime);
  if (wet > 0.0) {
    vec3 deep = openWater(d);
    // The bright lip where the water climbs the glass.
    deep = mix(deep, vec3(0.86, 0.94, 1.0), (1.0 - smoothstep(0.0, 0.022, wet)) * 0.8);
    gl_FragColor = vec4(planned(deep, globe(d), 70.0), 1.0);
    #include <colorspace_fragment>
    return;
  }
  float up = max(d.y, 0.0);
  vec3 c = mix(uHaze, uSkyTop, smoothstep(0.0, 0.45, up));
  float near = max(dot(d, uLightDir), 0.0);

  // Clouds lie on a flat layer, so they bunch up toward the horizon.
  vec2 q = d.xz / (up + 0.16);
  float cloud = uNight < 0.5 ? 0.0 : fbm(q * 1.1 + vec2(uTime * 0.012, 0.0));
  cloud = smoothstep(0.46, 0.8, cloud) * smoothstep(0.015, 0.12, up);

  if (uNight < 0.5) {
    // Deeper blue overhead, and paler round the sun.
    c = mix(c, uZenith, smoothstep(0.12, 0.75, up) * 0.55);
    // High ice cloud, combed out by the wind.
    vec2 comb = mat2(0.94, 0.34, -0.34, 0.94) * q;
    vec2 strand = vec2(comb.x * 0.55, comb.y * 3.4) + vec2(uTime * 0.008, noise(q * 0.9) * 1.3);
    float wisp = noise(strand) * 0.52 + noise(strand * vec2(1.9, 2.3) + 5.0) * 0.28 + noise(strand * vec2(3.2, 5.9) + 9.0) * 0.17;
    c = mix(c, vec3(1.0), smoothstep(0.42, 0.85, wisp) * smoothstep(0.08, 0.3, up) * 0.62);
    // The sun, and its glow through the haze.
    c = mix(c, uLightColor, pow(near, 60.0) * 0.55 + pow(near, 8.0) * 0.28);
    // Fair-weather clouds piled up behind the horizon, nearer ones drifting faster.
    vec3 shaded = mix(uSkyTop, vec3(0.50, 0.60, 0.78), 0.62);
    float round_ = atan(d.x, -d.z);
    vec2 sunwards = normalize(vec2(atan(uLightDir.x, -uLightDir.z) - round_, (uLightDir.y - d.y) * 1.4) + 0.001) * vec2(0.17, 0.24);
    for (int i = 0; i < 2; i++) {
      float n = float(i);
      vec2 at = vec2(round_ * (4.6 - n * 1.3) + uTime * (0.004 + n * 0.005) + n * 5.3, up * (13.0 - n * 3.9));
      // Most of the sky has none, so look there before working out the billows.
      if (heapBody(at, n) < -0.7) continue;
      float body = heap(at, n, 7);
      if (body <= 0.0) continue;
      // Compare with points nearer the sun: less cloud there means this side is lit.
      float lit = clamp(0.6 + (body - heap(at + sunwards, n, 5)) * 2.3, 0.0, 1.0);
      // Crisp on the sunny side and soft underneath, where a hard rim looks cut out.
      float edge = smoothstep(0.0, mix(0.42, 0.1, lit), body);
      vec3 puff = mix(shaded, vec3(1.0, 0.985, 0.95), lit);
      // Light comes through where it's thin, most of all in front of the sun.
      puff += uLightColor * lit * (1.0 - smoothstep(0.0, 0.2, body)) * (0.1 + 0.5 * pow(near, 12.0));
      puff = mix(puff, uHaze, (0.62 - n * 0.16) * exp(-up * 9.0));
      c = mix(c, puff, edge * (0.97 - n * 0.05));
    }
    c += uLightColor * smoothstep(0.9988, 0.9995, dot(d, uLightDir)) * 0.6;
  } else {
    vec2 grid = d.xy / max(-d.z, 0.2) * 95.0;
    vec2 cell = floor(grid);
    float seed = hash(cell);
    vec2 spot = vec2(hash(cell + 7.1), hash(cell + 3.7)) * 0.7 + 0.15;
    float star = smoothstep(0.11, 0.0, length(fract(grid) - spot)) * step(0.955, seed);
    c += star * vec3(0.7, 0.82, 1.0) * (0.35 + 0.65 * hash(cell + 1.3)) * smoothstep(0.05, 0.25, up);
    // The Milky Way: a leaning band, brightest along its middle and broken up by dust.
    float across = dot(d, normalize(vec3(0.62, 0.5, 0.42))) - 0.16;
    float band = exp(-across * across * 26.0) * smoothstep(0.06, 0.4, up);
    float dust = fbm(d.xy * 6.5 + 11.0);
    c += vec3(0.42, 0.52, 0.86) * band * smoothstep(0.3, 0.8, dust) * 0.42;
    vec2 fine = d.xy / max(-d.z, 0.2) * 210.0;
    c += step(0.93, hash(floor(fine))) * smoothstep(0.34, 0.0, length(fract(fine) - 0.5)) * band * vec3(0.75, 0.85, 1.0) * 0.6;
    // Now and then a star falls.
    float turn = floor(uTime / 7.0);
    float fall = fract(uTime / 7.0) * 7.0;
    if (fall < 0.9) {
      vec2 sky = d.xy / max(-d.z, 0.2);
      vec2 start = vec2(hash(vec2(turn, 1.0)) * 1.1 - 0.35, 0.42 + 0.22 * hash(vec2(turn, 2.0)));
      vec2 way = normalize(vec2(hash(vec2(turn, 3.0)) - 0.5, -0.42));
      vec2 rel = sky - start - way * fall * 0.55;
      float back = dot(rel, -way);
      float beside = length(rel + way * back);
      c += vec3(0.85, 0.93, 1.0) * smoothstep(0.0022, 0.0, beside) * step(0.0, back) * exp(-back * 16.0) * sin(3.1416 * fall / 0.9);
    }
    c = mix(c, uHaze * 1.25, cloud * 0.45);

    float angle = acos(clamp(dot(d, uLightDir), -1.0, 1.0));
    vec3 side = normalize(cross(uLightDir, vec3(0.0, 1.0, 0.0)));
    vec2 face = vec2(dot(d, side), dot(d, cross(side, uLightDir))) / 0.038;
    float seas = smoothstep(0.42, 0.68, fbm(face * 1.5 + 4.0));
    vec3 moon = mix(vec3(0.95, 0.96, 0.92), vec3(0.58, 0.64, 0.72), seas * 0.75);
    moon *= 1.0 - 0.25 * dot(face, face);
    c += vec3(0.2, 0.34, 0.62) * (exp(-angle * 13.0) * 0.6);
    c = mix(c, moon, 1.0 - smoothstep(0.036, 0.0385, angle));
  }
  gl_FragColor = vec4(planned(c, globe(d), 125.0), 1.0);
  #include <colorspace_fragment>
}`;

const spin = /* glsl */ `
vec3 spin(vec3 p, vec3 axis, float a) {
  return p * cos(a) + cross(axis, p) * sin(a) + axis * dot(axis, p) * (1.0 - cos(a));
}`;

export const boatVertex = /* glsl */ `
attribute vec3 bary;
attribute vec3 middle; // of this triangle
attribute vec4 fling; // which way it flies, and how much it lags
uniform float uApart; // 0 folded, 1 in pieces
varying vec3 vWorld;
varying vec3 vBary;
${spin}
void main() {
  float k = clamp(uApart * (1.0 + fling.w) - fling.w, 0.0, 1.0);
  vec3 q = middle + spin(position - middle, normalize(fling.xyz + 0.01), k * 7.0) + fling.xyz * k * vec3(3.2, 2.6, 2.4) + vec3(0.0, k * 1.5, 0.0);
  vec4 p = modelMatrix * vec4(q, 1.0);
  vWorld = p.xyz;
  vBary = bary;
  gl_Position = projectionMatrix * viewMatrix * p;
}`;

export const boatFragment = /* glsl */ `
uniform vec3 uEye;
uniform vec3 uFill;
uniform vec3 uPaper;
uniform vec3 uShade;
uniform float uFlip; // -1 while drawing the reflection
uniform float uTime;
varying vec3 vWorld;
varying vec3 vBary;
${noise}
${wavesToGLSL()}
${water}
${plan}
${lens}
void main() {
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(n, uEye - vWorld) < 0.0) n = -n;
  // Paper lets some light through, so the far side is never fully dark.
  float k = smoothstep(-0.55, 0.75, dot(n, uFill * vec3(1.0, uFlip, 1.0)));
  k -= (noise(vWorld.xy * 38.0) + noise(vWorld.zy * 61.0) - 1.0) * 0.045;
  vec3 c = mix(uPaper * uShade, uPaper, clamp(k, 0.0, 1.0));
  vec3 e = smoothstep(vec3(0.0), fwidth(vBary) * 1.4, vBary);
  c = mix(c, uPaper, (1.0 - min(min(e.x, e.y), e.z)) * 0.4);
  vec3 look = vWorld - uEye;
  float away = length(look);
  if (uFlip > 0.0 && wetness(uEye, look / away, uTime) > 0.0) c = mix(waterAt(look / away), c * 0.8, clarity(away));
  gl_FragColor = vec4(planned(c, edges(vBary) * 1.6, away), 1.0);
  #include <colorspace_fragment>
}`;

/** Specks and bubbles in a box that travels with the camera, so there is no end to them. */
export const speckVertex = /* glsl */ `
attribute float size;
uniform float uTime;
uniform vec3 uEye;
uniform float uPixels;
varying float vShow;
varying float vRound;
void main() {
  vec3 box = vec3(22.0, 15.0, 22.0);
  vec3 drift = vec3(sin(uTime * 0.2 + position.y * 40.0) * 0.4, uTime * (0.06 + size * size * 0.9), 0.0);
  vec3 q = mod(position * box + drift - uEye, box) - box * 0.5;
  vec4 view = viewMatrix * vec4(uEye + q, 1.0);
  vShow = smoothstep(0.4, 1.6, -view.z) * (1.0 - smoothstep(6.0, 11.0, length(q))) * smoothstep(0.1, 0.8, -(uEye.y + q.y));
  vRound = size;
  gl_Position = projectionMatrix * view;
  gl_PointSize = uPixels * (0.012 + size * size * 0.05) / max(-view.z, 0.4);
}`;

export const speckFragment = /* glsl */ `
uniform vec3 uLightColor;
varying float vShow;
varying float vRound;
${quiet}
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float speck = 1.0 - smoothstep(0.2, 1.0, r);
  float bubble = smoothstep(0.55, 0.9, r) * (1.0 - smoothstep(0.9, 1.0, r)) + (1.0 - smoothstep(0.0, 0.22, length(gl_PointCoord - vec2(0.36, 0.34)))) * 0.8;
  float show = vShow * 0.55;
  #ifdef HUSHED
    show *= 1.0 - 0.9 * hushed();
  #endif
  gl_FragColor = vec4(uLightColor, mix(speck, bubble, step(0.72, vRound)) * show);
  #include <colorspace_fragment>
}`;

/** A screenshot printed on pleated paper. */
export const sheetVertex = /* glsl */ `
uniform vec2 uCreases[${PLEATS + 1}];
uniform float uTime;
uniform float uAspect;
uniform float uSlack;
varying vec2 vUv;
varying vec3 vNormalView;
varying float vAway;
void main() {
  vUv = uv;
  float along = min(uv.x * ${PLEATS}.0, ${PLEATS}.0 - 0.0001);
  int i = int(floor(along));
  vec2 a = uCreases[i];
  vec2 b = uCreases[i + 1];
  vec2 at = mix(a, b, along - float(i));
  float sway = uv.x * 5.0 + uv.y * 2.2 - uTime * 1.1;
  vec3 p = vec3(at.x, position.y / uAspect, at.y + sin(sway) * uSlack);
  vec2 crease = normalize(b - a);
  vNormalView = normalize(normalMatrix * vec3(-crease.y - cos(sway) * 5.0 * uSlack, -cos(sway) * 2.2 * uSlack, crease.x));
  vec4 view = modelViewMatrix * vec4(p, 1.0);
  vAway = -view.z;
  gl_Position = projectionMatrix * view;
}`;

export const sheetFragment = /* glsl */ `
uniform sampler2D uPrint;
uniform float uPrinted;
uniform sampler2D uNext; // a picture soaking in over the last one
uniform float uSoak;
uniform float uAspect;
uniform float uCorner;
uniform float uNear;
${noise}
${water}
${plan}
varying vec2 vUv;
varying vec3 vNormalView;
varying float vAway;
void main() {
  // One corner is turned down.
  vec2 fromCorner = vec2(1.0 - vUv.x, (1.0 - vUv.y) / uAspect);
  float cut = fromCorner.x + fromCorner.y - uCorner;
  if (cut < 0.0) discard;
  vec3 n = normalize(vNormalView);
  if (!gl_FrontFacing) n = -n;
  float lit = 0.38 + 0.62 * clamp(dot(n, normalize(vec3(-0.25, 0.3, 0.92))) / 0.92, 0.0, 1.0);
  vec3 c = vec3(0.93, 0.96, 1.0);
  if (gl_FrontFacing) {
    vec3 print = texture2D(uPrint, vUv).rgb;
    if (uSoak > 0.0) {
      vec2 from = (vUv - vec2(0.0, 0.35)) * vec2(1.0, 1.0 / uAspect);
      float wet = uSoak * 1.5 - length(from) - 0.16 * noise(vUv * 9.0) - 0.05 * noise(vUv * 40.0);
      print = mix(print, texture2D(uNext, vUv).rgb, smoothstep(0.0, 0.03, wet));
      print += vec3(0.25, 0.5, 0.9) * exp(-abs(wet) * 45.0) * (1.0 - uSoak);
    }
    c = mix(c, print, uPrinted);
  }
  if (max(fromCorner.x, fromCorner.y) < uCorner) c = vec3(0.4, 0.61, 1.0) * (0.8 + 0.2 * smoothstep(0.0, uCorner, cut));
  c *= lit;
  c = mix(uWaterMid, c, exp(-max(0.0, vAway - uNear) * 0.13));
  if (uPlan > 0.0) {
    // Its creases and its outline, with the picture traced faintly.
    vec2 rim = min(vUv, 1.0 - vUv) / fwidth(vUv);
    float line = max(ruled(vUv.x, 1.0 / ${PLEATS}.0), 1.0 - smoothstep(1.0, 2.2, min(rim.x, rim.y)));
    c = planned(c, max(line, dot(c, vec3(0.3, 0.5, 0.2)) * 0.62), max(vAway - 4.0, 0.0));
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

/** Pages, envelopes, bells and speech bubbles, going round behind the sheet they came out of. They stay behind it, so none cuts through it or covers the picture. */
export const tokenVertex = /* glsl */ `
attribute vec3 bary;
attribute vec4 seed;
attribute vec3 tint;
uniform float uTime;
uniform vec3 uAt; // middle of the sheet, seen from the camera
uniform vec4 uTurn; // and how it's turned
uniform vec2 uReach; // half its width and height
uniform float uLift; // how far its creases stand out
uniform float uText; // which side the words are on: -1 left, 1 right, 0 underneath
uniform float uOut; // 0 still inside, 1 circling
uniform float uSize;
uniform vec4 uBoat; // the submarine seen from the camera, and how much room it needs
varying vec3 vView;
varying vec3 vBary;
varying vec3 vTint;
${spin}
/** A place on the edge of a box, going round it at an even pace. */
vec2 edge(float k, vec2 h) {
  float s = fract(k) * 4.0 * (h.x + h.y);
  if (s < 2.0 * h.x) return vec2(s - h.x, h.y);
  s -= 2.0 * h.x;
  if (s < 2.0 * h.y) return vec2(h.x, h.y - s);
  s -= 2.0 * h.y;
  if (s < 2.0 * h.x) return vec2(h.x - s, -h.y);
  return vec2(-h.x, s - 2.0 * h.x - h.y);
}
void main() {
  float mine = clamp(uOut * 1.9 - abs(seed.w) * 0.9, 0.0, 1.0);
  mine = mine * mine * (3.0 - 2.0 * mine);
  // They keep to the edges, so the picture stays readable. Averaging a few steps rounds the corners.
  float at = seed.x + uTime * 0.022 - (1.0 - mine) * 0.4;
  vec2 ring = vec2(0.0);
  for (int i = -2; i <= 2; i++) ring += edge(at + float(i) * 0.022, uReach + vec2(0.3)) * 0.2;
  // Give the words room.
  if (ring.x * uText > 0.0) ring.x *= 0.86;
  if (uText == 0.0 && ring.y < 0.0) ring.y *= 0.8;
  float lift = uLift + uSize * 1.45 + sin(uTime * 0.8 + seed.x * 40.0) * 0.05;
  vec3 place = vec3(ring * mine, -lift * smoothstep(0.0, 0.25, mine));
  place += 2.0 * cross(uTurn.xyz, cross(uTurn.xyz, place) + uTurn.w * place);
  vec3 p = spin(position, normalize(vec3(seed.z, 1.0, seed.y * 0.6)), sin(uTime * 0.7 + seed.x * 30.0) * 0.75 + (1.0 - mine) * 9.0);
  p = spin(p, vec3(0.0, 0.0, 1.0), seed.z * 0.5 + sin(uTime * 0.9 + seed.y * 20.0) * 0.16);
  // Flow round the submarine, never through it.
  vec3 middle = uAt + place;
  vec3 off = middle - uBoat.xyz;
  float gap = max(length(off), 0.001);
  middle += off / gap * (pow(gap * gap * gap + uBoat.w * uBoat.w * uBoat.w, 1.0 / 3.0) - gap) * mine;
  vec3 view = middle + p * uSize * (0.75 + 0.5 * abs(seed.w)) * smoothstep(0.12, 0.6, mine);
  vView = view;
  vBary = bary;
  vTint = tint;
  gl_Position = projectionMatrix * vec4(view, 1.0);
}`;

export const tokenFragment = /* glsl */ `
varying vec3 vView;
varying vec3 vBary;
varying vec3 vTint;
${water}
${quiet}
${plan}
void main() {
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  if (dot(n, vView) > 0.0) n = -n;
  float lit = 0.45 + 0.6 * clamp(dot(n, normalize(vec3(-0.35, 0.6, 0.72))), 0.0, 1.0);
  vec3 e = smoothstep(vec3(0.0), fwidth(vBary) * 1.4, vBary);
  vec3 c = vTint * mix(vec3(0.62, 0.76, 1.0), vec3(1.0), lit) * lit;
  c = mix(c, vTint, (1.0 - min(min(e.x, e.y), e.z)) * 0.3);
  c = mix(uWaterMid, c, exp(-max(0.0, -vView.z - 5.4) * 0.22));
  #ifdef HUSHED
    c = mix(c, uWaterMid, 0.85 * hushed());
  #endif
  gl_FragColor = vec4(planned(c, edges(vBary), -vView.z), 1.0);
  #include <colorspace_fragment>
}`;

/** A handful of bubbles let go at one point. */
export const puffVertex = /* glsl */ `
attribute float size;
uniform vec4 uPuff; // where, and how long ago
uniform float uPixels;
varying float vShow;
varying float vRound;
void main() {
  float t = uPuff.w;
  vec3 dir = position * 2.0 - 1.0;
  vec3 world = uPuff.xyz + dir * (1.0 - exp(-t * 3.0)) * 0.6 + vec3(sin(t * 5.0 + position.x * 20.0) * 0.08, t * (0.45 + size * 0.9), 0.0);
  vec4 view = viewMatrix * vec4(world, 1.0);
  vShow = (1.0 - smoothstep(1.2, 2.6, t)) * 1.7;
  vRound = 1.0;
  gl_Position = projectionMatrix * view;
  gl_PointSize = uPixels * (0.05 + size * 0.13) / max(-view.z, 0.4);
}`;
