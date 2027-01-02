import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  BackSide,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  FramebufferTexture,
  FrontSide,
  Group,
  type IUniform,
  LatheGeometry,
  Matrix4,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
} from 'three';
import { barycentric } from './bary';
import { PAPER, paperPlaces, rollAt, storyAt } from './scroll';
import { LIGHT } from './kit';
import { paper as paperGLSL } from './shaders';

const { sin, cos, PI, exp } = Math;

/** Round, with a short neck, like the flask in the logo. */
const BELLY = 1.12;
const NECK = 0.36;
const LIP = 1.62;
/** How much room the whole thing takes, for the animals to keep out of. */
export const FLASK_ROOM = 3.1;
/** Four glass floats, one for each person in the conversation. The last one is away. */
const FLOATS: [number, number, number][] = [[-2.05, 1.05, -0.2], [2.0, 1.25, 0], [-2.0, -1.45, 0.2], [2.15, -1.5, -0.25]];
/** How much further off that one is, in the flask's own measure. The message's light has to cross all of it. */
const AWAY = 8;
const FLOAT_TINTS = ['#7dffe6', '#ffd23f', '#ff9ad0', '#8fc7ff'];

const viewVertex = /* glsl */ `
attribute vec3 bary;
varying vec3 vView;
varying vec3 vBary;
varying vec3 vNormal;
varying vec3 vAt;
varying vec3 vWorld;
varying vec3 vOut;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  vOut = mat3(modelMatrix) * normal;
  vView = view.xyz;
  vBary = bary;
  vAt = position;
  vNormal = normalMatrix * normal;
  gl_Position = projectionMatrix * view;
}`;

const paperVertex = /* glsl */ `
attribute vec3 bary;
attribute vec2 sheet;
uniform float uTime;
uniform float uFlat; // 1 while it's open, and the water has hold of it
varying vec3 vView;
varying vec3 vBary;
varying vec2 vSheet;
varying vec3 vWorld;
void main() {
  vec3 p = position;
  // A sheet in water is never flat. It bends along its length, and one corner has curled.
  float corner = max(0.0, sheet.x * 0.8 - sheet.y * 0.62 - 1.02);
  p.z += uFlat * (0.10 * sheet.x * sheet.x - 0.05 + 0.035 * sin(sheet.y * 2.1 + sheet.x * 1.3 + uTime * 0.8) + 0.62 * corner * corner + 0.16 * corner);
  p.xy -= uFlat * vec2(0.8, -0.62) * corner * corner * 0.5;
  vec4 view = modelViewMatrix * vec4(p, 1.0);
  vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
  vView = view.xyz;
  vBary = bary;
  vSheet = sheet;
  gl_Position = projectionMatrix * view;
}`;

