import {
  type AnimationAction,
  Bone,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Euler,
  type IUniform,
  LoopOnce,
  Matrix4,
  Quaternion,
  QuaternionKeyframeTrack,
  ShaderMaterial,
  Skeleton,
  SkinnedMesh,
  Uint16BufferAttribute,
  Vector3,
  Vector4,
  VectorKeyframeTrack,
} from 'three';
import { barycentric } from './bary';
import { LIGHT } from './kit';
import { clouds, HIDE, type Hide, rounded, skins, softSkin } from './skins';

export type Point = [x: number, y: number, z: number];
export type Face = [Point, Point, Point];

export interface Joint {
  name: string;
  parent?: string;
  /** Where it is on the finished animal, not measured from its parent. */
  at: Point;
  /** Turned about the vertical, for limbs that point outwards. */
  turn?: number;
}

export interface Part {
  faces: Face[];
  tint: string | ((middle: Point) => string);
  /** How far it's skin or plating: that takes on the mood colour and has a texture. 0 leaves it plain. */
  mood?: number | ((p: Point) => number);
  /** The bone it hangs on, or two bones and how much of the second. */
  on: string | ((p: Point) => [string, string, number]);
}

const { sin, cos, PI } = Math;
export const smooth = (k: number) => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

/** A skin stretched round a path, with its own width and depth at every point, closed at both ends. */
export function tube(path: Point[], radii: [wide: number, deep: number][], sides = 8): Face[] {
  const rings = path.map((p, i) => {
    const a = new Vector3(...path[Math.max(0, i - 1)]);
    const along = new Vector3(...path[Math.min(path.length - 1, i + 1)]).sub(a).normalize();
    const side = new Vector3().crossVectors(along, Math.abs(along.y) > 0.8 ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0)).normalize();
    const up = new Vector3().crossVectors(side, along);
    return Array.from({ length: sides }, (_, k): Point => {
      const t = (k / sides) * PI * 2;
      const [w, d] = [cos(t) * radii[i][0], sin(t) * radii[i][1]];
      return [p[0] + side.x * w + up.x * d, p[1] + side.y * w + up.y * d, p[2] + side.z * w + up.z * d];
    });
  });
  const faces: Face[] = [];
  for (let r = 0; r + 1 < rings.length; r++) {
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      faces.push([rings[r][i], rings[r][j], rings[r + 1][i]], [rings[r][j], rings[r + 1][j], rings[r + 1][i]]);
    }
  }
  for (const [ring, end] of [[rings[0], path[0]], [rings[rings.length - 1], path[path.length - 1]]] as const) {
    for (let i = 0; i < sides; i++) faces.push([end, ring[i], ring[(i + 1) % sides]]);
  }
  return faces;
}

export function ball([x, y, z]: Point, [w, h, d]: Point, sides = 9, rows = 6): Face[] {
  const angle = (r: number) => ((r + 0.35) / (rows + 0.7)) * PI;
  const rings = Array.from({ length: rows + 1 }, (_, r) => r);
  return tube(rings.map((r): Point => [x, y - cos(angle(r)) * h, z]), rings.map((r) => [sin(angle(r)) * w, sin(angle(r)) * d]), sides);
}

