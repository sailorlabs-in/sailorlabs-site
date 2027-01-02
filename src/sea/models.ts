import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedBufferAttribute, Mesh, type PerspectiveCamera, PlaneGeometry, type Scene, ShaderMaterial, SphereGeometry, type Texture, Vector2, Vector3, Vector4 } from 'three';
import { assemble } from './charms';
import * as shapes from './creatures';
import { createPlants, crowd, type Range } from './life';
import { animalFragment, animalVertex, FISH, FLAP } from './life-shaders';
import type { Moment, Shared } from './moment';
import { PARTS, type PartKind, SCREEN } from './parts';
import type { Spot } from './places';
import { BED, seabed } from './sand';
import { plan, quiet, water as waterGLSL } from './shaders';
import { HIDE } from './skins';
import type { StopName } from './stops';
import { type Beat, CLOSED, type Hop, hopAt, lookAt } from './tour';
import type { View3 } from './trip';

/** Who swims past while you read. */
const COMPANY = {
  angelfish: { shape: shapes.angelFish, move: FISH, count: 12, speed: 0.16, swim: [0.42, 5, 0.15], skin: ['#ffe27a', '#ffffff', '#ffd23f'], ink: '#0b1f4b', mark: [7.5, 0.9, 0, 0], gaze: [0.6, 0.1, 0.05], hide: [HIDE.scales, 11, 0.75, 0.8] },
  clownfish: { shape: shapes.reefFish, move: FISH, count: 18, speed: 0.18, swim: [0.32, 9, 0.2], skin: ['#ff7a2f', '#ff8f3d'], ink: '#ffffff', mark: [6.2, 0.95, 0, 0], gaze: [0.72, 0.1, 0.05], hide: [HIDE.scales, 11, 0.75, 0.8] },
  damselfish: { shape: shapes.reefFish, move: FISH, count: 16, speed: 0.17, swim: [0.32, 8, 0.2], skin: ['#ffd23f', '#ffe27a'], ink: '#1c4fb8', mark: [4.4, 0.85, 0, 0], gaze: [0.72, 0.1, 0.05], hide: [HIDE.scales, 11, 0.75, 0.8] },
  mackerel: { shape: shapes.mackerel, move: FISH, count: 44, speed: 0.22, swim: [0.3, 11, 0.16], skin: ['#9fc4ea', '#c4dcf5', '#86b2e0'], ink: '#24508f', mark: [16, 0.55, 0.9, 0], gaze: [1.02, 0.03, 0.035], hide: [HIDE.scales, 15, 0.7, 1] },
  lanternfish: { shape: shapes.mackerel, move: FISH, count: 24, speed: 0.2, swim: [0.34, 9, 0.17], skin: ['#35e6ff', '#ff3fa4', '#ffe14a'], ink: '#101a4a', mark: [10, 0.5, 0, 0], gaze: [1.02, 0.03, 0.035], hide: [HIDE.scales, 14, 0.7, 1] },
  mantas: { shape: shapes.manta, move: FLAP, count: 2, speed: 0.11, swim: [1.35, 1.4, 0.55], skin: ['#24427f', '#2c4f94'], ink: '#0b1f4b', mark: [0, 0, 0.9, 0], gaze: [0.62, 0, 0.03], hide: [HIDE.smooth, 5, 0.55, 0.6] },
  turtle: { shape: shapes.turtle, move: FLAP, count: 1, speed: 0.1, swim: [1.05, 1.7, 0.6], skin: ['#4d9a72'], ink: '#23573f', mark: [0, 0, 0.5, 0], gaze: [1.15, 0.08, 0.028], hide: [HIDE.plates, 3.6, 0.9, 0.5] },
} as const;
export type Company = keyof typeof COMPANY;


/** One project, as the scene needs to know it. */
export interface Model {
  id: string;
  /** The stop of the dive it's reached from. */
  stop: StopName;
  parts: readonly { name: string; kind: PartKind; at: readonly [number, number, number]; paint?: readonly string[] }[];
  /** Which parts a pipe runs between. */
  pipes: readonly (readonly [number, number])[];
  /** The parts a light passes through, for each step of the story. */
  paths: readonly (readonly number[])[];
  /** What each stretch of the page is about, from top to bottom. */
  beats: readonly Beat[];
  /** A screenshot for the first window. */
  print?: string;
  company: Company;
}

