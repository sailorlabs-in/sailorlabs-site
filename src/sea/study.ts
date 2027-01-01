import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three';
import { assemble } from './charms';
import * as shapes from './creatures';
import { createFrameMeter } from './frame-meter';
import { createFloor, createPlants, crowd } from './life';
import { animalFragment, animalVertex, FISH, FLAP } from './life-shaders';
import { PARTS, type PartKind, SCREEN } from './parts';
import { BED, seabed } from './sand';
import { plan, quiet, skyFragment, skyVertex, speckFragment, speckVertex, water as waterGLSL } from './shaders';
import { HIDE } from './skins';
import { CLOSED, hopAt, lookAt, type Beat, type Hop } from './tour';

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

export interface StudyOptions {
  still: boolean;
  parts: { kind: PartKind; at: readonly [number, number, number]; paint?: readonly string[] }[];
  /** Which parts a pipe runs between. */
  pipes: readonly (readonly [number, number])[];
  /** The parts a light passes through, for each step of the story. */
  paths: readonly (readonly number[])[];
  /** What each stretch of the page is about, from top to bottom. */
  beats: readonly Beat[];
  /** A screenshot for the first window. */
  print?: string;
  company: Company;
  deep: number;
  /** Where the reader is among the beats: 2 is the third, 2.5 halfway to the next. */
  route: () => number;
  /** How many pixels the header covers. */
  header: () => number;
  /** How many pixels of a tall first screen have gone by. On a phone the model goes up with them. */
  drift: () => number;
  /** Where the name of each part goes, in pixels, and how clearly it shows. */
  onLabels: (labels: { x: number; y: number; show: number }[]) => void;
}

const WATER = {
  uWaterTop: ['#3488e0', '#0f4aa8'],
  uWaterMid: ['#0a4db4', '#0b2f78'],
  uWaterLow: ['#083a94', '#07173a'],
} as const;
/** How high the middle of the model floats, and the farthest the blueprint has to reach. */
const MIDDLE = BED + 4.5;
const PLAN_REACH = 130;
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

