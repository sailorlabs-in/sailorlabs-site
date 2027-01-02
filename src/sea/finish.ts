import {
  BufferAttribute,
  BufferGeometry,
  Camera,
  DepthTexture,
  FloatType,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NearestFilter,
  NoBlending,
  type PerspectiveCamera,
  RedFormat,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  type Texture,
  UnsignedIntType,
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { LIGHT } from './kit';
import type { Shared } from './moment';

/** What the pass can do without, from nothing but the plain picture to all of it. */
export type Level = 0 | 1 | 2 | 3;
/** How much of each part there is at each level, and how many steps the two dearest loops take. */
export const LEVELS_OF_FINISH = [
  { shade: 0, light: 0, glow: 0, paint: 0, taps: 8, steps: 10 },
  { shade: 0, light: 1, glow: 0, paint: 1, taps: 8, steps: 10 },
  { shade: 1, light: 1, glow: 0, paint: 1, taps: 8, steps: 10 },
  { shade: 1, light: 1, glow: 1, paint: 1, taps: 18, steps: 22 },
] as const;
const PARTS = ['shade', 'light', 'glow', 'paint'] as const;
/** Seconds that a part takes to come or go. */
const EASE = 0.7;

/** Moves each part towards what its level asks for, slowly enough that nobody sees it happen. */
export function easeParts(now: Record<(typeof PARTS)[number], number>, level: Level, seconds: number) {
  for (const part of PARTS) {
    const most = seconds / EASE;
    now[part] += Math.min(most, Math.max(-most, LEVELS_OF_FINISH[level][part] - now[part]));
  }
  return now;
}
/** Metres straight ahead, from a number in the depth picture. The shader does the same. */
export const metresOf = (depth: number, near: number, far: number) => (near * far) / (far - depth * (far - near));

const VERTEX = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

/** Every lookup here names its own level of detail, so it may stand inside a loop or a branch. */
const SEE = /* glsl */ `
uniform sampler2D uNear;
uniform vec2 uHalf, uZoom, uShift; // the camera's lens, which may look past the middle of the picture
uniform mat4 uFrame;
varying vec2 vAt;
/** From the eye, in its own directions, to what's z metres straight ahead at this place on the screen. */
vec3 viewAt(vec2 at, float z) { return vec3((at * 2.0 - 1.0 + uShift) / uZoom, -1.0) * z; }
/** Sixteen numbers in a square of four by four, each of them once. The blur afterwards is as wide as the square, so nothing of the pattern is left. */
float pair(vec2 p) { return fract(p.x * 0.5 + p.y * p.y * 0.75); }
float pattern(vec2 p) { return pair(floor(p * 0.5)) * 0.25 + pair(floor(p)) + 0.03125; }`;

/** How many metres off everything is, at half the size. At an edge it keeps the nearest and the farthest of four pixels in turn, so that both sides of it are there. */
const NEAR = /* glsl */ `
precision highp float;
uniform highp sampler2D uDepth;
uniform vec2 uReach;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) * 2, last = textureSize(uDepth, 0) - 1;
  float a = texelFetch(uDepth, min(p, last), 0).r, b = texelFetch(uDepth, min(p + ivec2(1, 0), last), 0).r;
  float c = texelFetch(uDepth, min(p + ivec2(0, 1), last), 0).r, d = texelFetch(uDepth, min(p + 1, last), 0).r;
  float turn = mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0);
  vec4 all = uReach.x * uReach.y / (uReach.y - vec4(a, b, c, d) * (uReach.y - uReach.x));
  float least = min(min(all.x, all.y), min(all.z, all.w)), most = max(max(all.x, all.y), max(all.z, all.w));
  gl_FragColor = vec4(most - least > least * 0.06 ? (turn < 0.5 ? least : most) : all.x, 0.0, 0.0, 1.0);
}`;

/** The shade that things stand in because of their neighbours, and the short shadow on the side away from the light. */
const SHADE = /* glsl */ `${LIGHT}${SEE}
uniform int uTaps;
uniform vec3 uSunV;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(uNear, 0) - 1;
  float z = texelFetch(uNear, p, 0).r;
  gl_FragColor = vec4(1.0, 0.0, z, 0.0);
  if (z > 70.0) return;
  vec2 at = gl_FragCoord.xy * uHalf;
  vec3 v = viewAt(at, z);
  // Which way it faces, from whichever neighbour is on the same thing.
  float l = texelFetch(uNear, max(p - ivec2(1, 0), ivec2(0)), 0).r, r = texelFetch(uNear, min(p + ivec2(1, 0), last), 0).r;
  float d = texelFetch(uNear, max(p - ivec2(0, 1), ivec2(0)), 0).r, u = texelFetch(uNear, min(p + ivec2(0, 1), last), 0).r;
  vec2 x = vec2(uHalf.x, 0.0), y = vec2(0.0, uHalf.y);
  vec3 across = abs(r - z) < abs(z - l) ? viewAt(at + x, r) - v : v - viewAt(at - x, l);
  vec3 upwards = abs(u - z) < abs(z - d) ? viewAt(at + y, u) - v : v - viewAt(at - y, d);
  vec3 n = normalize(cross(across, upwards));

  float clear = submerged(normalize(mat3(uFrame) * v)) ? exp(-z * uMurk) : exp(-z * 0.014);
  float start = pattern(gl_FragCoord.xy);
  // A hand's breadth close by, and as wide as a whole coral far off.
  float reach = mix(0.28, 2.6, smoothstep(1.0, 30.0, z));
  float pixels = clamp(reach / z * uZoom.y * 0.5 / uHalf.y, 2.0, 70.0);
  reach = pixels * z / uZoom.y * 2.0 * uHalf.y;
  float hidden = 0.0;
  for (int i = 0; i < uTaps; i++) {
    float k = (float(i) + start) / float(uTaps);
    float turn = float(i) * 2.39996 + start * 6.28318;
    vec2 to = gl_FragCoord.xy + vec2(cos(turn), sin(turn)) * (1.0 + pixels * k);
    vec3 other = viewAt(to * uHalf, texelFetch(uNear, clamp(ivec2(to), ivec2(0), last), 0).r) - v;
    float far = length(other);
    hidden += max(0.0, dot(other, n) / max(far, 1e-4) - 0.14) * max(0.0, 1.0 - far / reach);
  }
  hidden = clamp(hidden / float(uTaps) * 7.5, 0.0, 1.0);

  // A short look towards the light: whatever stands close by in that direction throws its shade here.
  float sun = 0.0;
  float facing = dot(n, uSunV);
  if (facing > 0.02) {
    float way = reach * 1.6;
    for (int i = 0; i < 7; i++) {
      float k = (float(i) + 0.25 + start * 0.75) / 7.0;
      vec3 q = v + n * 0.006 * z + uSunV * way * k;
      vec2 to = ((q.xy / -q.z * uZoom - uShift) * 0.5 + 0.5) / uHalf;
      float behind = -q.z - texelFetch(uNear, clamp(ivec2(to), ivec2(0), last), 0).r;
      if (behind > 0.006 * z && behind < way * 0.5) sun = max(sun, 1.0 - k * k);
    }
    sun *= smoothstep(0.02, 0.3, facing);
  }
  gl_FragColor = vec4(1.0 - hidden * clear, sun * clear, z, 0.0);
}`;

/** Light standing in the water: shafts from above, and the submarine's beam. Both stop at whatever is in the way. */
const WATER = /* glsl */ `${LIGHT}${SEE}
uniform int uSteps;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(uNear, 0) - 1;
  float z = texelFetch(uNear, p, 0).r;
  vec2 at = gl_FragCoord.xy * uHalf;
  vec3 ahead = mat3(uFrame) * viewAt(at, 1.0);
  float stretch = length(ahead);
  vec3 dir = ahead / stretch;
  gl_FragColor = vec4(0.0);
  if (!submerged(dir)) return;
  float end = min(z * stretch, 34.0);
  float start = pattern(gl_FragCoord.xy);
  vec3 sum = vec3(0.0);
  float from = 0.0;
  for (int i = 0; i < uSteps; i++) {
    float to = end * (float(i) + 1.0) / float(uSteps);
    float t = mix(from, to, start), thick = to - from;
    from = to;
    vec3 q = uEye + dir * t;
    if (q.y > 0.0) break;
    // Every shaft leans the way the light does, and is cut into strands by the small waves above it.
    vec2 top = q.xz - q.y * SUNK.xz / SUNK.y;
    float strand = noise(top * vec2(0.34, 0.2) + uTime * vec2(0.05, 0.02) + 20.0) * (0.35 + 0.65 * noise(top * vec2(1.5, 0.7) - uTime * 0.07 + 70.0));
    float shaft = smoothstep(0.24, 0.56, strand) * exp(q.y * 0.052) * uRays;
    sum += mix(uWaterTop, vec3(0.75, 1.0, 1.0), 0.35) * shaft * thick * exp(-t * uMurk * 1.5) * 0.085;
    vec3 off = q - uLamp.xyz;
    float far = length(off);
    float ahead_ = dot(off / max(far, 0.05), uLampWay);
    // The light drifts through motes and murk, so the beam isn't smooth.
    float cone = smoothstep(0.93, 0.985, ahead_) * (0.55 + 0.9 * noise3(q * 1.7 + vec3(0.0, -uTime * 0.1, 0.0)));
    sum += vec3(1.0, 0.86, 0.6) * exp(-far * vec3(0.24, 0.09, 0.06)) * cone * uLamp.w * thick * 0.085 / (0.35 + far * 0.34) * exp(-t * uMurk);
  }
  gl_FragColor = vec4(sum * (1.0 - 0.9 * calmOn(at * vec2(textureSize(uNear, 0)) * 2.0)), 1.0);
}`;

/** Takes the pattern out again, without crossing an edge. */
const BLUR = /* glsl */ `
precision highp float;
uniform sampler2D uNear, uFrom;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(uNear, 0) - 1;
  float z = texelFetch(uNear, p, 0).r;
  vec4 all = vec4(0.0);
  float sum = 0.0;
  for (int y = -2; y < 2; y++)
    for (int x = -2; x < 2; x++) {
      ivec2 q = clamp(p + ivec2(x, y), ivec2(0), last);
      float w = exp(-abs(texelFetch(uNear, q, 0).r - z) / z * 26.0) + 1e-4;
      all += texelFetch(uFrom, q, 0) * w;
      sum += w;
    }
  gl_FragColor = all / sum;
}`;

/** Only what's brighter than paper can be: the sun, the lamps and the city's neon. An ordinary bright edge never glows, and neither does a screenshot. */
const BRIGHT = /* glsl */ `
precision highp float;
uniform sampler2D uFrom;
uniform float uOver;
varying vec2 vAt;
void main() {
  vec2 texel = 1.0 / vec2(textureSize(uFrom, 0));
  vec3 all = vec3(0.0);
  for (float y = -1.0; y < 1.5; y += 2.0)
    for (float x = -1.0; x < 1.5; x += 2.0) {
      vec4 c = textureLod(uFrom, vAt + vec2(x, y) * texel, 0.0);
      all += min(max(c.rgb - uOver, 0.0), 4.0) * clamp(c.a, 0.0, 1.0);
    }
  gl_FragColor = vec4(all * 0.25, 1.0);
}`;

/** Lays everything over the picture. */
const LAY = /* glsl */ `${LIGHT}${SEE}
uniform sampler2D uPicture, uShadeMap, uLightMap, uGlow0, uGlow1, uGlow2;
uniform highp sampler2D uDepth;
uniform vec2 uReach;
/** How much there is of the shade, the light, the glow and the paint. */
uniform vec4 uParts;
float metres(ivec2 p) { return uReach.x * uReach.y / (uReach.y - texelFetch(uDepth, p, 0).r * (uReach.y - uReach.x)); }
vec3 shown(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(0.41666)) - 0.055, step(0.0031308, c)); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(uPicture, 0) - 1;
  vec4 picture = texelFetch(uPicture, p, 0);
  // One bad pixel would spread into its neighbours as white.
  vec3 c = dot(picture.rgb, vec3(1.0)) >= 0.0 ? min(picture.rgb, 1.0) : vec3(0.0);
  // A screenshot stays exactly as it is.
  float k = clamp(picture.a, 0.0, 1.0);
  if (k > 0.002) {
    float z = metres(p);
    float unit = uTall / 900.0;
    // Far off, water and air soften things a little. Only other far things are mixed in, so nothing near gets a fringe.
    bool under = uEye.y < 0.0;
    float soft = (under ? smoothstep(13.0, 30.0, z) : smoothstep(60.0, 150.0, z)) * uParts.w;
    if (soft > 0.01) {
      vec3 all = c;
      float sum = 1.0;
      for (int i = 0; i < 6; i++) {
        float turn = float(i) * 1.0472 + 0.4;
        ivec2 q = clamp(p + ivec2(round(vec2(cos(turn), sin(turn)) * 1.5 * unit)), ivec2(0), last);
        float w = smoothstep(z * 0.72, z * 0.9, metres(q)) * 0.6;
        all += min(texelFetch(uPicture, q, 0).rgb, 1.0) * w;
        sum += w;
      }
      c = mix(c, all / sum, soft * k);
    }
    // Right in front of the eye things lose their edge.
    float close_ = smoothstep(1.7, 0.6, z) * uParts.w;
    if (close_ > 0.01) {
      vec3 all = c;
      for (int i = 1; i < 13; i++) {
        float turn = float(i) * 2.39996;
        vec2 to = vec2(cos(turn), sin(turn)) * sqrt(float(i) / 12.0) * 8.0 * close_ * unit;
        all += min(texelFetch(uPicture, clamp(p + ivec2(to), ivec2(0), last), 0).rgb, 1.0);
      }
      c = mix(c, all / 13.0, k);
    }

    // The two half-size pictures, from the four nearest places that belong to the same thing.
    vec2 half_ = gl_FragCoord.xy * 0.5 - 0.5, part = fract(half_);
    ivec2 corner = ivec2(floor(half_)), most = textureSize(uNear, 0) - 1;
    vec4 shade = vec4(0.0), light = vec4(0.0);
    float sum = 0.0;
    for (int y = 0; y < 2; y++)
      for (int x = 0; x < 2; x++) {
        ivec2 q = clamp(corner + ivec2(x, y), ivec2(0), most);
        float w = (x == 0 ? 1.0 - part.x : part.x) * (y == 0 ? 1.0 - part.y : part.y) + 0.02;
        w *= 1.0 / (0.004 + abs(texelFetch(uNear, q, 0).r - z) / z);
        shade += texelFetch(uShadeMap, q, 0) * w;
        light += texelFetch(uLightMap, q, 0) * w;
        sum += w;
      }
    shade /= sum;
    light /= sum;

    // Shade goes on in two washes, cool ones, so that it never goes grey.
    float dark = (1.0 - shade.r) * uParts.x;
    dark = dark * 0.72 + smoothstep(0.2, 0.5, dark) * 0.22;
    c *= mix(vec3(1.0), under ? vec3(0.24, 0.34, 0.46) : vec3(0.34, 0.4, 0.52), dark * k);
    c *= 1.0 - vec3(0.34, 0.27, 0.18) * shade.g * uParts.x * k * (1.0 - 0.5 * uNight);
    c += light.rgb * uParts.y * k * (1.0 - 0.45 * min(c, 1.0));

    vec3 glow = textureLod(uGlow0, vAt, 0.0).rgb * 0.45 + textureLod(uGlow1, vAt, 0.0).rgb * 0.5 + textureLod(uGlow2, vAt, 0.0).rgb * 0.5;
    c += glow * uParts.z * k * (1.0 - min(c, 1.0) * 0.6) * (1.0 - 0.9 * calmHere());

    // Pigment settles in the hollows of the paper, and more of it where the wash is dark. The paper lies still.
    vec2 sheet = gl_FragCoord.xy / unit;
    float tooth = noise(sheet * 0.55) * 0.6 + noise(sheet * 1.15 + 40.0) * 0.4 - 0.5;
    // Long soft marks of a wide brush, all laid in nearly the same direction.
    vec2 lay = vec2(sheet.x * 0.97 + sheet.y * 0.24, sheet.y * 0.97 - sheet.x * 0.24);
    lay.y += 9.0 * noise(sheet * 0.008 + 3.0);
    float stroke = noise(lay * vec2(0.006, 0.11)) * 0.6 + noise(lay * vec2(0.014, 0.33) + 60.0) * 0.4 - 0.5;
    float pool = noise(sheet * 0.016 + 7.0) * 0.65 + noise(sheet * 0.05) * 0.35 - 0.5;
    c = shown(min(c, 1.0));
    float tone = dot(c, vec3(0.3, 0.59, 0.11));
    c *= 1.0 + (tooth * (0.012 + 0.1 * (1.0 - tone) * (1.0 - tone)) + stroke * (0.035 + 0.05 * (1.0 - tone)) * smoothstep(8.0, 30.0, z) + vec3(0.03, 0.0, -0.035) * pool) * uParts.w * k;
  } else c = shown(c);
  // Less than one step of the screen's colours either way, so wide washes don't show bands.
  vec2 two = texelFetch(uGrain, ivec2(gl_FragCoord.xy) & 255, 0).xy;
  gl_FragColor = vec4(c + (two.x - two.y) / 255.0, 1.0);
}`;

/**
 * The last pass over the picture, for a graphics card of its own. The sea is painted on a sheet of its own first, which also remembers how
 * far off everything is. Then come the shade between things, the light standing in the water, a little glow and the paper.
 *
 * `draw` takes the place of `renderer.render`. Level 0 is the plain picture again, drawn straight to the screen. Every change fades.
 */
export function createFinish(shared: Shared, renderer: WebGLRenderer) {
  const [size, drawn] = [new Vector2(), new Vector2()];
  const depth = new DepthTexture(4, 4, UnsignedIntType);
  const picture = new WebGLRenderTarget(4, 4, { samples: 4, type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthTexture: depth });
  const sheet = (type: typeof HalfFloatType | typeof FloatType = HalfFloatType, format: typeof RGBAFormat | typeof RedFormat = RGBAFormat, filter: typeof LinearFilter | typeof NearestFilter = NearestFilter) =>
    new WebGLRenderTarget(4, 4, { type, format, minFilter: filter, magFilter: filter, depthBuffer: false });
  const near = sheet(FloatType, RedFormat);
  const [shadeRough, shade, lightRough, light] = [sheet(), sheet(), sheet(), sheet()];
  const glows = [0, 1, 2].map(() => sheet(HalfFloatType, RGBAFormat, LinearFilter));
  const halves = [near, shadeRough, shade, lightRough, light];

  const parts = { shade: 1, light: 1, glow: 1, paint: 1 };
  const own = {
    uNear: { value: near.texture },
    uHalf: { value: new Vector2() },
    uZoom: { value: new Vector2(1, 1) },
    uShift: { value: new Vector2() },
    uDepth: { value: depth },
    uReach: { value: new Vector2() },
    uSunV: { value: new Vector3() },
    uTaps: { value: 14 },
    uSteps: { value: 14 },
    uPicture: { value: picture.texture },
    uShadeMap: { value: shade.texture },
    uLightMap: { value: light.texture },
    uGlow0: { value: glows[0].texture },
    uGlow1: { value: glows[1].texture },
    uGlow2: { value: glows[2].texture },
    uParts: { value: new Vector4(1, 1, 1, 1) },
  };
  const step = (fragmentShader: string, extra: Record<string, { value: unknown }> = {}) =>
    new ShaderMaterial({ uniforms: { ...shared, ...own, ...extra }, vertexShader: VERTEX, fragmentShader, depthTest: false, depthWrite: false, blending: NoBlending });
  const from = (texture: Texture) => ({ uFrom: { value: texture } });
  const steps = {
    near: step(NEAR),
    shade: step(SHADE),
    water: step(WATER),
    blurShade: step(BLUR, from(shadeRough.texture)),
    blurLight: step(BLUR, from(lightRough.texture)),
    glow0: step(BRIGHT, { ...from(picture.texture), uOver: { value: 1 } }),
    glow1: step(BRIGHT, { ...from(glows[0].texture), uOver: { value: 0 } }),
    glow2: step(BRIGHT, { ...from(glows[1].texture), uOver: { value: 0 } }),
    lay: step(LAY),
  };
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const page = new Mesh(geometry, steps.lay);
  page.frustumCulled = false;
  const table = new Scene();
  table.add(page);
  const flat = new Camera();
  let goal: Level = 3;

  function fit() {
    renderer.getDrawingBufferSize(size);
    if (size.equals(drawn)) return;
    drawn.copy(size);
    picture.setSize(size.x, size.y);
    const [w, h] = [Math.ceil(size.x / 2), Math.ceil(size.y / 2)];
    for (const half of halves) half.setSize(w, h);
    own.uHalf.value.set(1 / w, 1 / h);
    glows.forEach((glow, i) => glow.setSize(Math.max(1, Math.ceil(size.x / (4 << i))), Math.max(1, Math.ceil(size.y / (4 << i)))));
  }
  function pass(material: ShaderMaterial, to: WebGLRenderTarget | null) {
    page.material = material;
    renderer.setRenderTarget(to);
    renderer.render(table, flat);
  }

  return {
    /** How much of it there is: 3 is all, 2 takes fewer steps and leaves out the glow, 1 is only the light and the paper, 0 is off. */
    level(next: number) {
      goal = Math.min(3, Math.max(0, Math.round(next))) as Level;
    },
    get at(): Level {
      return goal;
    },
    /** Every step as something to compile before it's needed. */
    meshes: () => Object.values(steps).map((material) => new Mesh(geometry, material)),
    /** Where the sea is painted first. Its programs differ from those that paint straight to the screen. */
    picture,
    /** `drawn` is how much of the blueprint is out: lines need no paint. */
    draw(scene: Scene, camera: PerspectiveCamera, seconds: number, lines: number) {
      easeParts(parts, goal, seconds);
      const on = goal > 0 || parts.shade + parts.light + parts.glow + parts.paint > 0;
      shared.uBare.value = on ? 0 : 1;
      shared.uStanding.value = on ? parts.light : 0;
      if (!on) return renderer.render(scene, camera);
      fit();
      renderer.setRenderTarget(picture);
      renderer.render(scene, camera);

      // Only the sea itself counts as what was drawn.
      const e = camera.projectionMatrix.elements;
      own.uZoom.value.set(e[0], e[5]);
      own.uShift.value.set(e[8], e[9]);
      own.uReach.value.set(camera.near, camera.far);
      own.uTaps.value = LEVELS_OF_FINISH[goal].taps;
      own.uSteps.value = LEVELS_OF_FINISH[goal].steps;
      if (camera.position.y > 0) own.uSunV.value.copy(shared.uLightDir.value);
      else own.uSunV.value.set(0.235, 0.88, -0.41).normalize();
      own.uSunV.value.transformDirection(camera.matrixWorldInverse);
      const k = 1 - lines;
      own.uParts.value.set(parts.shade * k, parts.light * k, parts.glow * k, parts.paint * k);

      pass(steps.near, near);
      if (parts.shade > 0) {
        pass(steps.shade, shadeRough);
        pass(steps.blurShade, shade);
      }
      if (parts.light > 0) {
        pass(steps.water, lightRough);
        pass(steps.blurLight, light);
      }
      if (parts.glow > 0) {
        pass(steps.glow0, glows[0]);
        pass(steps.glow1, glows[1]);
        pass(steps.glow2, glows[2]);
      }
      pass(steps.lay, null);
    },
    dispose() {
      for (const target of [picture, ...halves, ...glows]) target.dispose();
      depth.dispose();
      geometry.dispose();
      for (const material of Object.values(steps)) material.dispose();
    },
  };
}
export type Finish = ReturnType<typeof createFinish>;