/** What a project's page tells the scene. */
export interface Reading {
  /** Where the reader is among the beats: 2 is the third, 2.5 halfway to the next. */
  route: number;
  /** How many pixels the header covers. */
  header: number;
  /** How many pixels of a tall first screen have gone by. On a phone the model goes up with them. */
  drift: number;
}
export const UNREAD: Reading = { route: 0, header: 64, drift: 0 };

const TAU = Math.PI * 2;

const pipeVertex = /* glsl */ `
attribute vec2 round_; // across the pipe
attribute float along;
uniform vec3 uFrom;
uniform vec3 uBend;
uniform vec3 uTo;
uniform float uGrown;
uniform float uPulse; // where the light is, or below zero
varying float vAlong;
varying vec3 vNormal;
varying float vAway;
vec3 on(float t) { return mix(mix(uFrom, uBend, t), mix(uBend, uTo, t), t); }
void main() {
  float t = 0.5 + (along - 0.5) * uGrown;
  vec3 ahead = normalize(mix(uBend - uFrom, uTo - uBend, t));
  vec3 side = normalize(cross(ahead, vec3(0.03, 0.05, 1.0)));
  vec3 up = cross(side, ahead);
  vec3 n = side * round_.x + up * round_.y;
  float swell = uPulse < 0.0 ? 0.0 : exp(-pow((t - uPulse) * 9.0, 2.0));
  vec4 view = modelViewMatrix * vec4(on(t) + n * (0.034 + 0.03 * swell), 1.0);
  vAlong = t;
  vNormal = normalMatrix * n;
  vAway = -view.z;
  gl_Position = projectionMatrix * view;
}`;

const pipeFragment = /* glsl */ `
uniform float uPulse;
uniform float uLive; // part of the step being read
uniform float uDim;
varying float vAlong;
varying vec3 vNormal;
varying float vAway;
${waterGLSL}
${quiet}
${plan}
void main() {
  vec3 n = normalize(vNormal);
  float lit = 0.55 + 0.45 * clamp(dot(n, normalize(vec3(-0.4, 0.65, 0.68))), 0.0, 1.0);
  vec3 c = mix(vec3(0.42, 0.62, 0.92), vec3(0.78, 0.9, 1.0), uLive) * lit;
  float near = uPulse < 0.0 ? 0.0 : exp(-pow((vAlong - uPulse) * 7.0, 2.0));
  c = mix(c, vec3(1.0, 0.95, 0.72), near);
  c = mix(c, uWaterMid, max(uDim, min(1.0, hushed() * 1.15)));
  gl_FragColor = vec4(planned(c, 1.0, vAway), 1.0);
  #include <colorspace_fragment>
}`;

const printVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vView;
varying vec3 vNormal;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vUv = uv;
  vView = view.xyz;
  vNormal = normalMatrix * normal;
  gl_Position = projectionMatrix * view;
}`;

const printFragment = /* glsl */ `
uniform sampler2D uPrint;
uniform vec2 uCrop;
uniform float uDim;
varying vec2 vUv;
varying vec3 vView;
varying vec3 vNormal;
${waterGLSL}
${quiet}
${plan}
void main() {
  // The top of the page, as much of it as fits.
  vec3 c = texture2D(uPrint, vec2(vUv.x, 1.0) - vec2(0.0, 1.0 - vUv.y) * uCrop).rgb;
  c *= 0.82 + 0.18 * max(dot(normalize(vNormal), normalize(vec3(-0.4, 0.65, 0.68))), 0.0);
  c = mix(c, uWaterMid, max(uDim, min(1.0, hushed() * 1.15)));
  gl_FragColor = vec4(planned(c, 0.0, -vView.z), 1.0);
  #include <colorspace_fragment>
}`;

/** A length of pipe with no shape yet: the shader bends it from one part to another. */
function pipeGeometry(long = 48, sides = 8) {
  const [round, along, index]: number[][] = [[], [], []];
  for (let i = 0; i <= long; i++) {
    for (let j = 0; j < sides; j++) {
      round.push(Math.cos((j / sides) * TAU), Math.sin((j / sides) * TAU));
      along.push(i / long);
      if (i === long) continue;
      const [a, b] = [i * sides + j, i * sides + ((j + 1) % sides)];
      index.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(along.length * 3), 3));
  g.setAttribute('round_', new BufferAttribute(Float32Array.from(round), 2));
  g.setAttribute('along', new BufferAttribute(Float32Array.from(along), 1));
  g.setIndex(index);
  return g;
}


interface Built {
  model: Model;
  spot: Spot;
  group: Group;
  turning: Group;
  pieces: { mesh: Mesh<BufferGeometry, ShaderMaterial>; own: { uDim: { value: number }; uGlow: { value: number } }; top: number }[];
  lines: { a: number; b: number; mesh: Mesh<BufferGeometry, ShaderMaterial> }[];
  routes: Hop[][];
  spark: Mesh<SphereGeometry, ShaderMaterial>;
  /** Where the tour is, eased. */
  seen: ReturnType<typeof lookAt> | null;
  /** The step of the story being told, and since when. */
  telling: number;
  began: number;
}

/** The projects taken apart, each in its own place in the sea. One is built the first time somebody heads for it. */
export function createModels(scene: Scene, camera: PerspectiveCamera, shared: Shared, now: Moment, models: readonly Model[], small: boolean, print: (url: string) => Promise<Texture>, changed: () => void) {
  const built = new Map<string, Built>();
  let spots: ReadonlyMap<string, Spot> = new Map();
  const bare = pipeGeometry();
  const ball = new SphereGeometry(0.11, 20, 14);
  const sparkle = new ShaderMaterial({
    vertexShader: 'varying float vFace; void main() { vec4 v = modelViewMatrix * vec4(position, 1.0); vFace = dot(normalize(normalMatrix * normal), normalize(-v.xyz)); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'varying float vFace; void main() { gl_FragColor = vec4(1.0, 0.96, 0.78, smoothstep(0.0, 0.75, vFace)); }',
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  let disposed = false;
  let pointed = -1;
  /** How far the reader has turned the model by hand. */
  const turned = { yaw: 0, pitch: 0, held: false };
  const [from, to, bend, seen] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];

  /** A little garden round a patch of sand, and clear ground under the model. */
  function garden({ x: cx, z: cz }: Spot) {
    const many = (n: number) => Math.round(n * (small ? 0.6 : 1));
    const ring = (i: number, near: number, far: number, size: number) => {
      const a = i * 2.399963 + 0.6;
      const r = near + (far - near) * ((i * 0.618) % 1);
      const [x, z] = [cx + Math.cos(a) * r * 1.25, cz - Math.abs(Math.sin(a)) * r + 1.5];
      return [x, seabed(x, z), z, size * (0.75 + 0.5 * ((i * 0.37) % 1))];
    };
    return [
      createPlants(shapes.kelp(), many(18), (i) => [cx + (i % 2 ? 1 : -1) * (9 + ((i * 0.618) % 1) * 9), BED - 0.4, cz - 6 - ((i * 0.37) % 1) * 9, 9 + ((i * 0.77) % 1) * 7], [0.09, 0.7], ['#3c9c78', '#55b88c', '#2b7f66'], shared),
      createPlants(shapes.rock(), many(9), (i) => ring(i, 6, 13, 1.5), [0, 0], ['#5673a3', '#48638f'], shared),
      createPlants(shapes.coral(7), many(9), (i) => ring(i + 0.45, 5, 11, 1.9), [0, 0], ['#ff7f6b', '#f59ac1', '#ffb45c'], shared),
      createPlants(shapes.anemone(), many(7), (i) => ring(i + 0.8, 4.5, 9, 1), [0.22, 1.5], ['#7de0d0', '#ff9ab0', '#d9f5a8'], shared),
    ];
  }

  /** Those who swim past behind the model. */
  function friends(company: Company, { x, y, z, yaw }: Spot) {
    const kind = COMPANY[company];
    const count = Math.max(1, Math.round(kind.count * (small && kind.count > 2 ? 0.6 : 1)));
    const scatter = () => Math.random() + Math.random() - 1;
    const school = crowd(kind.shape(), count, 'seed', (i) => (kind.move === FLAP ? [i * Math.PI, i * 1.2, i * 1.4, 0] : [scatter() * 0.8, scatter() * 1.6, scatter() * 1.4, scatter() * 1.4]), [...kind.skin]);
    // Nobody chases them here, so they're never off course.
    for (const name of ['strayed', 'rush']) school.setAttribute(name, new InstancedBufferAttribute(new Float32Array(count * 3), 3));
    const back = 9;
    const mesh = new Mesh(
      school,
      new ShaderMaterial({
        vertexShader: animalVertex,
        fragmentShader: animalFragment,
        defines: { MOVE: kind.move },
        side: DoubleSide,
        uniforms: {
          ...shared,
          uCentre: { value: new Vector3(x + Math.cos(yaw) - Math.sin(yaw) * back, y + 1, z - Math.sin(yaw) - Math.cos(yaw) * back) },
          uCircle: { value: new Vector3(9, kind.speed, 3.4) },
          uSwim: { value: new Vector3(...kind.swim) },
          uInk: { value: new Color(kind.ink) },
          uMark: { value: new Vector4(...kind.mark) },
          uGaze: { value: new Vector3(...kind.gaze) },
          uAir: { value: 0 },
          uHush: { value: 0.85 },
          uHide: { value: new Vector4(...kind.hide) },
        },
      }),
    );
    mesh.frustumCulled = false;
    return mesh;
  }

  function build(id: string): Built | null {
    const ready = built.get(id);
    if (ready) return ready;
    const model = models.find((m) => m.id === id);
    const spot = spots.get(id);
    if (!model || !spot) return null;
    const { parts, pipes, paths } = model;
    const group = new Group();
    group.visible = false;
    const turning = new Group();
    group.add(turning, friends(model.company, spot), ...(spot.landed ? garden(spot) : []));
    const pieces = parts.map(({ kind, paint }) => {
      const own = { ...shared, uDim: { value: 0 }, uGlow: { value: 0 } };
      const mesh = assemble(PARTS[kind](paint), own, true);
      turning.add(mesh);
      mesh.geometry.computeBoundingBox();
      return { mesh, own, top: mesh.geometry.boundingBox!.max.y + 0.14 };
    });
    const lines = pipes.map(([a, b]) => {
      const uniforms = { ...shared, uFrom: { value: new Vector3() }, uBend: { value: new Vector3() }, uTo: { value: new Vector3() }, uGrown: { value: 0 }, uPulse: { value: -1 }, uLive: { value: 0 }, uDim: { value: 0 } };
      const mesh = new Mesh(bare, new ShaderMaterial({ vertexShader: pipeVertex, fragmentShader: pipeFragment, uniforms }));
      mesh.frustumCulled = false;
      turning.add(mesh);
      return { a, b, mesh };
    });
    const spark = new Mesh(ball, sparkle);
    spark.renderOrder = 4;
    turning.add(spark);
    const routes = paths.map((path) =>
      path.slice(1).map((next, i) => {
        const pipe = pipes.findIndex(([a, b]) => (a === path[i] && b === next) || (a === next && b === path[i]));
        return { pipe, back: pipes[pipe][0] === next, to: next };
      }),
    );
    const made: Built = { model, spot, group, turning, pieces, lines, routes, spark, seen: null, telling: -1, began: 0 };
    built.set(id, made);
    scene.add(group);
    const first = parts.findIndex((p) => p.kind === 'window');
    if (model.print && first >= 0)
      print(model.print).then(
        (texture) => {
          if (disposed) return;
          const { width, height } = texture.image as { width: number; height: number };
          const fits = Math.min(1, (SCREEN.high / SCREEN.wide) * (width / height));
          const screen = new Mesh(
            new PlaneGeometry(SCREEN.wide, Math.min(SCREEN.high, (SCREEN.wide * height) / width)),
            new ShaderMaterial({ vertexShader: printVertex, fragmentShader: printFragment, uniforms: { ...shared, uDim: pieces[first].own.uDim, uPrint: { value: texture }, uCrop: { value: new Vector2(1, fits) } } }),
          );
          screen.position.set(0, SCREEN.y, SCREEN.z + 0.012);
          pieces[first].mesh.add(screen);
          changed();
        },
        // The drawn page underneath will do.
        () => {},
      );
    return made;
  }

  return {
    /** Everybody's place, for this shape of screen. */
    settle(next: ReadonlyMap<string, Spot>) {
      spots = next;
      for (const b of built.values()) b.spot = spots.get(b.model.id) ?? b.spot;
    },
    has: (id: string) => models.some((m) => m.id === id),
    stopOf: (id: string) => models.find((m) => m.id === id)?.stop,
    /** Builds one before it's needed. */
    ready: (id: string) => void build(id),
    /** Where the camera stands for the page with this id. `here` is how much of the way there is done: the model stays closed until it's close. */
    view(id: string, { route, header, drift }: Reading, here: number): View3 {
      const b = build(id)!;
      const { width: w, height: h, portrait, aspect, dt, look, still } = now;
      const wanted = lookAt(still ? Math.round(route) : route, b.model.beats, b.model.parts, aspect, header / h);
      if (here < 0.72) wanted.spread = CLOSED;
      const ease = dt === 0 || !b.seen ? 1 : 1 - Math.exp(-4.2 * dt);
      b.seen ??= { ...wanted };
      for (const key of Object.keys(wanted) as (keyof typeof wanted)[]) b.seen[key] += (wanted[key] - b.seen[key]) * ease;
      const s = b.seen;
      const sway = still ? 0 : 1;
      const [yaw, tip] = [s.yaw + look.x * 0.06 * sway, s.pitch + look.y * 0.04 * sway];
      // Worked out as if the model faced straight ahead, then turned with it.
      const [x, y, z] = [s.x + Math.sin(yaw) * Math.cos(tip) * s.away, s.y + Math.sin(tip) * s.away, s.z + Math.cos(yaw) * Math.cos(tip) * s.away];
      const [c, n] = [Math.cos(b.spot.yaw), Math.sin(b.spot.yaw)];
      return { x: b.spot.x + x * c + z * n, y: b.spot.y + y, z: b.spot.z - x * n + z * c, yaw: b.spot.yaw + yaw, pitch: -tip, right: s.right, up: s.up + (portrait ? drift / h : 0) };
    },
    /** Moves the model in view, and returns the names over its parts. */
    step(shown: readonly string[], id: string | null, reading: Reading) {
      for (const b of built.values()) b.group.visible = shown.includes(b.model.id);
      const names: { text: string; x: number; y: number; away: number; show: number }[] = [];
      const b = id ? built.get(id) : null;
      if (!b?.seen) return names;
      const { time, dt, still } = now;
      const { parts, pipes, beats } = b.model;
      const { spread } = b.seen;
      const route = still ? Math.round(reading.route) : reading.route;

      // It turns slowly while it's whole, and holds still to be read.
      if (!turned.held && !still) {
        const back = Math.exp(-0.8 * dt);
        turned.yaw *= back;
        turned.pitch *= back;
      }
      const sway = still ? 0 : 1;
      const whole = 1 - (spread - CLOSED) / (1 - CLOSED);
      b.group.position.set(0, 0, 0);
      b.turning.position.set(b.spot.x, b.spot.y + Math.sin(time * 0.6) * 0.07 * sway, b.spot.z);
      b.turning.rotation.set(turned.pitch, b.spot.yaw + turned.yaw - 0.22 * whole + Math.sin(time * 0.3) * (0.07 + 0.34 * whole) * sway, 0, 'YXZ');

      const beat = beats[Math.min(beats.length - 1, Math.round(route))];
      const focus = beat.show === 'part' ? beat.at : -1;
      const story = beat.show === 'flow' ? beat.at : -1;
      if (story !== b.telling) [b.telling, b.began] = [story, time];
      const hops = story < 0 ? [] : b.routes[story];
      const light = story < 0 ? null : hopAt(still ? 0 : time - b.began, hops.length);
      const calm = dt === 0 ? 1 : 1 - Math.exp(-6 * dt);
      const among = (i: number) => hops.some(({ pipe }) => pipes[pipe][0] === i || pipes[pipe][1] === i);

      b.pieces.forEach(({ mesh, own }, i) => {
        const [x, y, z] = parts[i].at;
        mesh.position.set(x * spread, y * spread + Math.sin(time * 0.9 + i * 1.9) * 0.035 * sway, z);
        mesh.rotation.set(0.1 + Math.sin(time * 0.5 + i) * 0.04 * sway, -0.2 + Math.sin(time * 0.42 + i * 2.3) * 0.13 * sway, 0);
        const chosen = focus === i;
        const size = chosen ? 1.14 : i === pointed ? 1.07 : 1;
        mesh.scale.setScalar(mesh.scale.x + (size - mesh.scale.x) * calm);
        const arrived = light && hops[light.hop].to === i ? Math.max(0, light.k - 0.75) * 4 * light.show : 0;
        const dim = beat.show === 'rest' ? 0.55 : focus >= 0 && !chosen ? 0.72 : story >= 0 && !among(i) ? 0.62 : 0;
        own.uDim.value += (dim - own.uDim.value) * calm;
        own.uGlow.value += (Math.max(chosen ? 0.35 : 0, i === pointed ? 0.55 : 0, arrived) - own.uGlow.value) * calm;
      });

      const grown = Math.min(1, Math.max(0, (spread - CLOSED) / (1 - CLOSED) - 0.25) / 0.7);
      b.spark.visible = false;
      b.lines.forEach(({ a, b: z, mesh }, i) => {
        mesh.visible = grown > 0.01;
        if (!mesh.visible) return;
        const u = mesh.material.uniforms;
        from.copy(b.pieces[a].mesh.position);
        to.copy(b.pieces[z].mesh.position);
        // They bow out behind, so they never cross in front of a part.
        bend.addVectors(from, to).multiplyScalar(0.5);
        bend.z -= 0.55 + from.distanceTo(to) * 0.12;
        u.uFrom.value.copy(from);
        u.uTo.value.copy(to);
        u.uBend.value.copy(bend);
        u.uGrown.value = grown;
        const hop = hops.findIndex(({ pipe }) => pipe === i);
        const live = hop >= 0 ? 1 : 0;
        const dim = beat.show === 'rest' ? 0.7 : focus >= 0 ? (a === focus || z === focus ? 0.15 : 0.8) : story >= 0 && !live ? 0.72 : 0;
        u.uLive.value += (live - u.uLive.value) * calm;
        u.uDim.value += (dim - u.uDim.value) * calm;
        const here = light && !still && hops[light.hop].pipe === i && light.show > 0;
        const k = here ? (hops[light.hop].back ? 1 - light.k : light.k) : -1;
        u.uPulse.value = k;
        if (!here) return;
        b.spark.visible = true;
        b.spark.position.copy(from).lerp(bend, k).lerp(seen.copy(bend).lerp(to, k), k);
        b.spark.scale.setScalar(0.6 + 0.4 * Math.sin(Math.PI * light.k));
      });

      // Names hang over the open model, and step aside when one part has the stage.
      const show = beat.show === 'whole' || beat.show === 'flow' ? Math.min(1, Math.max(0, (spread - 0.85) * 8)) : 0;
      b.turning.updateWorldMatrix(true, true);
      b.pieces.forEach(({ mesh, top }, i) => {
        b.turning.localToWorld(seen.set(0, top, 0).add(mesh.position)).project(camera);
        names.push({ text: parts[i].name, x: ((seen.x + 1) / 2) * now.width, y: ((1 - seen.y) / 2) * now.height, away: seen.z, show: show * (story >= 0 && !among(i) ? 0 : 1) });
      });
      return names;
    },
    hold(on: boolean) {
      turned.held = on;
    },
    /** Turns the model by hand. */
    turn(yaw: number, pitch: number) {
      turned.yaw = Math.max(-1.3, Math.min(1.3, turned.yaw + yaw));
      turned.pitch = Math.max(-0.5, Math.min(0.5, turned.pitch + pitch));
    },
    /** The part under a place on the screen, or -1. It lights up a little. */
    pick(id: string, x: number, y: number) {
      const b = built.get(id);
      if (!b?.seen) return (pointed = -1);
      const reach = (now.height / (2 * b.seen.away * Math.tan((camera.fov * Math.PI) / 360))) * 0.68;
      let [best, nearest] = [-1, reach];
      b.pieces.forEach(({ mesh }, i) => {
        b.turning.localToWorld(seen.copy(mesh.position)).project(camera);
        const far = Math.hypot(((seen.x + 1) / 2) * now.width - x, ((1 - seen.y) / 2) * now.height - y);
        if (far < nearest) [best, nearest] = [i, far];
      });
      return (pointed = best);
    },
    /** The water the models and the way to them need, for the city to keep out of. `stops` is where the camera stands for each. */
    ranges(stops: ReadonlyMap<string, { x: number; y: number; z: number }>): Range[] {
      return [...spots].flatMap(([id, { x, y, z, landed }]) => {
        if (landed) return [];
        const stand = stops.get(id)!;
        const way = [0.15, 0.35, 0.55, 0.75].map((k) => ({ x: stand.x + (x - stand.x) * k, z: stand.z + (z - stand.z) * k, wide: 4, deep: 6, low: y - 2.4, high: y + 3 }));
        return [...way, { x, z: z - 3, wide: 13, deep: 15, low: y - 4.2, high: y + 7 }];
      });
    },
    dispose() {
      disposed = true;
      for (const { group } of built.values())
        group.traverse((o) => {
          if (!(o instanceof Mesh)) return;
          o.geometry.dispose();
          (o.material as ShaderMaterial).dispose();
        });
      bare.dispose();
      ball.dispose();
      sparkle.dispose();
    },
  };
}