const paperFragment = /* glsl */ `
uniform float uWritten;
uniform float uGlow;
uniform float uFlat;
varying vec3 vView;
varying vec3 vBary;
varying vec2 vSheet;
varying vec3 vWorld;
${LIGHT}
${paperGLSL}
float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
/** Lines of writing, a word at a time, down as far as it has got. */
float writing(vec2 p) {
  float line = (1.12 - p.y) / 0.19;
  float row = floor(line);
  if (row < 0.0 || row > 11.0 || row == 1.0) return 0.0;
  float left = p.x + 0.78;
  float ends = row == 0.0 ? 0.55 : row == 11.0 ? 0.7 : 1.3 + 0.24 * dice(vec2(row, 3.0));
  float word = floor(left / 0.21);
  float gap = 0.55 + 0.33 * dice(vec2(word, row));
  float on = step(0.0, left) * step(left, ends) * step(fract(left / 0.21), gap);
  // Loops of a pen that leans a little. Some letters reach up, and a few hang below.
  float run = (left + (fract(line) - 0.5) * 0.05) * 74.0 + row * 7.0;
  float tall = dice(vec2(floor(run / 6.2832), row + 5.0));
  float wobble = sin(run) * (0.10 + 0.13 * step(0.72, tall)) + 0.09 * (step(0.72, tall) - step(tall, 0.12));
  float width = max(fwidth(line), 0.02);
  float stroke = 1.0 - smoothstep(0.045, 0.045 + width * 1.6, abs(fract(line) - 0.5 + wobble));
  return on * stroke * step(row + left / 1.6, uWritten * 13.0);
}
void main() {
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(n, uEye - vWorld) < 0.0) n = -n;
  float ink = writing(vSheet);
  // Torn along a ruler, not cut: the edge is soft, and never quite straight.
  float edge = min(1.0 - abs(vSheet.x), ${(PAPER.high / PAPER.wide).toFixed(2)} - abs(vSheet.y));
  float torn = noise(vSheet * 19.0) * 0.5 + noise(vSheet * 71.0) * 0.5;
  if (edge < torn * 0.016) discard;
  vec3 sheet = fibres(gl_FrontFacing ? vec3(1.0, 0.92, 0.77) : vec3(1.0, 0.82, 0.5), vSheet);
  sheet *= 0.90 + 0.10 * smoothstep(0.0, 0.16, edge - torn * 0.06);
  if (gl_FrontFacing) sheet = mix(sheet, vec3(0.02, 0.1, 0.42), ink * 0.85);
  // A ribbon round the outside, so it reads as a letter once it's rolled.
  else sheet = mix(sheet, vec3(0.86, 0.2, 0.16), step(abs(vSheet.y), 0.1));
  vec3 c = held(sheet, n, 1.0, 0.5, vWorld);
  c += sheet * vec3(1.0, 0.8, 0.42) * uGlow * 0.4;
  // Light from above comes through it.
  c += sheet * (uWaterTop * 0.35 + 0.05) * smoothstep(0.2, 1.3, vSheet.y) * uFlat;
  c = mix(waterAt(normalize(vWorld - uEye)), c, exp(-max(0.0, -vView.z - 7.0) * 0.16));
  gl_FragColor = vec4(planned(c, edges(vBary), -vView.z), 1.0);
  #include <colorspace_fragment>
}`;

/** A highlight laid on with one stroke of a dry brush, along the curve of something round. `at` is how squarely it faces you, `turn` where on the rim it is. */
const brushed = /* glsl */ `
float brushed(vec3 n, vec3 look, float at, float turn, float reach, float wide) {
  float facing = -dot(n, look);
  float a = atan(n.y, n.x) - turn;
  float taper = 1.0 - abs(atan(sin(a), cos(a))) / reach;
  float dry = noise(vec2(a * 7.0 + 40.0, facing * 46.0)) * 0.6 + noise(vec2(a * 2.0, facing * 90.0) + 9.0) * 0.4;
  float off = abs(facing - at) + (dry - 0.4) * wide * 0.7;
  return smoothstep(0.0, 0.3, taper) * (1.0 - smoothstep(0.55, 1.0, off / (wide * sqrt(max(taper, 0.001)))));
}`;

/**
 * Thin glass with air in it, under water: everything behind it looks smaller, more so towards the rim, and the rim itself is a mirror.
 * What's behind it is the picture as far as it has been painted, so it's really bent.
 */