/** One project taken apart on the seabed. The page says how far along the reader is, and this shows it. */
export function createStudy(canvas: HTMLCanvasElement, options: StudyOptions) {
  const { parts, pipes, paths, beats } = options;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 160);
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const SHARP = Math.min(window.devicePixelRatio, small ? 1.75 : 1.5);
  const COARSE = Math.min(SHARP, 0.9);
  let density = SHARP;

  const mixed = ([shallow, deep]: readonly [string, string]) => ({ value: new Color(shallow).lerp(new Color(deep), options.deep) });
  const shared = {
    uTime: { value: 4 },
    uEye: { value: camera.position },
    uNight: { value: 0 },
    uLightDir: { value: new Vector3(0.22, 0.86, -0.46).normalize() },
    uLightColor: { value: new Color('#dcefff') },
    uHaze: { value: new Color('#d3e7fa') },
    uWaterTop: mixed(WATER.uWaterTop),
    uWaterMid: mixed(WATER.uWaterMid),
    uWaterLow: mixed(WATER.uWaterLow),
    uRays: { value: 0.62 - options.deep * 0.3 },
    uPlan: { value: 0 },
    uQuiet: { value: new Vector4() },
    uPixels: { value: 1 },
  };

  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      uniforms: { ...shared, uSkyTop: { value: new Color('#7fbaf5') }, uZenith: { value: new Color('#3f8fe8') }, uUnproject: { value: camera.projectionMatrixInverse }, uCamera: { value: camera.matrixWorld } },
      depthWrite: false,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = 2;
  scene.add(sky, createFloor(shared));

  // A little garden round the edges, and clear sand under the model.
  const spot = (i: number, near: number, far: number, size: number) => {
    const a = i * 2.399963 + 0.6;
    const r = near + (far - near) * ((i * 0.618) % 1);
    const [x, z] = [Math.cos(a) * r * 1.25, -Math.abs(Math.sin(a)) * r + 1.5];
    return [x, seabed(x, z), z, size * (0.75 + 0.5 * ((i * 0.37) % 1))];
  };
  const many = (n: number) => Math.round(n * (small ? 0.6 : 1));
  scene.add(
    createPlants(shapes.kelp(), many(18), (i) => [(i % 2 ? 1 : -1) * (9 + ((i * 0.618) % 1) * 9), BED - 0.4, -6 - ((i * 0.37) % 1) * 9, 9 + ((i * 0.77) % 1) * 7], [0.09, 0.7], ['#3c9c78', '#55b88c', '#2b7f66'], shared),
    createPlants(shapes.rock(), many(9), (i) => spot(i, 6, 13, 1.5), [0, 0], ['#5673a3', '#48638f'], shared),
    createPlants(shapes.coral(7), many(9), (i) => spot(i + 0.45, 5, 11, 1.9), [0, 0], ['#ff7f6b', '#f59ac1', '#ffb45c'], shared),
    createPlants(shapes.anemone(), many(7), (i) => spot(i + 0.8, 4.5, 9, 1), [0.22, 1.5], ['#7de0d0', '#ff9ab0', '#d9f5a8'], shared),
  );

  const specks = new Points(
    new BufferGeometry(),
    new ShaderMaterial({ vertexShader: speckVertex, fragmentShader: speckFragment, defines: { HUSHED: 1 }, uniforms: shared, transparent: true, depthWrite: false, blending: AdditiveBlending }),
  );
  const dust = small ? 300 : 600;
  specks.geometry.setAttribute('position', new BufferAttribute(Float32Array.from({ length: dust * 3 }, Math.random), 3));
  specks.geometry.setAttribute('size', new BufferAttribute(Float32Array.from({ length: dust }, () => Math.random() ** 2), 1));
  specks.frustumCulled = false;
  specks.renderOrder = 3;
  scene.add(specks);

  const friends = COMPANY[options.company];
  const count = Math.max(1, Math.round(friends.count * (small && friends.count > 2 ? 0.6 : 1)));
  const scatter = () => Math.random() + Math.random() - 1;
  const school = crowd(friends.shape(), count, 'seed', (i) => (friends.move === FLAP ? [i * Math.PI, i * 1.2, i * 1.4, 0] : [scatter() * 0.8, scatter() * 1.6, scatter() * 1.4, scatter() * 1.4]), [...friends.skin]);
  // Nobody chases them here, so they're never off course.
  for (const name of ['strayed', 'rush']) school.setAttribute(name, new InstancedBufferAttribute(new Float32Array(count * 3), 3));
  const fish = new Mesh(
    school,
    new ShaderMaterial({
      vertexShader: animalVertex,
      fragmentShader: animalFragment,
      defines: { MOVE: friends.move },
      side: DoubleSide,
      uniforms: {
        ...shared,
        // They circle well behind the model.
        uCentre: { value: new Vector3(1, MIDDLE + 1, -9) },
        uCircle: { value: new Vector3(9, friends.speed, 3.4) },
        uSwim: { value: new Vector3(...friends.swim) },
        uInk: { value: new Color(friends.ink) },
        uMark: { value: new Vector4(...friends.mark) },
        uGaze: { value: new Vector3(...friends.gaze) },
        uAir: { value: 0 },
        uHush: { value: 0.85 },
        uHide: { value: new Vector4(...friends.hide) },
      },
    }),
  );
  fish.frustumCulled = false;
  scene.add(fish);

  const model = new Group();
  model.position.set(0, MIDDLE, 0);
  scene.add(model);
  const pieces = parts.map(({ kind, paint }) => {
    const own = { ...shared, uDim: { value: 0 }, uGlow: { value: 0 } };
    const mesh = assemble(PARTS[kind](paint), own, true);
    model.add(mesh);
    mesh.geometry.computeBoundingBox();
    return { mesh, own, top: mesh.geometry.boundingBox!.max.y + 0.14 };
  });

  const bare = pipeGeometry();
  const lines = pipes.map(([a, b]) => {
    const uniforms = { ...shared, uFrom: { value: new Vector3() }, uBend: { value: new Vector3() }, uTo: { value: new Vector3() }, uGrown: { value: 0 }, uPulse: { value: -1 }, uLive: { value: 0 }, uDim: { value: 0 } };
    const mesh = new Mesh(bare, new ShaderMaterial({ vertexShader: pipeVertex, fragmentShader: pipeFragment, uniforms }));
    mesh.frustumCulled = false;
    model.add(mesh);
    return { a, b, mesh, uniforms };
  });
  const routes: Hop[][] = paths.map((path) => path.slice(1).map((to, i) => {
    const from = path[i];
    const pipe = pipes.findIndex(([a, b]) => (a === from && b === to) || (a === to && b === from));
    return { pipe, back: pipes[pipe][0] === to, to };
  }));

  const spark = new Mesh(
    new SphereGeometry(0.11, 20, 14),
    new ShaderMaterial({
      vertexShader: 'varying float vFace; void main() { vec4 v = modelViewMatrix * vec4(position, 1.0); vFace = dot(normalize(normalMatrix * normal), normalize(-v.xyz)); gl_Position = projectionMatrix * v; }',
      fragmentShader: 'varying float vFace; void main() { gl_FragColor = vec4(1.0, 0.96, 0.78, smoothstep(0.0, 0.75, vFace)); }',
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  spark.renderOrder = 4;
  model.add(spark);

  let disposed = false;
  let running = false;
  let still = options.still;
  let [frame, last, time, began] = [0, 0, 4, 0];
  let now = { ...lookAt(0, beats, parts, 1.6) };
  let settled = false;
  let telling = -1;
  let pointed = -1;
  let drawnPlan = 0;
  let wantPlan = false;
  const pointer = new Vector2();
  const lean = new Vector2();
  /** How far the reader has turned the model by hand. */
  const turned = { yaw: 0, pitch: 0, held: false };
  const [from, to, bend, seen] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];

  if (options.print) {
    const window_ = parts.findIndex((p) => p.kind === 'window');
    new TextureLoader()
      .loadAsync(options.print)
      .then((texture: Texture) => {
        if (disposed) return texture.dispose();
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 8;
        const { width, height } = texture.image as { width: number; height: number };
        const fits = Math.min(1, (SCREEN.high / SCREEN.wide) * (width / height));
        const screen = new Mesh(
          new PlaneGeometry(SCREEN.wide, Math.min(SCREEN.high, (SCREEN.wide * height) / width)),
          new ShaderMaterial({ vertexShader: printVertex, fragmentShader: printFragment, uniforms: { ...shared, uDim: pieces[window_].own.uDim, uPrint: { value: texture }, uCrop: { value: new Vector2(1, fits) } } }),
        );
        screen.position.set(0, SCREEN.y, SCREEN.z + 0.012);
        pieces[window_].mesh.add(screen);
        if (still && running) draw(0);
      })
      // The drawn page underneath will do.
      .catch(() => {});
  }

  function draw(dt: number) {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const portrait = w / h < 0.9;
    shared.uTime.value = time;
    const route = still ? Math.round(options.route()) : options.route();
    const wanted = lookAt(route, beats, parts, w / h, options.header() / h);
    const ease = dt === 0 || !settled ? 1 : 1 - Math.exp(-4.2 * dt);
    settled = true;
    for (const key of Object.keys(wanted) as (keyof typeof wanted)[]) now[key] += (wanted[key] - now[key]) * ease;
    lean.lerp(pointer, dt === 0 ? 0 : 1 - Math.exp(-3 * dt));

    // It turns slowly while it's whole, and holds still to be read.
    if (!turned.held && !still) {
      const back = Math.exp(-0.8 * dt);
      turned.yaw *= back;
      turned.pitch *= back;
    }
    const sway = still ? 0 : 1;
    const whole = 1 - (now.spread - CLOSED) / (1 - CLOSED);
    model.rotation.set(turned.pitch, turned.yaw - 0.22 * whole + Math.sin(time * 0.3) * (0.07 + 0.34 * whole) * sway, 0);
    model.position.y = MIDDLE + Math.sin(time * 0.6) * 0.07 * sway;

    const beat = beats[Math.round(route)];
    const focus = beat.show === 'part' ? beat.at : -1;
    const story = beat.show === 'flow' ? beat.at : -1;
    if (story !== telling) {
      telling = story;
      began = time;
    }
    const hops = story < 0 ? [] : routes[story];
    const light = story < 0 ? null : hopAt(still ? 0 : time - began, hops.length);
    const calm = dt === 0 ? 1 : 1 - Math.exp(-6 * dt);
    const among = (i: number) => hops.some(({ pipe }) => pipes[pipe][0] === i || pipes[pipe][1] === i);

    pieces.forEach(({ mesh, own }, i) => {
      const [x, y, z] = parts[i].at;
      mesh.position.set(x * now.spread, y * now.spread + Math.sin(time * 0.9 + i * 1.9) * 0.035 * sway, z);
      mesh.rotation.set(0.1 + Math.sin(time * 0.5 + i) * 0.04 * sway, -0.2 + Math.sin(time * 0.42 + i * 2.3) * 0.13 * sway, 0);
      const chosen = focus === i;
      const size = chosen ? 1.14 : i === pointed ? 1.07 : 1;
      mesh.scale.setScalar(mesh.scale.x + (size - mesh.scale.x) * calm);
      const arrived = light && hops[light.hop].to === i ? Math.max(0, light.k - 0.75) * 4 * light.show : 0;
      const dim = beat.show === 'rest' ? 0.55 : focus >= 0 && !chosen ? 0.72 : story >= 0 && !among(i) ? 0.62 : 0;
      own.uDim.value += (dim - own.uDim.value) * calm;
      own.uGlow.value += (Math.max(chosen ? 0.35 : 0, i === pointed ? 0.55 : 0, arrived) - own.uGlow.value) * calm;
    });

    const grown = Math.min(1, Math.max(0, (now.spread - CLOSED) / (1 - CLOSED) - 0.25) / 0.7);
    spark.visible = false;
    lines.forEach(({ a, b, mesh, uniforms: u }, i) => {
      mesh.visible = grown > 0.01;
      if (!mesh.visible) return;
      from.copy(pieces[a].mesh.position);
      to.copy(pieces[b].mesh.position);
      // They bow out behind, so they never cross in front of a part.
      bend.addVectors(from, to).multiplyScalar(0.5);
      bend.z -= 0.55 + from.distanceTo(to) * 0.12;
      u.uFrom.value.copy(from);
      u.uTo.value.copy(to);
      u.uBend.value.copy(bend);
      u.uGrown.value = grown;
      const hop = hops.findIndex(({ pipe }) => pipe === i);
      const live = hop >= 0 ? 1 : 0;
      const dim = beat.show === 'rest' ? 0.7 : focus >= 0 ? (a === focus || b === focus ? 0.15 : 0.8) : story >= 0 && !live ? 0.72 : 0;
      u.uLive.value += (live - u.uLive.value) * calm;
      u.uDim.value += (dim - u.uDim.value) * calm;
      const here = light && !still && hops[light.hop].pipe === i && light.show > 0;
      const k = here ? (hops[light.hop].back ? 1 - light.k : light.k) : -1;
      u.uPulse.value = k;
      if (!here) return;
      spark.visible = true;
      spark.position.copy(from).lerp(bend, k).lerp(seen.copy(bend).lerp(to, k), k);
      spark.scale.setScalar(0.6 + 0.4 * Math.sin(Math.PI * light.k));
    });

    // The picture is moved across the lens instead of turning the camera, so nothing leans.
    camera.aspect = w / h;
    camera.setViewOffset(w, h, -now.right * w, now.up * h + (portrait ? options.drift() : 0), w, h);
    const [c, s] = [Math.cos(now.yaw + lean.x * 0.06 * sway), Math.sin(now.yaw + lean.x * 0.06 * sway)];
    seen.set(now.x, now.y, now.z);
    const tip = now.pitch + lean.y * 0.04 * sway;
    camera.position.set(seen.x + s * now.away * Math.cos(tip), MIDDLE + seen.y + Math.sin(tip) * now.away, seen.z + c * now.away * Math.cos(tip));
    camera.lookAt(seen.x, MIDDLE + seen.y, seen.z);
    camera.updateMatrixWorld();

    const px = renderer.getPixelRatio();
    shared.uQuiet.value.set(portrait ? -999 : w * 0.5 * px, 1e6, portrait ? h * 0.5 * px : -999, 0.85);

    if (wantPlan !== drawnPlan > 0 || (wantPlan && drawnPlan < PLAN_REACH)) {
      drawnPlan = still || dt === 0 ? (wantPlan ? PLAN_REACH : 0) : Math.max(0, Math.min(PLAN_REACH, drawnPlan + (wantPlan ? 1 : -1) * dt * (8 + drawnPlan * 1.5)));
      shared.uPlan.value = drawnPlan;
    }
    renderer.render(scene, camera);

    // Names hang over the open model, and step aside when one part has the stage.
    const show = beat.show === 'whole' || beat.show === 'flow' ? Math.min(1, Math.max(0, (now.spread - 0.85) * 8)) : 0;
    options.onLabels(pieces.map(({ mesh, top }, i) => {
      seen.set(0, top, 0).add(mesh.position);
      model.localToWorld(seen).project(camera);
      return { x: ((seen.x + 1) / 2) * w, y: ((1 - seen.y) / 2) * h, show: show * (story >= 0 && !among(i) ? 0 : 1) };
    }));
  }

  const meter = createFrameMeter((fps) => {
    // Slow machine: draw fewer pixels before dropping frames.
    if (fps < 42 && density > COARSE) {
      density = Math.max(COARSE, density * 0.86);
      resize();
    }
  });
  function loop(at: number) {
    frame = requestAnimationFrame(loop);
    meter.tick(at);
    const dt = Math.min(0.05, last ? (at - last) / 1000 : 0.016);
    last = at;
    time += dt;
    draw(dt);
  }
  function start() {
    running = true;
    cancelAnimationFrame(frame);
    if (still || document.hidden) return draw(0);
    last = 0;
    meter.reset();
    frame = requestAnimationFrame(loop);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(density);
    renderer.setSize(w, h, false);
    shared.uPixels.value = h * density;
    if (still && running) draw(0);
  }
  const onVisibility = () => running && start();
  document.addEventListener('visibilitychange', onVisibility);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    /** Gets every shader ready, so the first scroll doesn't stutter. */
    warm: () => renderer.compileAsync(scene, camera),
    start,
    /** The page moved. Only matters when nothing moves by itself. */
    moved() {
      if (still && running) draw(0);
    },
    setStill(next: boolean) {
      if (next === still) return;
      still = next;
      if (running) start();
    },
    blueprint(on: boolean) {
      wantPlan = on;
      if (still && running) draw(0);
    },
    /** Where the pointer is, from -1 to 1. */
    point(x: number, y: number) {
      pointer.set(x, y);
    },
    hold(on: boolean) {
      turned.held = on;
    },
    /** Turns the model by hand. */
    turn(yaw: number, pitch: number) {
      turned.yaw = Math.max(-1.3, Math.min(1.3, turned.yaw + yaw));
      turned.pitch = Math.max(-0.5, Math.min(0.5, turned.pitch + pitch));
      if (still && running) draw(0);
    },
    /** The part under a place on the screen, or -1. It lights up a little. */
    pick(x: number, y: number) {
      const { clientWidth: w, clientHeight: h } = canvas;
      const reach = (h / (2 * now.away * Math.tan((camera.fov * Math.PI) / 360))) * 0.68;
      let [best, nearest] = [-1, reach];
      pieces.forEach(({ mesh }, i) => {
        model.localToWorld(seen.copy(mesh.position)).project(camera);
        const far = Math.hypot(((seen.x + 1) / 2) * w - x, ((1 - seen.y) / 2) * h - y);
        if (far < nearest) [best, nearest] = [i, far];
      });
      pointed = best;
      return best;
    },
    dispose() {
      disposed = true;
      running = false;
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
      scene.traverse((o) => {
        if (!(o instanceof Mesh || o instanceof Points)) return;
        o.geometry.dispose();
        const m = o.material as ShaderMaterial;
        m.uniforms.uPrint?.value?.dispose();
        m.dispose();
      });
      renderer.dispose();
    },
  };
}

export type StudyScene = ReturnType<typeof createStudy>;