const crewVertex = /* glsl */ `
attribute vec3 bary;
attribute vec4 tint; // colour, and how much of it follows the mood
uniform vec3 uMood;
varying vec3 vWorld;
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vNormal;
varying vec4 vBody; // where on the body at rest, and how much skin there is
#include <skinning_pars_vertex>
void main() {
  vec3 transformed = position;
  vec3 objectNormal = normal;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vec4 world = modelMatrix * vec4(transformed, 1.0);
  vWorld = world.xyz;
  vBary = bary;
  vNormal = mat3(modelMatrix) * objectNormal;
  vBody = vec4(position, tint.a);
  vTint = mix(tint.rgb, tint.rgb * uMood, tint.a);
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const crewFragment = /* glsl */ `
varying vec3 vWorld;
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vNormal;
varying vec4 vBody;
${LIGHT}
${skins}
#ifdef SOFT
${softSkin}
#endif
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  look /= dist;
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(n, look) > 0.0) n = -n;
  vec3 soft = normalize(vNormal);
  n = normalize(dot(soft, n) < 0.0 ? -soft : soft);
  float shade = 1.0;
  #ifdef SOFT
    vec2 slope;
    vec3 skin = mottled(vBody.xyz, vTint, vBody.w, slope);
    n = tilted(n, vWorld, slope, 0.012);
  #else
    float detail = uHide.z * max(vBody.w, 0.0) * (1.0 - smoothstep(0.22, 0.75, length(fwidth(vBody.xyz)) * uHide.y * 1.6));
    float high = detail > 0.01 ? relief(vBody.xyz) : 0.6;
    vec3 skin = vTint * mix(1.0, 0.62 + 0.62 * high, detail);
  #endif
  #ifdef PAINTED
    // Old paint: streaked by the weather, chipped down to the primer and the steel under it.
    vec2 q = vec2(vBody.x + vBody.z * 0.7, vBody.y - vBody.z * 0.2);
    float old = step(0.5, vBody.w);
    float chip = noise(q * 9.0) * 0.5 + noise(q * 23.0 + 4.0) * 0.32 + noise(q * 57.0) * 0.18;
    float streak = noise(vec2(q.x * 21.0, q.y * 2.2) + 8.0);
    skin *= mix(1.0, 0.8 + 0.3 * streak, old);
    skin = mix(skin, vec3(0.34, 0.13, 0.06), smoothstep(0.66, 0.69, chip) * 0.8 * old);
    skin = mix(skin, vec3(0.5, 0.52, 0.52), smoothstep(0.72, 0.75, chip) * 0.9 * old);
  #else
    skin = gouache(skin, vBody.xyz, 2.0);
  #endif
  vec3 glow = vec3(0.0);
  #ifdef PAINTED
    // It's always near you, so it keeps its colours better than the water would let it.
    vec3 c = mix(lit(skin, n, shade, 0.0, vWorld), held(skin, n, shade, 0.0, vWorld), 0.4);
    glow = vTint * step(vBody.w, -0.5) * 2.0;
  #else
    vec3 c = lit(skin, n, shade, 0.0, vWorld);
  #endif
  c += wet(n, look, uHide.w, vWorld);
  c += (uWaterTop + 0.05) * pow(max(0.0, 1.0 - abs(dot(n, look))), 3.0) * 0.16 * step(vWorld.y, 0.0);
  gl_FragColor = sea(c, glow, vWorld, edges(vBary));
  #include <colorspace_fragment>
}`;

/** Bones, a skin over them, and each corner of the skin told which bones it follows. */
export function rig(joints: Joint[], parts: Part[], shared: Record<string, IUniform>, hide: Hide, painted = false) {
  const bones = new Map<string, Bone>();
  const rest = new Map<string, Matrix4>();
  const place = new Matrix4();
  for (const { name, parent, at, turn = 0 } of joints) {
    const bone = new Bone();
    bone.name = name;
    const here = new Matrix4().makeRotationY(turn).setPosition(...at);
    rest.set(name, here);
    place.copy(parent ? rest.get(parent)! : place.identity()).invert().multiply(here);
    place.decompose(bone.position, bone.quaternion, bone.scale);
    if (parent) bones.get(parent)!.add(bone);
    bones.set(name, bone);
  }

  const order = [...bones.keys()];
  const [position, tint, index, weight]: number[][] = [[], [], [], []];
  for (const part of parts) {
    for (const face of part.faces) {
      const middle = [0, 1, 2].map((axis) => (face[0][axis] + face[1][axis] + face[2][axis]) / 3) as Point;
      const colour = new Color(typeof part.tint === 'string' ? part.tint : part.tint(middle));
      for (const p of face) {
        const [first, second, share] = typeof part.on === 'string' ? [part.on, part.on, 0] : part.on(p);
        position.push(...p);
        tint.push(colour.r, colour.g, colour.b, typeof part.mood === 'function' ? part.mood(p) : (part.mood ?? 0));
        index.push(order.indexOf(first), order.indexOf(second), 0, 0);
        weight.push(1 - share, share, 0, 0);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(Float32Array.from(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(rounded(position, 44), 3));
  geometry.setAttribute('tint', new BufferAttribute(Float32Array.from(tint), 4));
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(index, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(Float32Array.from(weight), 4));
  geometry.setAttribute('bary', barycentric(position.length / 3));

  const mood = new Color('#ffffff');
  const soft = hide[0] === HIDE.soft;
  const mesh = new SkinnedMesh(
    geometry,
    new ShaderMaterial({ vertexShader: crewVertex, fragmentShader: crewFragment, defines: { ...(soft && { SOFT: 1 }), ...(painted && { PAINTED: 1 }) }, uniforms: { ...shared, ...(soft && { uCloud: { value: clouds() } }), uMood: { value: mood }, uHide: { value: new Vector4(...hide) } }, side: DoubleSide }),
  );
  mesh.add(...joints.filter((j) => !j.parent).map((j) => bones.get(j.name)!));
  mesh.updateMatrixWorld(true);
  mesh.bind(new Skeleton([...bones.values()]));
  // Its clips take it well outside the pose its size was measured in.
  mesh.frustumCulled = false;
  return { mesh, mood, bone: (name: string) => bones.get(name)! };
}

/** A track of turns for one bone, sampled from a formula. `k` runs from 0 to 1 over the clip. */
export function turns(bone: string, seconds: number, pose: (k: number) => Point, steps = 16) {
  const times = Array.from({ length: steps + 1 }, (_, i) => (i / steps) * seconds);
  const q = new Quaternion();
  const e = new Euler();
  return new QuaternionKeyframeTrack(`${bone}.quaternion`, times, times.flatMap((_, i) => q.setFromEuler(e.set(...pose(i / steps))).toArray()));
}

export function sizes(bone: string, seconds: number, size: (k: number) => Point, steps = 16) {
  const times = Array.from({ length: steps + 1 }, (_, i) => (i / steps) * seconds);
  return new VectorKeyframeTrack(`${bone}.scale`, times, times.flatMap((_, i) => size(i / steps)));
}

/** Clips share a bone by weight, so one that has to win gets far more than its share. */
const LOUD = 12;

/** Plays a clip over whatever else is going on. */
export function over(action: AnimationAction, once: boolean, fade: number) {
  action.reset().setEffectiveTimeScale(1).setEffectiveWeight(LOUD);
  if (once) action.setLoop(LoopOnce, 1).clampWhenFinished = true;
  action.fadeIn(fade).play();
}

/** Lets go of a one-off clip just before it ends, so what's underneath takes over without a jump. */
export function letGo(action: AnimationAction, fade: number, letting: Set<AnimationAction>) {
  if (action.isRunning() && !letting.has(action) && action.time > action.getClip().duration - fade) {
    action.fadeOut(fade);
    letting.add(action);
  }
}