const glassFragment = /* glsl */ `
uniform float uGlow;
uniform sampler2D uBehind;
uniform float uCoded; // 1 when that picture is ready for the screen, and not plain light
uniform float uBig; // pixels to one unit of the flask
varying vec3 vView;
varying vec3 vBary;
varying vec3 vNormal;
varying vec3 vAt;
varying vec3 vWorld;
varying vec3 vOut;
${LIGHT}
${brushed}
vec3 behind(vec2 at) {
  vec3 c = textureLod(uBehind, at / vec2(textureSize(uBehind, 0)), 0.0).rgb;
  return mix(c, pow(max(c, 0.0), vec3(2.2)), uCoded);
}
void main() {
  vec3 look = normalize(vView);
  vec3 n = normalize(vNormal);
  vec3 o = normalize(vOut);
  vec3 way = normalize(vWorld - uEye);
  if (dot(n, look) > 0.0) { n = -n; o = -o; }
  float side = 1.0 - clamp(-dot(n, look), 0.0, 1.0);
  vec3 mirror = waterAt(reflect(way, o)) * (0.9 + 0.9 * smoothstep(-0.2, 0.9, o.y));
  float rim = pow(side, 2.6);
  float line = edges(vBary);
  #ifdef FAR_SIDE
    float inked = step(0.001, uPlan) * smoothstep(0.0, 0.4, uPlan + vView.z);
    vec3 c = mix(mirror + vec3(0.25, 0.4, 0.46), vec3(1.0, 0.8, 0.42), uGlow * 0.5);
    float shine = brushed(n, look, 0.62, -0.75, 0.5, 0.05) * 0.5;
    gl_FragColor = vec4(mix(c + shine, vec3(0.42, 0.66, 1.0), inked), mix(clamp(rim * 0.34 + shine, 0.0, 1.0), line * 0.5, inked));
  #else
    float round_ = mix(${BELLY.toFixed(2)}, ${NECK.toFixed(2)}, smoothstep(0.95, 1.2, vAt.y)) * uBig;
    vec2 push = n.xy * round_ * (0.05 + 0.95 * side * side);
    vec3 c = behind(gl_FragCoord.xy + push);
    #ifndef PLAIN
      // Glass parts the colours a little.
      c.r = behind(gl_FragCoord.xy + push * 0.94).r;
      c.b = behind(gl_FragCoord.xy + push * 1.06).b;
    #endif
    c *= vec3(0.90, 0.97, 0.98);
    c = mix(c, mirror, 0.7 * smoothstep(0.5, 0.92, side));
    c += (mirror * 0.8 + vec3(0.10, 0.20, 0.24)) * pow(side, 7.0);
    // Light gathers in the foot of anything round.
    float foot = smoothstep(0.35, 0.95, -n.y) * smoothstep(0.95, 0.4, side);
    c += mirror * foot * 0.35;
    c += vec3(1.0, 0.56, 0.18) * uGlow * (0.03 + 0.34 * foot + 0.22 * rim);
    // The bright window of the surface, high up, lies in it as a stroke of white. A dim one answers from below.
    c += vec3(0.92, 0.98, 1.0) * (brushed(n, look, 0.56, 2.25, 0.62, 0.085) * 0.85 + brushed(n, look, 0.72, 1.62, 0.16, 0.05) * 0.5);
    c += (uWaterTop + 0.16) * brushed(n, look, 0.5, -0.72, 0.5, 0.045);
    gl_FragColor = vec4(planned(c, line * 0.6, -vView.z), 1.0);
  #endif
  #include <colorspace_fragment>
}`;

const solidFragment = /* glsl */ `
uniform vec3 uTint;
uniform float uLit; // 1 when it's lit from inside
uniform float uGlass; // 1 for a glass float, 0 for cork
varying vec3 vView;
varying vec3 vBary;
varying vec3 vNormal;
varying vec3 vAt;
varying vec3 vWorld;
varying vec3 vOut;
${LIGHT}
${brushed}
void main() {
  vec3 look = normalize(vView);
  vec3 n = normalize(vNormal);
  if (dot(n, look) > 0.0) n = -n;
  vec3 o = normalize(vOut);
  if (dot(o, vWorld - uEye) > 0.0) o = -o;
  float facing = abs(dot(n, look));
  vec3 cork = held(gouache(uTint, vAt, 6.0) * (0.8 + 0.35 * noise(vAt.xy * 22.0 + vAt.z * 17.0)), o, 1.0, 0.0, vWorld);
  // Unlit, a float is dark glass. Lit, it shines from the middle.
  vec3 glass = mix(uTint * 0.2 + uWaterMid * 0.55, uTint * (0.75 + 0.75 * facing * facing), uLit);
  glass += mix(0.5, 0.25, uLit) * pow(max(1.0 - facing, 0.0), 2.5);
  glass += brushed(n, look, 0.62, 2.2, 0.6, 0.1) * 0.8;
  // The net that sailors tie round them.
  vec3 d = normalize(vAt);
  float turn = atan(d.z, d.x) * 1.2732;
  float high = asin(clamp(d.y, -1.0, 1.0)) * 2.2;
  float cord = min(abs(fract(turn + high) - 0.5), abs(fract(turn - high) - 0.5));
  glass = mix(held(vec3(0.8, 0.68, 0.48), o, 1.0, 0.0, vWorld), glass, smoothstep(0.035, 0.06, cord));
  vec3 c = mix(cork, glass, uGlass);
  c = mix(waterAt(normalize(vWorld - uEye)), c, exp(-max(0.0, -vView.z - 7.0) * 0.06));
  gl_FragColor = vec4(planned(c, edges(vBary) * 0.7, -vView.z), 1.0);
  #include <colorspace_fragment>
}`;

