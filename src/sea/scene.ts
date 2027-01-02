import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { createFrameMeter } from './frame-meter';
import { poseAt, type Pose } from './journey';
import { barycentric } from './bary';
import { createCity, type Look } from './city';
import { createFlask, FLASK_ROOM } from './flask';
import { createLife } from './life';
import { BED, DEN, seabed } from './sand';
import { BEATS, beatAt } from './scroll';
import { berthAt, boatRoom, crowding, RIDING, submarineRoom, surfacedAt } from './mooring';
import { createShore } from './shore';
import type { Ball, Wall } from './shy';
import { DEEPEST, NEARBY, posesFor, type Seat, seatAt, type StopName, STOPS } from './stops';
import { createOctopus } from './octopus';
import { createSubmarine } from './submarine';
import { type Charm, createCharm } from './charms';
import { foldBoat, pleat, PLEATS, TOKENS, type Token } from './paper';
import {
  boatFragment,
  boatVertex,
  MAX_BOATS,
  puffVertex,
  RIPPLES,
  seaFragment,
  seaVertex,
  sheetFragment,
  sheetVertex,
  skyFragment,
  skyVertex,
  speckFragment,
  speckVertex,
  tokenFragment,
  tokenVertex,
} from './shaders';
import { waveAt } from './waves';

export type Mode = 'day' | 'night';
/** What fills the screen: daylight, open water, or the night sky. */
export type Place = Mode | 'under';

export interface Print {
  name: string;
  image: string;
  aspect: number;
  /** What comes out of the sheet when it opens. */
  token: Token;
}

/** How the warm-up is going. */
export type Report = (step: 'shaders' | 'prints' | 'dive', done: number, of: number) => void;

/** What the page tells the scene every frame. */
export interface View {
  /** Position on the route, see journey.ts. */
  route: number;
  /** Where the words at the nearest stop begin, in pixels from the top. */
  words: number;
  /** For each sheet: its place on screen in pixels, and how far it is from arriving. */
  sheets: { x: number; y: number; width: number; approach: number }[];
  /** The same for each small model in "What we make", and whether it's being pointed at. */
  charms: { x: number; y: number; width: number; approach: number; hover: boolean }[];
  /** The same for the message in its flask, and how far through its steps the reader is. */
  letter: { x: number; y: number; width: number; approach: number; progress: number; steps: number };
  /** Where the page has room for the submarine, at the stops that keep some. */
  seats: Partial<Record<StopName, Seat>>;
}

export interface Label {
  x: number;
  y: number;
  /** Farther is larger. */
  away: number;
}

interface Options {
  still: boolean;
  /** The theme the city wears, except while another is picked and its section is in view. */
  look: Look;
  prints: Print[];
  charms: Charm[];
  view: () => View;
  onLabels: (labels: Label[]) => void;
  onPlace: (place: Place) => void;
  /** What the page shows over the open sea by day or by night, in pixels, for the dolphins and the whale to keep clear of. */
  words: (stop: 'top' | 'contact') => { left: number; right: number; top: number; bottom: number }[];
}

/** Colours for shallow, then deep, water. */
const WATER = {
  uWaterTop: ['#3488e0', '#0f4aa8'],
  uWaterMid: ['#0a4db4', '#0b2f78'],
  uWaterLow: ['#083a94', '#07173a'],
} as const;
/** Which stop the first product is at: the surface and "What we make" come before it. */
const FIRST = 2;
/** Metres the blueprint has to reach to cover everything, the farthest hills included. */
const PLAN_REACH = 232;
const SHEET_DISTANCE = 6;
const TOKEN_PAPERS: Record<Token, string[]> = {
  page: ['#ffffff', '#ffffff', '#a9cdff', '#ffd23f'],
  envelope: ['#ffffff', '#ffffff', '#a9cdff', '#ff7a4d'],
  bell: ['#ffd23f', '#ffd23f', '#ffffff'],
  bubble: ['#ffffff', '#3d8bff', '#ffffff', '#a9cdff'],
  bracket: ['#ff007f', '#00e5ff', '#ffee00', '#ffffff'],
};
const BOAT_PAPERS = ['#ffffff', '#a9cdff', '#ffd23f', '#ff7a4d', '#ff9ad0'];

/** Soft light on the paper itself, so the side facing you is never in the dark. */
const FILL = new Vector3(-0.45, 0.75, 0.5).normalize();

const PALETTES = {
  day: {
    uDeep: '#06357f',
    uScatter: '#1583e8',
    uZenith: '#3f8fe8',
    uSkyTop: '#7fbaf5',
    uHaze: '#d3e7fa',
    uLightColor: '#fffbf2',
    uShade: '#9dbbe6',
  },
  night: {
    uDeep: '#04102b',
    uScatter: '#154a92',
    uZenith: '#14306b',
    uSkyTop: '#0b1f4b',
    uHaze: '#1c3a75',
    uLightColor: '#cfe0ff',
    uShade: '#5478b8',
  },
} satisfies Record<Mode, Record<string, string>>;

