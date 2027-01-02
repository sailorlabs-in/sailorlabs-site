import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  type IUniform,
  LatheGeometry,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  Vector4,
} from 'three';
import { barycentric } from './bary';
import { paperPlaces, rollAt, storyAt } from './scroll';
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
const FLOATS: [number, number, number][] = [[-2.05, 1.05, -0.2], [2.0, 1.25, 0], [-2.0, -1.45, 0.2], [2.15, -1.5, -1.5]];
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
varying vec3 vView;
varying vec3 vBary;
varying vec2 vSheet;
varying vec3 vWorld;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  vView = view.xyz;
  vBary = bary;
  vSheet = sheet;
  gl_Position = projectionMatrix * view;
}`;

const paperFragment = /* glsl */ `
uniform float uWritten;
uniform float uGlow;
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
  float wobble = 0.05 * sin(left * 90.0 + row * 7.0) + 0.03 * sin(left * 41.0);
  float width = max(fwidth(line), 0.02);
  float stroke = 1.0 - smoothstep(0.07, 0.07 + width * 1.5, abs(fract(line) - 0.5 + wobble));
  return on * stroke * step(row + left / 1.6, uWritten * 13.0);
}
void main() {
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(n, uEye - vWorld) < 0.0) n = -n;
  vec3 sheet = fibres(gl_FrontFacing ? vec3(1.0, 0.97, 0.89) : vec3(1.0, 0.82, 0.5), vSheet);
  if (gl_FrontFacing) sheet = mix(sheet, vec3(0.02, 0.1, 0.42), writing(vSheet) * 0.85);
  // A ribbon round the outside, so it reads as a letter once it's rolled.
  else sheet = mix(sheet, vec3(0.86, 0.2, 0.16), step(abs(vSheet.y), 0.1));
  vec3 c = held(sheet, n, 1.0, 0.5, vWorld);
  c += sheet * vec3(1.0, 0.8, 0.42) * uGlow * 0.4;
  c = mix(waterAt(normalize(vWorld - uEye)), c, exp(-max(0.0, -vView.z - 7.0) * 0.16));
  gl_FragColor = vec4(planned(c, edges(vBary), -vView.z), 1.0);
  #include <colorspace_fragment>
}`;

const glassFragment = /* glsl */ `
uniform float uGlow;
varying vec3 vView;
varying vec3 vBary;
varying vec3 vNormal;
varying vec3 vAt;
${LIGHT}
void main() {
  vec3 look = normalize(vView);
  vec3 n = normalize(vNormal);
  if (dot(n, look) > 0.0) n = -n;
  float rim = pow(max(0.0, 1.0 - abs(dot(n, look))), 2.2);
  vec3 bounce = reflect(look, n);
  // A window reflected in it, and a softer light from below.
  float glint = smoothstep(0.90, 0.97, dot(bounce, normalize(vec3(-0.55, 0.62, 0.56)))) + 0.35 * smoothstep(0.86, 1.0, dot(bounce, normalize(vec3(0.6, -0.4, 0.68))));
  vec3 c = mix(vec3(0.55, 0.82, 1.0), vec3(1.0), glint);
  c = mix(c, vec3(1.0, 0.86, 0.48), uGlow * 0.55 * (1.0 - glint));
  float body = 0.07 + 0.1 * uGlow;
  float line = edges(vBary);
  float inked = step(0.001, uPlan) * smoothstep(0.0, 0.4, uPlan + vView.z);
  gl_FragColor = vec4(mix(c, vec3(0.42, 0.66, 1.0), inked), mix(clamp(body + rim * 0.72 + glint * 0.8, 0.0, 1.0), line * 0.6, inked));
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
  glass += smoothstep(0.93, 0.98, dot(reflect(look, n), normalize(vec3(-0.5, 0.66, 0.55)))) * 0.9;
  // The net that sailors tie round them.
  vec3 d = normalize(vAt);
  float turn = atan(d.z, d.x) * 1.2732;
  float high = asin(clamp(d.y, -1.0, 1.0)) * 2.2;
  float cord = min(abs(fract(turn + high) - 0.5), abs(fract(turn - high) - 0.5));
  glass = mix(held(vec3(0.8, 0.68, 0.48), o, 1.0, 0.0, vWorld), glass, smoothstep(0.035, 0.06, cord));
  vec3 c = mix(cork, glass, uGlass);
  c = mix(waterAt(normalize(vWorld - uEye)), c, exp(-max(0.0, -vView.z - 7.0) * 0.14));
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
  vec3 c = vec3(1.0, 0.8, 0.42) * uGlow * exp(-r * r * 0.42) * 0.62;
  // Rings go out to everyone at the same moment.
  for (int i = 0; i < 3; i++) {
    float k = fract(uTime * 0.26 + float(i) / 3.0);
    float edge = (r - 0.9 - k * 2.4) * 11.0;
    c += vec3(1.0, 0.88, 0.6) * exp(-edge * edge) * (1.0 - k) * k * 1.7 * uGlow * (1.0 - 0.75 * uQueue);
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
  #include <colorspace_fragment>
}`;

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
  const [written, glow] = [{ value: 0 }, { value: 0 }];

  const sheet = new BufferGeometry();
  const position = new BufferAttribute(rollAt(0, places), 3).setUsage(DynamicDrawUsage);
  sheet.setAttribute('position', position);
  sheet.setAttribute('sheet', new BufferAttribute(places, 2));
  sheet.setAttribute('bary', barycentric(position.count));
  const paper = new Mesh(sheet, new ShaderMaterial({ vertexShader: paperVertex, fragmentShader: paperFragment, uniforms: { ...shared, uWritten: written, uGlow: glow }, side: DoubleSide }));

  const flask = new Group();
  const glass = new Mesh(
    looseLathe(outline(), 40),
    new ShaderMaterial({ vertexShader: viewVertex, fragmentShader: glassFragment, uniforms: { ...shared, uGlow: glow }, side: DoubleSide, transparent: true, depthWrite: false }),
  );
  // After the lights behind it and the letter inside.
  glass.renderOrder = 4;
  flask.add(glass);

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
  for (const mesh of [paper, glass, cork, light, ...floats]) mesh.frustumCulled = false;
  const tilt = new Vector3();
  let rolled = -1;

  return {
    group,
    /** Shows the story at `t`, with this much of the letter written. `sway` is 0 when nothing should move by itself. */
    pose(t: number, ink: number, time: number, sway: number) {
      const s = storyAt(t);
      written.value = ink;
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
        const size = (away ? 0.36 : 0.32) * (1 + 0.12 * exp(-(((lit - 0.6) / 0.25) ** 2)));
        mesh.scale.setScalar(size);
        mesh.rotation.set(0.2 * sin(time * 0.4 + i) * sway, i + time * 0.2 * sway, 0.25);
        mesh.material.uniforms.uLit.value = lit;
        lights.uFloats.value[i].set(mesh.position.x, mesh.position.y, size, lit);
      });
      lights.uFlask.value.set(0, foot);
      lights.uSeen.value = s.seen;
      lights.uQueue.value = s.queue;
      lights.uCarry.value = s.carry;
      lights.uLanded.value = s.landed;
    },
    dispose() {
      for (const mesh of [paper, glass, cork, light, ...floats]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}