const lightVertex = /* glsl */ `
varying vec2 vSpot;
void main() {
  vSpot = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/** Everything made of light, on one sheet behind the flask: its glow, the rings it sends, and the sparks that carry the message. */
const lightFragment = /* glsl */ `
#include <detail>
uniform float uTime;
uniform vec4 uFloats[4]; // where each float is, how big, and how bright
uniform vec3 uTints[4];
uniform vec2 uFlask;
uniform float uGlow;
uniform float uSeen;
uniform float uQueue;
uniform float uCarry;
uniform float uLanded;
uniform float uPlan;
varying vec2 vSpot;
float dotAt(vec2 at, float size) { float d = length(vSpot - at) / size; return exp(-d * d * 3.0) + 0.25 * exp(-d * 1.4); }
/** Out of the neck and over to where it's going, in a curve. */
vec2 along(vec2 to, float k) {
  vec2 from = uFlask + vec2(0.0, ${LIP.toFixed(2)});
  vec2 over = mix(from, to, 0.45) + vec2(0.35, 1.1);
  return mix(mix(from, over, k), mix(over, to, k), k);
}
void main() {
  vec2 away = vSpot - uFlask;
  float r = length(away);
  vec3 c = vec3(1.0, 0.56, 0.16) * uGlow * (exp(-r * r * 1.1) * 0.34 + exp(-r * r * 0.3) * 0.12);
  // Rings go out to everyone at the same moment.
  for (int i = 0; i < 3; i++) {
    float k = fract(uTime * 0.26 + float(i) / 3.0);
    float edge = (r - 0.9 - k * 2.4) * 19.0;
    c += vec3(1.0, 0.78, 0.42) * exp(-edge * edge) * (1.0 - k) * k * 1.5 * uGlow * (1.0 - 0.75 * uQueue);
  }
  for (int i = 0; i < 4; i++) c += uTints[i] * uFloats[i].w * dotAt(uFloats[i].xy, uFloats[i].z * 2.6) * 0.55;
  vec2 to = uFloats[3].xy;
  // A short line of sparks waits by the neck. Then they go one after the other.
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    float mine = clamp(uCarry * 1.9 - n * 0.3, 0.0, 1.0);
    float rest = 0.05 + n * 0.075 + 0.008 * sin(uTime * 2.4 + n * 1.7);
    float k = mix(rest, 1.0, mine * mine * (3.0 - 2.0 * mine));
    float show = smoothstep(n * 0.22, n * 0.22 + 0.25, uQueue) * (1.0 - smoothstep(0.96, 1.0, k));
    c += vec3(0.62, 0.95, 1.0) * dotAt(along(to, k), 0.13) * show * 1.3;
    for (int j = 1; j < 4; j++) c += vec3(0.3, 0.7, 1.0) * dotAt(along(to, max(k - float(j) * 0.025, 0.0)), 0.09) * show * mine * 0.4;
  }
  // It has landed: a ring opens round it, and word comes back along the same way.
  float ring = (length(vSpot - to) - 0.3 - fract(uTime * 0.45) * 0.9) * 14.0;
  c += uTints[3] * exp(-ring * ring) * (1.0 - fract(uTime * 0.45)) * uLanded * 0.8;
  c += uTints[3] * dotAt(along(to, 1.0 - fract(uTime * 0.3)), 0.09) * uLanded * sin(3.1416 * fract(uTime * 0.3));
  // Gone before the edge of the square it's drawn on.
  c *= 1.0 - smoothstep(2.6, 3.9, max(abs(vSpot.x), abs(vSpot.y)));
  gl_FragColor = vec4(c * (1.0 - 0.7 * step(0.001, uPlan)), 1.0);
  // Painted straight to the screen, light is added to colours made ready for it, where a little goes a long way.
  #ifndef PLAIN
    #include <colorspace_fragment>
  #endif
}`;

/**
 * The picture painted so far, when it's painted on a sheet of its own. That sheet has four samples to a pixel, and can only be looked at once
 * they're put together, which three does at the very end. This does it halfway as well. Null when it's painted straight to the screen.
 */
function soFar(renderer: WebGLRenderer): Texture | null {
  const sheet = renderer.getRenderTarget();
  if (!sheet) return null;
  const own = renderer.properties.get(sheet) as { __webglMultisampledFramebuffer?: WebGLFramebuffer; __webglFramebuffer?: WebGLFramebuffer };
  const [many, one] = [own.__webglMultisampledFramebuffer, own.__webglFramebuffer];
  if (!many || !one) return null;
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const { width, height } = sheet;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, many);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, one);
  gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, many);
  return sheet.texture;
}

/** Loose triangles, so the blueprint can find their edges. */
function looseLathe(profile: [number, number][], sides: number) {
  const geometry = new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), sides).toNonIndexed();
  geometry.setAttribute('bary', barycentric(geometry.getAttribute('position').count));
  return geometry;
}

/** The outline of the flask, from the middle of its foot up to the lip and a little way back down inside. */
function outline(): [number, number][] {
  const shoulder = Math.asin(NECK / BELLY);
  const round = Array.from({ length: 22 }, (_, i): [number, number] => {
    const a = 0.42 + (i / 21) * (PI - shoulder - 0.12 - 0.42);
    return [sin(a) * BELLY, -cos(a) * BELLY];
  });
  const top = round[round.length - 1][1];
  return [[0.001, -BELLY * 0.88], [0.3, -BELLY * 0.9], ...round, [NECK + 0.03, top + 0.14], [NECK, top + 0.28], [NECK, LIP - 0.12], [NECK + 0.09, LIP - 0.08], [NECK + 0.09, LIP], [NECK - 0.03, LIP]];
}

/**
 * A letter in a flask. As you scroll it rolls itself up, drops in and is corked. The flask lights the floats of everyone
 * who's there, keeps the message in line for the one who's away, then sends it over.
 */
export function createFlask(shared: Record<string, IUniform>) {
  const group = new Group();
  group.visible = false;
  const places = paperPlaces();
  const [written, glow, flat] = [{ value: 0 }, { value: 0 }, { value: 1 }];

  const sheet = new BufferGeometry();
  const position = new BufferAttribute(rollAt(0, places), 3).setUsage(DynamicDrawUsage);
  sheet.setAttribute('position', position);
  sheet.setAttribute('sheet', new BufferAttribute(places, 2));
  sheet.setAttribute('bary', barycentric(position.count));
  const paper = new Mesh(sheet, new ShaderMaterial({ vertexShader: paperVertex, fragmentShader: paperFragment, uniforms: { ...shared, uWritten: written, uGlow: glow, uFlat: flat }, side: DoubleSide }));

  const flask = new Group();
  const seenThrough = { uBehind: { value: null as Texture | null }, uCoded: { value: 0 }, uBig: { value: 100 } };
  const blown = looseLathe(outline(), 56);
  const pane = (side: typeof BackSide | typeof FrontSide) =>
    new Mesh(blown, new ShaderMaterial({ vertexShader: viewVertex, fragmentShader: glassFragment, defines: side === BackSide ? { FAR_SIDE: 1 } : {}, uniforms: { ...shared, ...seenThrough, uGlow: glow }, side, transparent: true, depthWrite: false }));
  const [back, glass] = [pane(BackSide), pane(FrontSide)];
  // After the lights behind it and the letter inside. Its near side comes last, and shows all of that.
  back.renderOrder = 4;
  glass.renderOrder = 5;
  let copy: FramebufferTexture | null = null;
  const size = new Vector2();
  glass.onBeforeRender = (renderer) => {
    const sheet = soFar(renderer);
    if (sheet) [seenThrough.uBehind.value, seenThrough.uCoded.value] = [sheet, 0];
    else {
      renderer.getDrawingBufferSize(size);
      if (!copy || copy.image.width !== size.x || copy.image.height !== size.y) {
        copy?.dispose();
        copy = new FramebufferTexture(size.x, size.y);
      }
      renderer.copyFramebufferToTexture(copy);
      [seenThrough.uBehind.value, seenThrough.uCoded.value] = [copy, 1];
    }
  };
  flask.add(back, glass);

  const solid = (geometry: BufferGeometry, tint: string, isGlass: number) =>
    new Mesh(geometry, new ShaderMaterial({ vertexShader: viewVertex, fragmentShader: solidFragment, uniforms: { ...shared, uTint: { value: new Color(tint) }, uLit: { value: 0 }, uGlass: { value: isGlass } }, side: DoubleSide }));
  const cork = solid(looseLathe([[0.001, -0.2], [0.27, -0.2], [0.33, 0.16], [0.34, 0.2], [0.001, 0.22]], 22), '#c08a55', 0);
  const ball = new SphereGeometry(1, 28, 18).toNonIndexed();
  ball.setAttribute('bary', barycentric(ball.getAttribute('position').count));
  const floats = FLOATS.map((_, i) => solid(ball, FLOAT_TINTS[i], 1));

  const lights = {
    uTime: shared.uTime ?? { value: 0 },
    uPlan: shared.uPlan,
    uFloats: { value: FLOATS.map(() => new Vector4()) },
    uTints: { value: FLOAT_TINTS.map((c) => new Color(c)) },
    uFlask: { value: new Vector2() },
    uGlow: glow,
    uSeen: { value: 0 },
    uQueue: { value: 0 },
    uCarry: { value: 0 },
    uLanded: { value: 0 },
  };
  const light = new Mesh(
    new PlaneGeometry(8, 8),
    new ShaderMaterial({ vertexShader: lightVertex, fragmentShader: lightFragment, uniforms: lights, transparent: true, depthWrite: false, blending: AdditiveBlending }),
  );
  light.position.z = -0.25;
  light.renderOrder = 3;

  group.add(paper, flask, cork, light, ...floats);
  for (const mesh of [paper, back, glass, cork, light, ...floats]) mesh.frustumCulled = false;
  const [tilt, eye, spot] = [new Vector3(), new Vector3(), new Vector3()];
  const inverse = new Matrix4();
  /** The place that looks just the same from the eye, and is this much further off. Returns how much bigger it has to be for that. */
  const pushed = (to: Vector3, beyond: number) => {
    const k = (eye.z - to.z + beyond) / (eye.z - to.z);
    to.sub(eye).multiplyScalar(k).add(eye);
    return k;
  };
  let rolled = -1;

  return {
    group,
    /**
     * Shows the story at `t`, with this much of the letter written. `sway` is 0 when nothing should move by itself, and `big` is how many
     * pixels one unit of it takes. Call it once the group is in its place. `spark` is the light it casts on everything else.
     */
    pose(t: number, ink: number, time: number, sway: number, big: number, spark: Vector4) {
      const s = storyAt(t);
      written.value = ink;
      flat.value = 1 - s.roll;
      seenThrough.uBig.value = big;
      group.updateWorldMatrix(false, false);
      eye.set(0, 0, 0).applyMatrix4(inverse.copy(group.matrix).invert());
      if (s.roll !== rolled) {
        rollAt(s.roll, places, position.array as Float32Array<ArrayBuffer>);
        position.needsUpdate = true;
        rolled = s.roll;
      }
      const bob = sin(time * 0.9) * 0.05 * sway;
      // The flask waits lower down while you read, and rises once it's sealed.
      const foot = -1.42 + 1.12 * s.cork + bob;
      flask.position.y = foot;
      flask.rotation.set(0, 0, sin(time * 0.7) * 0.03 * sway * s.cork);
      // Upright above the neck, straight down through it, then at rest inside, leaning a little.
      const inside = s.drop * s.drop;
      paper.position.set(0, 1.42 + bob + (foot - 0.02 - 1.42 - bob) * s.drop, 0);
      tilt.set(0.04 * sin(time * 0.8) * sway * (1 - s.roll), -0.28 * (1 - s.roll) + time * 0.25 * sway * inside, 0.16 * inside * s.cork);
      paper.rotation.set(tilt.x, tilt.y, tilt.z);
      // The cork comes over the top, so it never cuts through the glass.
      const over = Math.min(1, s.cork * 1.6);
      const down = Math.max(0, (s.cork - 0.6) / 0.4);
      const corkY = foot + LIP;
      cork.position.set(1.35 * (1 - over), -0.35 + (corkY + 0.75 + 0.35) * Math.min(1, s.cork * 2.4) - 0.7 * down, 0.15 * (1 - over));
      cork.rotation.set(0, time * 0.3 * sway * (1 - s.cork), 0.7 * (1 - over));

      const pulse = 1 + 0.12 * sin(time * 2.2) * sway;
      glow.value = s.glow * (1 - 0.45 * s.queue + 0.45 * s.landed) * pulse;
      floats.forEach((mesh, i) => {
        const [x, y, z] = FLOATS[i];
        const away = i === 3;
        const lit = away ? s.landed : s.seen;
        const drift = away ? 1.5 : 1;
        mesh.position.set(x + sin(time * 0.5 + i * 2) * 0.05 * sway, y + sin(time * 0.8 * drift + i * 1.7) * 0.09 * sway, z);
        const size = (away ? 0.27 : 0.32) * (1 + 0.12 * exp(-(((lit - 0.6) / 0.25) ** 2)));
        mesh.rotation.set(0.2 * sin(time * 0.4 + i) * sway, i + time * 0.2 * sway, 0.25);
        mesh.material.uniforms.uLit.value = lit;
        lights.uFloats.value[i].set(mesh.position.x, mesh.position.y, size, lit);
        mesh.scale.setScalar(size * (away ? pushed(mesh.position, AWAY) : 1));
      });
      lights.uFlask.value.set(0, foot);
      lights.uSeen.value = s.seen;
      lights.uQueue.value = s.queue;
      lights.uCarry.value = s.carry;
      lights.uLanded.value = s.landed;

      // The light of it falls on whatever is near: first from the flask, then all along the way, and last from where it lands.
      const gone = s.carry * s.carry * (3 - 2 * s.carry);
      const [from, to] = [foot + LIP, FLOATS[3]];
      const [overX, overY] = [to[0] * 0.45 + 0.35, from + (to[1] - from) * 0.45 + 1.1];
      const along = (a: number, b: number, c: number) => (1 - gone) * ((1 - gone) * a + gone * b) + gone * ((1 - gone) * b + gone * c);
      spot.set(along(0, overX, to[0]), along(s.carry > 0 ? from : foot, overY, to[1]), to[2]);
      pushed(spot, AWAY * gone);
      group.localToWorld(spot);
      spark.set(spot.x, spot.y, spot.z, 0.5 * s.glow * pulse * (1 - s.carry) + 5.5 * sin(PI * Math.min(1, s.carry)) + 2.6 * s.landed * pulse);
    },
    dispose() {
      for (const mesh of [paper, back, glass, cork, light, ...floats]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      copy?.dispose();
    },
  };
}