/** A sheet that is fine near the camera and coarse toward the horizon. */
function seaGeometry(cols: number, rows: number) {
  const position = new Float32Array((cols + 1) * (rows + 1) * 3);
  const index: number[] = [];
  let v = 0;
  for (let r = 0; r <= rows; r++) {
    const far = r / rows;
    const z = 20 - 30 * far - 150 * far ** 3;
    const halfWidth = 26 + (20 - z) * 0.95;
    for (let c = 0; c <= cols; c++) {
      position[v++] = ((c / cols) * 2 - 1) * halfWidth;
      v++;
      position[v++] = z;
      if (r === rows || c === cols) continue;
      const a = r * (cols + 1) + c;
      const d = a + cols + 1;
      index.push(a, a + 1, d, a + 1, d + 1, d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setIndex(index);
  return geometry;
}

/** The same shape many times over, each with its own place in the shoal. */
function shoal(folds: Float32Array, count: number, spread: [number, number, number], tints: string[]) {
  const geometry = new InstancedBufferGeometry();
  geometry.instanceCount = count;
  geometry.setAttribute('position', new BufferAttribute(folds, 3));
  geometry.setAttribute('bary', barycentric(folds.length / 3));
  const seed = new Float32Array(count * 4);
  const tint = new Float32Array(count * 3);
  const loose = () => Math.random() + Math.random() - 1;
  for (let i = 0; i < count; i++) {
    seed.set([loose() * 0.75, loose() * spread[0], loose() * spread[1], loose() * spread[2]], i * 4);
    new Color(tints[i % tints.length]).toArray(tint, i * 3);
  }
  geometry.setAttribute('seed', new InstancedBufferAttribute(seed, 4));
  geometry.setAttribute('tint', new InstancedBufferAttribute(tint, 3));
  return geometry;
}

const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

interface Vessel {
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  scale: number;
}

export function createSea(canvas: HTMLCanvasElement, options: Options) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.info.autoReset = false;
  const scene = new Scene();
  /** Side projects, then the questions, both on the seabed. */
  const PROJECTS = options.prints.length + FIRST;
  const QUESTIONS = PROJECTS + 1;
  /** The message in its flask, halfway back to the surface. */
  const MESSAGE = QUESTIONS + 1;
  /** The last stop on the route, under the night sky. */
  const NIGHT = MESSAGE + 1;
  /** Just off the seabed on the way up, the sky above changes from day to night. */
  const DUSK = QUESTIONS + 0.12;
  /** Where the themes are picked. */
  const THEMES = STOPS.indexOf('cybercitylight');
  const camera = new PerspectiveCamera(40, 1, 0.1, 220);

  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  /** As sharp as it gets, and the least it goes down to on a slow machine. */
  const SHARP = Math.min(window.devicePixelRatio, small ? 1.75 : 1.5);
  const COARSE = Math.min(SHARP, 0.9);
  // The open sea is by far the most work. What it costs up there says nothing about down here, so each has its own.
  const sharpness = { above: SHARP, under: SHARP };
  /** The most each can manage, once it has turned out that more is too much. */
  const most = { above: SHARP, under: SHARP };
  let zone: keyof typeof sharpness = 'above';
  let judged = 0;
  let density = SHARP;

  const mirror = new WebGLRenderTarget(1, 1, { samples: 4 });

  const colour = () => ({ value: new Color() });
  const light = {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uLightDir: { value: new Vector3() },
    uLightColor: colour(),
    uHaze: colour(),
  };
  const water = { uWaterTop: colour(), uWaterMid: colour(), uWaterLow: colour(), uRays: { value: 0 }, uPlan: { value: 0 }, uQuiet: { value: new Vector4() } };
  const paper = {
    uTime: light.uTime,
    ...water,
    uEye: { value: camera.position },
    uFill: { value: FILL },
    uShade: colour(),
    uFlip: { value: 1 },
  };
  const seaUniforms = {
    ...light,
    ...water,
    uEye: { value: camera.position },
    uDeep: colour(),
    uScatter: colour(),
    uZenith: colour(),
    uRipples: { value: Array.from({ length: RIPPLES }, () => new Vector4(0, 0, -99, 0)) },
    uBoats: { value: Array.from({ length: MAX_BOATS }, () => new Vector4(0, 0, 0, 1)) },
    uBoatCount: { value: 0 },
    uMirror: { value: mirror.texture },
    uScreen: { value: new Vector2(1, 1) },
  };
  const skyUniforms = {
    ...light,
    ...water,
    uEye: { value: camera.position },
    uSkyTop: colour(),
    uUnproject: { value: camera.projectionMatrixInverse },
    uCamera: { value: camera.matrixWorld },
  };
  const tinted: Record<string, { value: Color }> = {
    uDeep: seaUniforms.uDeep,
    uScatter: seaUniforms.uScatter,
    uZenith: seaUniforms.uZenith,
    uSkyTop: skyUniforms.uSkyTop,
    uHaze: light.uHaze,
    uLightColor: light.uLightColor,
    uShade: paper.uShade,
  };

  const sea = new Mesh(
    seaGeometry(small ? 80 : 130, small ? 80 : 120),
    new ShaderMaterial({
      vertexShader: seaVertex,
      fragmentShader: seaFragment,
      uniforms: seaUniforms,
      defines: { OCTAVES: small ? 13 : 19 },
      side: DoubleSide,
    }),
  );
  sea.frustumCulled = false;
  sea.renderOrder = 1;
  scene.add(sea);

  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      uniforms: skyUniforms,
      depthWrite: false,
    }),
  );
  sky.frustumCulled = false;
  // Drawn last, only where nothing covers it.
  sky.renderOrder = 2;
  scene.add(sky);

  const boatGeometry = new BufferGeometry();
  const folds = foldBoat();
  boatGeometry.setAttribute('position', new BufferAttribute(folds, 3));
  boatGeometry.setAttribute('bary', barycentric(folds.length / 3));
  const middles = new Float32Array(folds.length);
  const flings = new Float32Array((folds.length / 3) * 4);
  for (let t = 0; t < folds.length; t += 9) {
    const fling = [Math.random() * 2 - 1, Math.random() * 1.2 - 0.2, Math.random() * 2 - 1, Math.random() * 0.8];
    for (let v = 0; v < 3; v++) {
      for (let axis = 0; axis < 3; axis++) middles[t + v * 3 + axis] = (folds[t + axis] + folds[t + 3 + axis] + folds[t + 6 + axis]) / 3;
      flings.set(fling, (t / 3 + v) * 4);
    }
  }
  boatGeometry.setAttribute('middle', new BufferAttribute(middles, 3));
  boatGeometry.setAttribute('fling', new BufferAttribute(flings, 4));

  function vessel(sheet: string, x: number, z: number, yaw: number, scale: number): Vessel {
    const mesh = new Mesh(
      boatGeometry,
      new ShaderMaterial({
        vertexShader: boatVertex,
        fragmentShader: boatFragment,
        uniforms: { ...paper, uPaper: { value: new Color(sheet) }, uApart: { value: 0 } },
        side: DoubleSide,
      }),
    );
    // Pieces fly well outside the folded shape.
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { mesh, x, z, yaw, speed: 0, scale };
  }

  const specks = new Points(
    new BufferGeometry(),
    new ShaderMaterial({
      vertexShader: speckVertex,
      fragmentShader: speckFragment,
      uniforms: { ...light, uEye: { value: camera.position }, uPixels: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  const count = small ? 450 : 900;
  specks.geometry.setAttribute('position', new BufferAttribute(Float32Array.from({ length: count * 3 }, Math.random), 3));
  specks.geometry.setAttribute('size', new BufferAttribute(Float32Array.from({ length: count }, () => Math.random() ** 2), 1));
  specks.frustumCulled = false;
  specks.renderOrder = 3;
  scene.add(specks);

  const puff = new Points(
    new BufferGeometry(),
    new ShaderMaterial({
      vertexShader: puffVertex,
      fragmentShader: speckFragment,
      uniforms: { ...light, uPuff: { value: new Vector4(0, 0, 0, 9) }, uPixels: specks.material.uniforms.uPixels },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  puff.geometry.setAttribute('position', new BufferAttribute(Float32Array.from({ length: 26 * 3 }, Math.random), 3));
  puff.geometry.setAttribute('size', new BufferAttribute(Float32Array.from({ length: 26 }, () => Math.random() ** 2), 1));
  puff.frustumCulled = false;
  puff.visible = false;
  puff.renderOrder = 4;
  scene.add(puff);
  const scare = new Vector4(0, 0, -1, 0);

  const life = createLife(scene, { ...light, ...water, uEye: { value: camera.position } }, small);

  const city = createCity(scene, { ...light, ...water, uEye: { value: camera.position }, uPixels: specks.material.uniforms.uPixels }, BED, options.look, small);

  const crew = { ...light, ...water, uEye: { value: camera.position }, uPixels: specks.material.uniforms.uPixels };
  const submarine = createSubmarine(scene, crew);
  const octopus = createOctopus(scene, crew, DEN, 0.95, seabed);
  const flask = createFlask({ ...water, uTime: light.uTime });
  camera.add(flask.group);
  const shore = createShore(scene, { ...light, ...water, uEye: paper.uEye, uFill: paper.uFill, uShade: paper.uShade, uFlip: paper.uFlip });

  /** The submarine as the floating papers see it: from the camera, and how much room to give it. */
  const boat = new Vector4(0, 0, 9, 0);
  const sheets = options.prints.map(({ image, aspect, token }, i) => {
    const uniforms = {
      uTime: light.uTime,
      ...water,
      uPrint: { value: null as Texture | null },
      uPrinted: { value: 0 },
      uNext: { value: null as Texture | null },
      uSoak: { value: 0 },
      uAspect: { value: aspect },
      uCorner: { value: 0.055 },
      uNear: { value: SHEET_DISTANCE + 0.5 },
      uSlack: { value: 0 },
      uCreases: { value: Array.from({ length: PLEATS + 1 }, () => new Vector2()) },
    };
    const mesh = new Mesh(
      new PlaneGeometry(1, 1, PLEATS * 8, 10),
      new ShaderMaterial({ vertexShader: sheetVertex, fragmentShader: sheetFragment, uniforms, side: DoubleSide }),
    );
    mesh.frustumCulled = false;
    mesh.visible = false;
    camera.add(mesh);

    const count = small ? 9 : 15;
    const crowd = shoal(TOKENS[token](), count, [1, 1, 1], TOKEN_PAPERS[token]);
    // Even places round the ring, so there is never a gap or a clump.
    const seeds = crowd.getAttribute('seed');
    for (let n = 0; n < count; n++) seeds.setX(n, (n + Math.random() * 0.15) / count);
    const tokens = new Mesh(
      crowd,
      new ShaderMaterial({
        vertexShader: tokenVertex,
        fragmentShader: tokenFragment,
        defines: { HUSHED: 1 },
        uniforms: {
          uTime: light.uTime,
          ...water,
          uAt: { value: mesh.position },
          uTurn: { value: mesh.quaternion },
          uLift: { value: 0 },
          uReach: { value: new Vector2() },
          uText: { value: 0 },
          uOut: { value: 0 },
          uBoat: { value: boat },
          uSize: { value: 0.3 },
        },
        side: DoubleSide,
      }),
    );
    tokens.frustumCulled = false;
    tokens.visible = false;
    scene.add(tokens);
    return { mesh, tokens, aspect, uniforms, image, asked: false, soaking: false, from: (i % 2 ? 1 : -1) as -1 | 1, creases: new Float32Array((PLEATS + 1) * 2) };
  });
  const charms = options.charms.map((kind) => {
    const mesh = createCharm(kind, { ...water, uTime: light.uTime });
    camera.add(mesh);
    return { mesh, turned: 0, pace: 0 };
  });
  scene.add(camera);
  const loader = new TextureLoader();
  const printed = new Map<string, Promise<Texture>>();
  /** Fetches a picture once and puts it on the graphics card. */
  function print(url: string) {
    let made = printed.get(url);
    if (!made) {
      made = loader.loadAsync(url).then((texture) => {
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 8;
        if (!disposed) renderer.initTexture(texture);
        return texture;
      });
      // A failed download can be asked for again.
      made.catch(() => printed.delete(url));
      printed.set(url, made);
    }
    return made;
  }
  async function hangPrint(i: number) {
    const s = sheets[i];
    if (s.asked) return;
    s.asked = true;
    const url = s.image;
    try {
      const texture = await print(url);
      if (disposed || s.image !== url) return;
      s.uniforms.uPrint.value = texture;
      s.uniforms.uPrinted.value = 1;
      if (still && running) draw(0);
    } catch {
      s.asked = false;
    }
  }

  let mode: Mode = 'day';
  let where: Place | '' = '';
  let route = -1;
  let poses: Pose[] = [];
  const look = new Vector2();
  const lookNow = new Vector2();
  let still = options.still;
  let portrait = false;
  let time = 4;
  let last = 0;
  let frame = 0;
  let nextRipple = 0;
  let lastWake = 0;
  let hasTarget = false;

  const home = { x: 0, z: 0, yaw: 0, scale: 1 };
  const target = new Vector2();
  const hero = vessel('#ffffff', 3, -3, 0, 1);
  /** Sets off for the horizon when a message is sent. */
  const courier = { ...vessel('#ffffff', 0, 0, Math.PI / 2, 0.9), away: false };
  const fleet = options.prints.map((_, i) => ({
    ...vessel(BOAT_PAPERS[i % BOAT_PAPERS.length], 0, 9 + i * 3, Math.PI / 2, 0.8),
    berth: new Vector2(),
  }));

  const up = new Vector3();
  const forward = new Vector3();
  const side = new Vector3();
  const basis = new Matrix4();
  const tilt = new Quaternion();
  const spot = new Vector3();

  function ripple(x: number, z: number, strength: number) {
    seaUniforms.uRipples.value[nextRipple].set(x, z, time, strength);
    nextRipple = (nextRipple + 1) % RIPPLES;
  }

  /** Sits a boat on the water: height and lean come from the wave under it. */
  function float(v: Vessel, dt: number) {
    const wave = waveAt(v.x, v.z, time);
    v.mesh.position.set(v.x, wave.y + 0.12 * v.scale, v.z);
    v.mesh.scale.setScalar(v.scale);
    up.set(-wave.slopeX * 1.3, 1, -wave.slopeZ * 1.3).normalize();
    forward.set(Math.cos(v.yaw), 0, -Math.sin(v.yaw));
    side.crossVectors(forward, up).normalize();
    forward.crossVectors(up, side);
    tilt.setFromRotationMatrix(basis.makeBasis(forward, up, side));
    v.mesh.quaternion.slerp(tilt, dt === 0 ? 1 : 1 - Math.exp(-6 * dt));
  }

  function sail(v: Vessel, tx: number, tz: number, restYaw: number, top: number, dt: number) {
    const dx = tx - v.x;
    const dz = tz - v.z;
    const distance = Math.hypot(dx, dz);
    const moving = distance > 0.5;
    const wanted = moving ? Math.min(top, distance * 0.7) : 0;
    v.speed += (wanted - v.speed) * (1 - Math.exp(-1.6 * dt));
    const yaw = moving ? Math.atan2(-dz, dx) : restYaw;
    v.yaw += turn(v.yaw, yaw) * (1 - Math.exp(-(moving ? 1.8 : 0.5) * dt));
    // Boats go where they point, which gives a curved approach.
    v.x += Math.cos(v.yaw) * v.speed * dt;
    v.z -= Math.sin(v.yaw) * v.speed * dt;
  }

  /** Where the page has words over the open sea, from -1 to 1. */
  const words = (stop: 'top' | 'contact') => () =>
    options.words(stop).map(({ left, right, top, bottom }) => {
      const { clientWidth: w, clientHeight: h } = canvas;
      return { left: (left / w) * 2 - 1, right: (right / w) * 2 - 1, high: 1 - (top / h) * 2, low: 1 - (bottom / h) * 2 };
    });
  const [greeting, letter] = [words('top'), words('contact')];

  function place() {
    poses = posesFor(portrait, camera.aspect);
    home.x = portrait ? 0.1 : Math.min(5, camera.aspect * 2.3);
    home.z = portrait ? 0 : -2.2;
    home.yaw = Math.PI - 0.55;
    home.scale = portrait ? 0.86 : 1;
    fleet.forEach((b, i) => {
      const { x, z } = berthAt(i, portrait, camera.aspect);
      b.berth.set(x, z);
      // Until they're called in, they wait out of sight on their own side.
      if (route < NIGHT - 0.25) {
        b.x = b.berth.x + (b.berth.x < 0 ? -9 : 9);
        b.z = b.berth.y;
        b.yaw = b.berth.x < 0 ? 0 : Math.PI;
      }
    });
    city.clear(life.settle(poses, portrait));
    shore.settle(portrait, camera.aspect, poses[NIGHT], letter);
  }

  /** Moves a boat aside, a little at a time, for whoever is in its way. */
  function giveWay(v: Vessel, others: readonly (readonly { x: number; z: number; r: number }[])[], dt: number) {
    const share = 1 - Math.exp(-5 * dt);
    for (const o of others) {
      const { gap, x, z } = crowding(boatRoom(v.x, v.z, v.yaw, v.scale), o);
      v.x += x * gap * share;
      v.z += z * gap * share;
    }
  }

  /** Time since the boat last came apart. It bursts quickly and folds itself back slowly. */
  let burst = 9;
  function apart() {
    if (burst < 0.45) return 1 - (1 - burst / 0.45) ** 3;
    const back = Math.min(1, (burst - 0.45) / 1.7);
    return 1 - back * back * (3 - 2 * back);
  }

  function setLight(next: Mode) {
    mode = next;
    const night = mode === 'night';
    for (const [name, hex] of Object.entries(PALETTES[mode])) tinted[name].value.set(hex);
    light.uNight.value = night ? 1 : 0;
    // By day the sun stands over the boat. At night the moon hangs over open water.
    if (!night) light.uLightDir.value.set(portrait ? 0.16 : 0.42, portrait ? 0.4 : 0.36, -0.86);
    else light.uLightDir.value.set(portrait ? 0.1 : 0.2, portrait ? 0.45 : 0.3, -0.95);
    light.uLightDir.value.normalize();
  }

  const shallow = new Color();
  function travel(dt: number, to: number) {
    // Follow the page closely, but never in a jerk.
    route = still || route < 0 || dt === 0 ? to : route + (to - route) * (1 - Math.exp(-9 * dt));
    const pose = poseAt(route, poses);
    lookNow.lerp(look, still ? 0 : 1 - Math.exp(-2.5 * dt));
    camera.position.set(pose.x, pose.y, pose.z);
    if (pose.y < 0 && !still) camera.position.y += Math.sin(time * 0.5) * 0.12;
    const freedom = Math.min(1, Math.max(0, route)) * 0.07;
    camera.rotation.set(pose.pitch + lookNow.y * freedom * 0.6, pose.yaw - lookNow.x * freedom, 0, 'YXZ');
    camera.updateMatrixWorld();

    spot.set(lookNow.x, lookNow.y, 0.5).unproject(camera).sub(camera.position).normalize();
    const alarm = still || !hasTarget ? 0 : 1;
    scare.set(spot.x, spot.y, spot.z, scare.w + (alarm - scare.w) * (1 - Math.exp(-3 * dt)));
    puff.material.uniforms.uPuff.value.w += dt;
    puff.visible = puff.material.uniforms.uPuff.value.w < 2.6;

    const next: Mode = route > DUSK ? 'night' : 'day';
    if (next !== mode) setLight(next);
    const depth = Math.min(1, Math.max(0, -pose.y / DEEPEST)) ** 0.8;
    const dark = mode === 'night' ? Math.max(depth, 0.85) : depth;
    for (const key of ['uWaterTop', 'uWaterMid', 'uWaterLow'] as const) {
      water[key].value.copy(shallow.set(WATER[key][0])).lerp(shallow.set(WATER[key][1]), dark);
      water[key].value.multiplyScalar(1 - 0.55 * Math.min(1, Math.max(0, (route - DUSK) * 2)));
    }
    // The blueprint runs outwards, faster the further it gets.
    if (planned || water.uPlan.value > 0) {
      const at = water.uPlan.value;
      const pace = dt * (7 + at * 1.7);
      water.uPlan.value = still || dt === 0 ? (planned ? PLAN_REACH : 0) : Math.min(PLAN_REACH, Math.max(0, at + (planned ? pace : -pace * 1.4)));
    }

    water.uRays.value = 0.55 * (1 - depth * 0.72) * (mode === 'night' ? 0.35 : 1);

    const now: Place = pose.y < waveAt(pose.x, pose.z, time).y ? 'under' : mode;
    if (now !== where && !rehearsing) options.onPlace((where = now));
  }

  /** Puts each sheet over the space the page keeps for it, then folds and swings it by how far away that is. */
  function hang(view: View, dt: number) {
    const { clientWidth: w, clientHeight: h } = canvas;
    const unit = (2 * SHEET_DISTANCE * Math.tan((camera.fov * Math.PI) / 360)) / h;
    sheets.forEach((s, i) => {
      const { x, y, width, approach } = view.sheets[i];
      const near = Math.abs(approach) < 1;
      s.mesh.visible = near && (!still || approach === 0 || Math.abs(approach) < 0.5);
      if (Math.abs(view.route - i - FIRST) < 1.6 && !s.asked) void hangPrint(i);
      if (s.soaking) {
        s.uniforms.uSoak.value = still ? 1 : Math.min(1, s.uniforms.uSoak.value + dt * 1.15);
        if (s.uniforms.uSoak.value === 1) {
          s.uniforms.uPrint.value = s.uniforms.uNext.value;
          s.uniforms.uSoak.value = 0;
          s.soaking = false;
        }
      }
      const open = still ? Number(approach === 0) : Math.min(1, Math.max(0, 1 - Math.abs(approach) * 1.7));
      s.tokens.visible = near && open > 0;
      if (!s.mesh.visible) return;
      const coming = still ? 0 : Math.max(0, approach);
      const going = still ? 0 : Math.max(0, -approach);
      const away = coming * coming * (3 - 2 * coming);
      const drift = still ? 0 : 1;
      s.mesh.position.set(
        (x - w / 2) * unit - s.from * away * 1.6,
        (h / 2 - y) * unit + Math.sin(time * 0.8 + i) * 0.035 * drift,
        // It comes in from the side and never from far behind, where the fish are.
        -SHEET_DISTANCE - away * 1.1 + going * 1.6,
      );
      s.mesh.rotation.set(
        -going * 1.15 + away * 0.5 - lookNow.y * 0.13 * drift,
        -s.from * away * 1.5 + s.from * going * 0.5 + lookNow.x * 0.22 * drift + Math.sin(time * 0.5 + i * 2) * 0.02 * drift,
        s.from * away * 0.35 + s.from * going * 0.12,
      );
      s.mesh.scale.setScalar(width * unit);
      s.tokens.material.uniforms.uOut.value = open;
      s.tokens.material.uniforms.uText.value = width > w * 0.62 || portrait ? 0 : s.from;
      s.tokens.material.uniforms.uReach.value.set(width * unit * 0.5, (width * unit * 0.5) / s.aspect);
      s.tokens.material.uniforms.uSize.value = Math.min(0.3, width * unit * 0.12);
      s.uniforms.uSlack.value = drift * (0.0035 + (coming + going) * 0.02);
      // Turned down by a fixed number of pixels, whatever the size.
      s.uniforms.uCorner.value = Math.min(0.08, 30 / width);
      pleat(Math.min(1, coming * 1.5) * 0.98 + going * 0.25, s.from, s.creases);
      s.uniforms.uCreases.value.forEach((c, k) => c.fromArray(s.creases, k * 2));
      s.tokens.material.uniforms.uLift.value = width * unit * s.creases.reduce((most, z, k) => (k % 2 ? Math.max(most, z) : most), 0);
    });
  }

  /** Floats each charm in the space the page keeps for it. Point at one and it takes a spin. */
  function floatCharms(view: View, dt: number) {
    const { clientWidth: w, clientHeight: h } = canvas;
    const unit = (2 * SHEET_DISTANCE * Math.tan((camera.fov * Math.PI) / 360)) / h;
    charms.forEach((c, i) => {
      const { x, y, width, approach, hover } = view.charms[i];
      c.mesh.visible = still ? Math.abs(approach) < 0.5 : Math.abs(approach) < 0.95;
      if (!c.mesh.visible) return;
      const late = i * 0.09;
      const here = still ? 1 : Math.min(1, Math.max(0, (1 - Math.abs(approach) * 1.25 - late) / (1 - 0.27)));
      const grown = here * here * (3 - 2 * here);
      if (hover && !still && c.pace < 1.5) c.pace = 9;
      c.pace *= Math.exp(-1.5 * dt);
      c.turned += c.pace * dt;
      // Coming to rest, it finds its front again.
      if (c.pace < 1.5) c.turned += turn(c.turned, 0) * (1 - Math.exp(-2.4 * dt));
      const sway = still ? 0 : 1;
      c.mesh.position.set((x - w / 2) * unit, (h / 2 - y) * unit + Math.sin(time * 0.9 + i * 1.7) * 0.05 * sway, -SHEET_DISTANCE);
      c.mesh.rotation.set(0.28 + Math.sin(time * 0.6 + i) * 0.1 * sway, -0.24 + Math.sin(time * 0.45 + i * 2.1) * 0.22 * sway + c.turned + (1 - grown) * 7, Math.sin(time * 0.5 + i * 3) * 0.06 * sway);
      c.mesh.scale.setScalar(Math.max(0.001, width * unit * 0.8 * grown));
    });
  }

  /** Holds the message in the space the page keeps for it, as far into its journey as the reader has got. */
  function holdMessage({ letter: l }: View) {
    const { clientWidth: w, clientHeight: h } = canvas;
    const away = 8;
    const unit = (2 * away * Math.tan((camera.fov * Math.PI) / 360)) / h;
    const { group } = flask;
    group.visible = still ? Math.abs(l.approach) < 0.5 : Math.abs(l.approach) < 1;
    if (!group.visible) return;
    const coming = still ? 0 : Math.max(0, l.approach);
    const going = still ? 0 : Math.max(0, -l.approach);
    const drift = still ? 0 : 1;
    // With motion off there's nothing to scroll through, so it's shown delivered.
    flask.pose(still ? BEATS : beatAt(l.progress, l.steps), still ? 1 : 1 - Math.min(1, coming * 1.4), time, drift);
    group.position.set((l.x - w / 2) * unit + coming * coming * 1.5, (h / 2 - l.y) * unit - coming * 3 + going * going * 7, -away - coming * 1.5 + going);
    group.rotation.set(lookNow.y * -0.08 * drift + coming * 0.4, lookNow.x * 0.14 * drift - coming * 0.9, going * 0.25);
    group.scale.setScalar((l.width * unit) / 5.6);
  }

  const shown = new Vector3();
  /** The camera without its bobbing and without the pointer, for the submarine to keep up with. */
  const helm = new PerspectiveCamera();

  const hull: Ball = { x: 0, y: 0, z: 0, r: 0.55 };
  const message: Ball = { x: 0, y: 0, z: 0, r: 0 };
  const den: Ball = { ...octopus.centre, r: 1.7 };
  /** What's in the water for the animals to go round, and what they go behind. */
  function obstacles() {
    const balls: Ball[] = [];
    const walls: Wall[] = [];
    if (submarine.parts[0].visible) balls.push(Object.assign(hull, { x: submarine.at.x, y: submarine.at.y, z: submarine.at.z }));
    if (octopus.mesh.visible) balls.push(den);
    if (flask.group.visible) {
      const { x, y, z } = flask.group.getWorldPosition(shown);
      balls.push(Object.assign(message, { x, y, z, r: FLASK_ROOM * flask.group.scale.x }));
    }
    for (const { mesh } of charms) {
      if (!mesh.visible) continue;
      const { x, y, z } = mesh.getWorldPosition(shown);
      balls.push({ x, y, z, r: 0.75 * mesh.scale.x });
    }
    for (const { mesh, aspect } of sheets) {
      if (!mesh.visible) continue;
      mesh.updateWorldMatrix(true, false);
      const axis = (k: number) => new Vector3().setFromMatrixColumn(mesh.matrixWorld, k).normalize();
      const [right, up, out] = [axis(0), axis(1), axis(2)];
      const at = new Vector3().setFromMatrixPosition(mesh.matrixWorld);
      // Turned edge on, its back could be either side. The animals take the far one.
      if (out.dot(spot.copy(camera.position).sub(at)) < 0) out.negate();
      walls.push({ at, right, up, out, wide: mesh.scale.x / 2, high: mesh.scale.x / 2 / aspect });
    }
    return { balls, walls };
  }
  /** Keeps the submarine with you: close by on the way, and out among the boats at night. */
  function escort(dt: number, seats: View['seats']) {
    const under = camera.position.y < -0.6;
    const above = route > NIGHT - 0.3 && camera.position.y > 0.4;
    submarine.show(under || above);
    boat.w = 0;
    if (!submarine.parts[0].visible) return;
    const pose = poseAt(route, poses);
    helm.position.set(pose.x, pose.y, pose.z);
    helm.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
    helm.fov = camera.fov;
    helm.aspect = camera.aspect;
    helm.updateMatrixWorld();
    const near = seatAt(route, portrait, seats);
    const seat = above ? surfacedAt(portrait) : { ...near, size: (near.size * NEARBY) / 5, away: NEARBY };
    const wave = above ? waveAt(submarine.at.x, submarine.at.z, time).y + 0.12 : null;
    const stop = Math.round(route);
    submarine.step(dt, time, helm, seat, above || Math.abs(route - stop) < 0.04 ? stop : -1, -camera.position.y, wave, lookNow);
    shown.copy(submarine.at).applyMatrix4(camera.matrixWorldInverse);
    boat.set(shown.x, shown.y, shown.z, above ? 0 : 0.62);
  }

  /** How far from the pointer something is, as a share of the picture's height. */
  function off(point: Vector3, x: number, y: number) {
    shown.copy(point).project(camera);
    return shown.z > 1 ? 9 : Math.hypot((shown.x - x) * camera.aspect, shown.y - y);
  }

  const flip = new Matrix4();
  /** Where the last reflection was seen from, and whether there's anything in it yet. */
  const seenFrom = new Matrix4();
  let [odd, stale] = [false, true];
  const upright = new Matrix4();

  /** Draws every boat upside down below its own waterline, for the water to mirror. */
  function drawMirror(boats: Vessel[]) {
    sea.visible = sky.visible = specks.visible = false;
    const hidden = [...life.all, ...city.all, puff, ...submarine.parts, octopus.mesh, flask.group, ...shore.all, ...charms.map((c) => c.mesh), ...sheets.flatMap((s) => [s.mesh, s.tokens])].filter((m) => m.visible);
    for (const m of hidden) m.visible = false;
    // The coast is mirrored too, except for what's under the waves.
    const coast = shore.mirrored.filter((m) => hidden.includes(m));
    for (const m of coast) m.visible = true;
    const mirrored = [...boats.map(({ mesh, x, z }) => ({ mesh, level: waveAt(x, z, time).y })), ...coast.map((mesh) => ({ mesh, level: shore.level(mesh, time) }))];
    paper.uFlip.value = -1;
    const before = mirrored.map(({ mesh, level }) => {
      mesh.updateMatrix();
      const kept = mesh.matrix.clone();
      flip.makeScale(1, -1, 1).setPosition(0, 2 * level, 0);
      mesh.matrixAutoUpdate = false;
      mesh.matrix.copy(upright.multiplyMatrices(flip, kept));
      mesh.matrixWorldNeedsUpdate = true;
      return kept;
    });
    renderer.setRenderTarget(mirror);
    renderer.setClearColor(0xffffff, 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    mirrored.forEach(({ mesh }, i) => {
      mesh.matrix.copy(before[i]);
      mesh.matrixAutoUpdate = true;
      mesh.matrixWorldNeedsUpdate = true;
    });
    paper.uFlip.value = 1;
    sea.visible = sky.visible = specks.visible = true;
    for (const m of hidden) m.visible = true;
  }

  let disposed = false;
  let planned = false;
  let picked = options.look;
  /** Warming up: every stop is drawn once, out of sight, and the page isn't told. */
  let rehearsing = false;
  let fps = 0;

  /** Keeps things quiet beside the words while a stop holds still, and lets go on the way to the next. */
  function hush(words: number) {
    const { x: w, y: h } = seaUniforms.uScreen.value;
    // From just above the words down. It takes 140 pixels to go fully quiet.
    const below = h * (1 - (words - 16) / canvas.clientHeight) + 140;
    const stop = Math.round(route);
    const off = Math.abs(route - stop);
    const held = stop < 1 || stop >= NIGHT ? 0 : 1 - Math.min(1, Math.max(0, (off - 0.15) / 0.3));
    const list = stop === PROJECTS;
    const left = (stop - FIRST) % 2 === 0;
    // On a phone the words are under the sheet. Otherwise they swap sides from one product to the next.
    if (stop === 1) water.uQuiet.value.set(-1, 1e6, h * 2, held);
    else if (portrait) water.uQuiet.value.set(-1, 1e6, below, held);
    else if (list) water.uQuiet.value.set(w * 0.68, 1e6, -1, held);
    else if (stop > PROJECTS) water.uQuiet.value.set(w * 0.54, 1e6, -1, held);
    else water.uQuiet.value.set(left ? w * 0.5 : -1, left ? 1e6 : w * 0.5, -1, held);
  }

  function draw(dt: number, view = options.view()) {
    renderer.info.reset();
    light.uTime.value = time;
    travel(dt, still ? Math.round(view.route) : view.route);
    hang(view, dt);
    floatCharms(view, dt);
    holdMessage(view);
    escort(still ? 0 : dt, view.seats);
    octopus.mesh.visible = camera.position.y < -30;
    if (octopus.mesh.visible) octopus.step(still ? 0 : dt, lookNow);
    city.dress(Math.abs(route - THEMES) < 0.35 ? picked : options.look);
    city.step(dt, still);
    hush(view.words);
    city.show(camera.position.y);

    const night = mode === 'night';
    const nearSurface = camera.position.y > -9;
    hero.mesh.visible = !night && nearSurface;
    for (const b of fleet) b.mesh.visible = night && nearSurface;
    if (hero.mesh.visible) {
      if (still) {
        hero.x = home.x;
        hero.z = home.z;
        hero.yaw = home.yaw;
      } else {
        const led = hasTarget && route < 0.5;
        sail(hero, led ? target.x : home.x, led ? target.y : home.z, home.yaw, 2.6, dt);
        giveWay(hero, [shore.shoals], dt);
      }
      hero.scale = home.scale;
      burst += dt;
      hero.mesh.material.uniforms.uApart.value = still ? 0 : apart();
      float(hero, dt);
      if (hero.speed > 0.5 && time - lastWake > 0.4) {
        ripple(hero.x - Math.cos(hero.yaw) * 1.8, hero.z + Math.sin(hero.yaw) * 1.8, 0.1 * hero.speed);
        lastWake = time;
      }
    }
    shore.show(camera.position.y > -0.4, night);
    const stirred = nearSurface ? shore.step(time, dt, still) : null;
    if (stirred && dt) ripple(stirred.x, stirred.z, 0.8);
    if (night && nearSurface) {
      const crowd = [...fleet, ...(courier.away ? [courier] : [])];
      const moored = submarine.parts[0].visible ? [submarineRoom(submarine.at.x, submarine.at.z, surfacedAt(portrait).size)] : [];
      if (!still) for (const b of crowd) giveWay(b, [...moored, ...crowd.filter((o) => o !== b).map((o) => boatRoom(o.x, o.z, o.yaw, o.scale))], dt);
      for (const b of fleet) {
        if (still) {
          b.x = b.berth.x;
          b.z = b.berth.y;
        } else if (route > NIGHT - 0.25) {
          sail(b, b.berth.x, b.berth.y, RIDING, 4.5, dt);
        }
        float(b, dt);
      }
    }
    courier.mesh.visible = night && nearSurface && (courier.away || rehearsing);
    if (courier.mesh.visible) {
      if (courier.away) sail(courier, -4, -90, Math.PI / 2, 5.5, dt);
      float(courier, dt);
      if (courier.away && time - lastWake > 0.35 && courier.z > -30) {
        ripple(courier.x - Math.cos(courier.yaw) * 1.6, courier.z + Math.sin(courier.yaw) * 1.6, 0.34);
        lastWake = time;
      }
      if (courier.z < -84) courier.away = false;
    }

    if (!night && nearSurface) life.roam(time, portrait, camera.aspect, poses[0], [hero], greeting);
    life.show(camera.position.y, night, route);
    const { balls, walls } = obstacles();
    life.flee(still ? 0 : dt, time, camera.position, scare, balls, walls);
    if (dt && !night && nearSurface) for (const [x, z] of life.splashes(time - dt, time)) ripple(x, z, 0.3);
    sea.visible = nearSurface;
    if (nearSurface) {
      const afloat: Vessel[] = night ? (courier.mesh.visible ? [...fleet, courier] : fleet) : [hero];
      afloat.forEach((b, i) => seaUniforms.uBoats.value[i].set(b.x, b.z, b.yaw, b.scale));
      seaUniforms.uBoatCount.value = afloat.length;
      // Every other frame will do while the view holds still: the ripples hide the difference.
      const turned = !seenFrom.equals(camera.matrixWorld);
      seenFrom.copy(camera.matrixWorld);
      odd = !odd;
      if (odd || turned || stale || !dt) drawMirror(afloat);
      stale = false;
    }
    renderer.render(scene, camera);

    if (night && nearSurface) {
      const { clientWidth: w, clientHeight: h } = canvas;
      options.onLabels(
        fleet.map((b) => {
          spot.set(b.x, b.mesh.position.y + 2.45 * b.scale, b.z).project(camera);
          return { x: ((spot.x + 1) / 2) * w, y: ((1 - spot.y) / 2) * h, away: spot.z };
        }),
      );
    }
  }

  const meter = createFrameMeter((now) => {
    fps = now;
    // Slow machine: draw fewer pixels before dropping frames. And go back up as soon as there's room.
    const sharp = sharpness[zone];
    if (fps < 42 && sharp > COARSE) {
      most[zone] = Math.max(COARSE, sharp * 0.86);
      sharpness[zone] = most[zone];
    } else if (fps > 57 && sharp < most[zone]) {
      sharpness[zone] = Math.min(most[zone], sharp * 1.15);
    }
  });

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    meter.tick(now);
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    time += dt;
    const here = camera.position.y > -1 ? 'above' : 'under';
    if (here !== zone) {
      zone = here;
      meter.reset();
    }
    // One busy stop shouldn't leave the rest of them blurred.
    if (Math.round(route) !== judged) {
      judged = Math.round(route);
      most[zone] = SHARP;
      meter.reset();
    }
    if (Math.abs(density - sharpness[zone]) > 0.01) {
      density = sharpness[zone];
      resize();
    }
    draw(dt);
  }

  let running = false;
  function start() {
    running = true;
    cancelAnimationFrame(frame);
    if (still || document.hidden) return draw(0);
    last = 0;
    meter.reset();
    frame = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(frame);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(density);
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(seaUniforms.uScreen.value);
    stale = true;
    mirror.setSize(Math.ceil(seaUniforms.uScreen.value.x / 2), Math.ceil(seaUniforms.uScreen.value.y / 2));
    camera.aspect = w / h;
    portrait = camera.aspect < 0.9;
    camera.updateProjectionMatrix();
    specks.material.uniforms.uPixels.value = seaUniforms.uScreen.value.y;
    place();
    setLight(mode);
    if (still && running) draw(0);
  }

  const onVisibility = () => running && start();
  document.addEventListener('visibilitychange', onVisibility);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  hero.x = home.x;
  hero.z = home.z;
  hero.yaw = home.yaw;

  /** Waits for the graphics card to finish what it has been given, without holding up the page. */
  async function settled() {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    for (let waited = 0; fence && waited < 300; waited++) {
      await rest();
      if (disposed || gl.isContextLost()) return;
      const state = gl.clientWaitSync(fence, 0, 0);
      if (state === gl.ALREADY_SIGNALED || state === gl.CONDITION_SATISFIED) break;
    }
    gl.deleteSync(fence);
  }
  const rest = () => new Promise<void>((done) => setTimeout(done, 8));

  /**
   * Does the slow things before anyone is looking: compiles every shader, fetches the pictures,
   * then draws each stop once so nothing is left to stutter on the way down.
   */
  async function warm(report: Report) {
    const parts: (Mesh | Points)[] = [];
    scene.traverse((part) => void ((part instanceof Mesh || part instanceof Points) && parts.push(part)));
    const pictures = sheets.map((_, i) => hangPrint(i).then(() => report('prints', sheets.filter((s) => s.uniforms.uPrinted.value).length, sheets.length)));
    // Boats are drawn twice, once for their reflection, and that takes its own program.
    renderer.setRenderTarget(mirror);
    renderer.compile(hero.mesh, camera, scene);
    renderer.setRenderTarget(null);
    for (const part of parts) {
      renderer.compile(part, camera, scene);
      await rest();
      if (disposed) return;
    }
    const programs = (renderer.info.programs ?? []) as unknown as { isReady(): boolean }[];
    for (let ready = -1; ready < programs.length; ) {
      ready = programs.filter((p) => p.isReady()).length;
      report('shaders', ready, programs.length);
      await rest();
      if (disposed) return;
    }
    // Pictures can also arrive late, so they don't hold the door for long.
    await Promise.race([Promise.all(pictures), new Promise((done) => setTimeout(done, 5000))]);
    if (disposed) return;
    const { sheets: box, charms: things, letter: page, seats } = options.view();
    rehearsing = true;
    for (let stop = NIGHT; stop >= 0; stop--) {
      route = -1;
      draw(0, { route: stop, words: 0, seats, sheets: box.map((s, i) => ({ ...s, approach: i + FIRST === stop ? 0 : 1 })), charms: things.map((c) => ({ ...c, approach: stop === 1 ? 0 : 1 })), letter: { ...page, approach: stop === MESSAGE ? 0 : 1 } });
      await settled();
      if (disposed) return;
      report('dive', NIGHT - stop + 1, NIGHT + 1);
    }
    rehearsing = false;
    route = -1;
    where = '';
    draw(0);
  }

  return {
    warm,
    start,
    stop,
    /** Where the boat is on screen, for the loader to land its own boat on. */
    berth() {
      const { clientWidth: w, clientHeight: h } = canvas;
      spot.copy(hero.mesh.position).project(camera);
      const away = camera.position.distanceTo(hero.mesh.position);
      return { x: ((spot.x + 1) / 2) * w, y: ((1 - spot.y) / 2) * h, metre: (h / (2 * away * Math.tan((camera.fov * Math.PI) / 360))) * hero.scale, yaw: hero.yaw, afloat: route < 0.5 };
    },
    /** The boat has just been set down on the water. */
    land() {
      if (still) return;
      ripple(hero.x, hero.z, 0.75);
      ripple(hero.x + 0.8, hero.z + 0.3, 0.4);
    },
    /** Puts a different picture on a sheet. The old one soaks away. */
    async reprint(i: number, url: string) {
      const s = sheets[i];
      if (s.image === url) return;
      s.image = url;
      const texture = await print(url).catch(() => null);
      if (!texture || disposed || s.image !== url) return;
      if (s.soaking || !s.uniforms.uPrinted.value) s.uniforms.uPrint.value = s.uniforms.uNext.value ?? texture;
      s.uniforms.uPrinted.value = 1;
      s.uniforms.uNext.value = texture;
      s.uniforms.uSoak.value = 0;
      s.asked = s.soaking = true;
      if (still && running) draw(0);
    },
    /** Lights the city in another theme, for as long as the section about themes is in view. */
    dress(look: Look) {
      picked = look;
      if (still && running) draw(0);
    },
    /** A question has been opened, or closed with -1. */
    answer(question: number) {
      octopus.answer(question);
      if (still && running) draw(0);
    },
    /** Shows the scene as the drawing it was built from. */
    blueprint(on: boolean) {
      planned = on;
      if (still && running) draw(0);
    },
    /** A letter has been sent: one more boat puts out to sea. */
    send() {
      Object.assign(courier, { x: portrait ? -0.6 : -2.4, z: portrait ? 11 : 9, yaw: Math.PI / 2, speed: 1.5, away: true });
      courier.mesh.quaternion.identity();
    },
    /** Runs ahead by some seconds at once, so the checks don't have to wait for everything to settle. */
    skip(seconds: number) {
      for (let left = still ? 0 : seconds; left > 0; left -= 0.05) {
        time += 0.05;
        draw(0.05);
      }
    },
    /** The submarine's outline on screen, in pixels, for the checks. */
    outline() {
      if (!submarine.parts[0].visible) return null;
      const { clientWidth: w, clientHeight: h } = canvas;
      const size = submarine.parts[0].scale.x;
      const metre = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
      spot.copy(submarine.at).project(camera);
      const away = camera.position.distanceTo(submarine.at);
      const unit = (size * metre) / away;
      const [x, y] = [((spot.x + 1) / 2) * w, ((1 - spot.y) / 2) * h];
      return { left: x - 1.25 * unit, right: x + 1.25 * unit, top: y - 1.1 * unit, bottom: y + 0.65 * unit };
    },
    /** What the instruments show. All of it is measured, none of it is made up. */
    readings() {
      const { x, y, z } = camera.position;
      const yaw = camera.rotation.y;
      const found = life.schools(time);
      if (octopus.mesh.visible) found.push({ name: octopus.mesh.name, ...octopus.centre });
      const near = found.map((s) => {
        const [dx, dy, dz] = [s.x - x, s.y - y, s.z - z];
        // Turned so that straight ahead is up on the scope.
        return { name: s.name, across: dx * Math.cos(yaw) - dz * Math.sin(yaw), ahead: -dx * Math.sin(yaw) - dz * Math.cos(yaw), distance: Math.hypot(dx, dy, dz) };
      });
      near.sort((a, b) => a.distance - b.distance);
      return { depth: Math.max(0, -y), near };
    },
    stats() {
      const { render, programs } = renderer.info;
      return { triangles: render.triangles, calls: render.calls, programs: programs?.length ?? 0, fps: still ? 0 : fps, width: canvas.width, height: canvas.height, animals: life.heads + shore.heads + 1, towers: city.towers };
    },
    /** The page moved. While animating, the loop picks that up by itself. */
    moved() {
      if (still && running) draw(0);
    },
    /** Pointer position on the canvas, from -1 to 1 on both axes. */
    steer(x: number, y: number, splash: boolean) {
      if (still) return;
      look.set(x, y);
      hasTarget = true;
      spot.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
      if (route > 0.5) {
        if (!splash) return;
        if (submarine.parts[0].visible && off(submarine.at, x, y) < 0.2) submarine.tumble();
        if (where !== 'under') return;
        if (octopus.mesh.visible && off(octopus.centre, x, y) < 0.3) octopus.startle();
        scare.w = 2.6;
        spot.multiplyScalar(5).add(camera.position);
        puff.material.uniforms.uPuff.value.set(spot.x, spot.y, spot.z, 0);
        return;
      }
      if (splash && shore.seal.mesh.visible && off(shore.seal.middle(), x, y) < 0.16) shore.seal.greet();
      // Hit the boat and it comes apart, then folds itself back.
      up.copy(hero.mesh.position).sub(camera.position);
      up.y += 0.8 * hero.scale;
      const reachOf = up.dot(spot);
      if (splash && burst > 2.2 && up.addScaledVector(spot, -reachOf).length() < 2.1 * hero.scale) burst = 0;
      if (spot.y > -0.02) spot.y = -0.02;
      spot.multiplyScalar(-camera.position.y / spot.y).add(camera.position);
      if (splash) ripple(spot.x, spot.z, 0.45);
      const reach = portrait ? 2.6 : camera.aspect * 3.4;
      target.set(Math.max(-reach, Math.min(reach, spot.x)), Math.max(-8, Math.min(portrait ? 5 : 1.5, spot.z)));
    },
    release() {
      hasTarget = false;
      look.set(0, 0);
    },
    setStill(next: boolean) {
      still = next;
      if (running) start();
      else draw(0);
    },
    dispose() {
      disposed = true;
      stop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      sea.geometry.dispose();
      sea.material.dispose();
      sky.geometry.dispose();
      sky.material.dispose();
      mirror.dispose();
      boatGeometry.dispose();
      for (const v of [hero, courier, ...fleet]) v.mesh.material.dispose();
      for (const mesh of [specks, puff, ...charms.map((c) => c.mesh), ...sheets.flatMap((s) => [s.mesh, s.tokens])]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      life.dispose();
      city.dispose();
      submarine.dispose();
      octopus.dispose();
      flask.dispose();
      shore.dispose();
      for (const made of printed.values()) made.then((texture) => texture.dispose(), () => {});
      renderer.dispose();
    },
  };
}

export type Sea = ReturnType<typeof createSea>;
