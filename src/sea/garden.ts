import { Box3, BufferAttribute, BufferGeometry, DataTexture, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, type IUniform, LinearFilter, Mesh, Quaternion, RedFormat, ShaderMaterial, Sphere, Vector3, Vector4 } from 'three';
import { clamp, type Dice, dice, type Mould, type P, unit } from './clay';
import type { Delivery } from './grower';
import { grow, HEADS, MOULD_NAMES, type MouldName, onHead } from './grown';
import { COMMON, LIGHT } from './kit';
import { DEN, SAND, seabed } from './sand';
import { embossed } from './skins';

/** One thing that grows: where its foot is, how big it is, and which way is up for it. */
export interface Root {
  at: P;
  size: number;
  /** Turned round itself, and leaning this way instead of straight up. */
  turn?: number;
  up?: P;
}

const vertex = /* glsl */ `
attribute vec4 tint; // colour as on a screen, then how open the place is
attribute vec4 feel; // how far the current takes it, how much light comes through, whether it's shy, and what it's made of
attribute vec4 root; // its foot, and its size
attribute vec4 turn;
uniform vec4 uScare; // where the pointer looks, and how much it matters
varying vec3 vWorld, vBody, vTint, vNormal;
varying vec4 vFeel; // shade, thinness, stuff, and a number of its own
${COMMON}
vec3 turned(vec3 p) { return p + 2.0 * cross(turn.xyz, cross(turn.xyz, p) + turn.w * p); }
void main() {
  vec3 p = position;
  // Worms are gone before you've seen them move.
  vec3 to = root.xyz - uEye;
  float beside = length(to - uScare.xyz * dot(to, uScare.xyz));
  p *= 1.0 - feel.z * 0.97 * smoothstep(1.1, 0.5, beside) * clamp(uScare.w, 0.0, 1.0);
  vec3 at = turned(p) * root.w;
  float own = fract(dot(root.xyz, vec3(0.73, 1.31, 2.17)));
  // The whole reef leans with the same slow current, one thing after another, and fine tips tremble in it.
  vec2 push = current(root.xz + at.xz * 0.6 + at.y * 0.35);
  float swing = feel.x * root.w * 0.26 * (1.0 - 0.75 * smoothstep(3.0, 12.0, root.w));
  at.xz += push * swing;
  at.xz += vec2(sin(uTime * 1.9 + position.x * 31.0 + own * 40.0), cos(uTime * 1.6 + position.z * 29.0 + own * 30.0)) * feel.x * feel.x * root.w * 0.022;
  at.y -= dot(push, push) * swing * 0.12;
  vWorld = root.xyz + at;
  vBody = position + own * 7.0;
  vNormal = turned(normal);
  // No two have quite the same colour.
  vec3 c = pow(tint.rgb, vec3(2.2));
  float grey = dot(c, vec3(0.3, 0.6, 0.1));
  c = mix(vec3(grey), c, 0.86 + 0.34 * fract(own * 7.7)) * (0.82 + 0.36 * fract(own * 13.1));
  vTint = c * (1.0 + (fract(own * 29.0) - 0.5) * vec3(0.3, 0.0, -0.3));
  vFeel = vec4(tint.a, feel.y, floor(feel.w * 15.94 + 0.3), own);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;

const fragment = /* glsl */ `
varying vec3 vWorld, vBody, vTint, vNormal;
varying vec4 vFeel;
${LIGHT}
${embossed}
/** A cell pattern: how near the middle of the nearest dot this is, 0 to 1. */
float dots(vec3 p) {
  vec3 i = floor(p), f = fract(p) - 0.5;
  vec2 o = textureLod(uGrain, (i.xy + i.z * vec2(37.0, 17.0) + 0.5) / 256.0, 0.0).xy - 0.5;
  return 1.0 - smoothstep(0.1, 0.5, length(f - vec3(o, o.x * o.y * 2.0) * 0.55));
}
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  look /= dist;
  vec3 n = normalize(vNormal);
  float slim = length(fwidth(vBody));
  if (dot(n, look) > 0.0) n = -n;
  float stuff = vFeel.z;
  vec3 c = vTint;
  float high = 0.0, gloss = 0.05, shade = vFeel.x;
  vec3 b = vBody;
  #ifdef PLAIN
    // Two noises for everything, each as fine as the skin asks for. Built-in graphics work out every branch for every pixel.
    bool rock = stuff < 0.5, groovy = stuff > 1.5 && stuff < 2.5;
    float big = noise3(b * (rock ? 3.6 : groovy ? 8.0 : 24.0)), tiny = noise(vec2(b.x + b.z * 0.7, b.y + b.z * 0.4) * (rock ? 23.0 : 60.0));
    float ridge = groovy ? 0.5 + 0.5 * sin(big * 46.0) : tiny;
    c *= rock ? 0.55 + 0.8 * tiny : groovy ? 0.55 + 0.6 * ridge : stuff > 2.5 && stuff < 3.5 ? 1.0 : 0.72 + 0.5 * tiny;
    if (rock) {
      c = mix(c, vec3(0.42, 0.12, 0.21), smoothstep(0.55, 0.62, big + (tiny - 0.5) * 0.2) * 0.6);
      c = mix(c, vec3(0.16, 0.20, 0.05) * (0.5 + tiny), smoothstep(0.5, 0.3, big) * smoothstep(-0.2, 0.6, n.y) * 0.8);
    }
    gloss = stuff > 2.5 && stuff < 3.5 ? 0.35 : 0.05;
  #else
  if (stuff < 0.5) {
    // Old reef. Pink crusts, sponge and turf have each taken their patch of it.
    float broad = noise3(b * 2.9) * 0.5 + noise3(b * 7.3) * 0.3 + noise3(b * 16.0 + 3.0) * 0.2;
    float fine = noise3(b * 19.0), grit = noise3(b * 47.0);
    c *= 0.6 + 0.7 * fine;
    c = mix(c, vec3(0.46, 0.13, 0.23) * (0.7 + 0.6 * fine), smoothstep(0.57, 0.62, broad + (fine - 0.5) * 0.2) * (0.35 + 0.5 * grit));
    c = mix(c, vec3(0.52, 0.22, 0.05) * (0.5 + grit), smoothstep(0.62, 0.7, noise3(b * 4.7 + 31.0) * 0.75 + fine * 0.25) * 0.8);
    c = mix(c, vec3(0.16, 0.20, 0.05) * (0.5 + grit), smoothstep(0.5, 0.75, noise3(b * 3.1 + 70.0) * 0.7 + n.y * 0.25) * 0.8);
    c = mix(c, vec3(0.50, 0.40, 0.44) * (0.6 + 0.7 * grit), smoothstep(0.63, 0.7, noise3(b * 6.1 + 11.0) * 0.75 + grit * 0.25) * 0.6);
    high = broad * 0.05 + fine * 0.028 + grit * 0.009;
  } else if (stuff < 1.5) {
    // Every cup of the coral is a small, raised ring.
    float cup = dots(b * 46.0);
    c *= 0.74 + 0.55 * cup;
    high = cup * 0.008;
  } else if (stuff < 2.5) {
    // Grooves that wind about each other and never cross.
    float wind = noise3(b * 7.0) * 6.0 + noise3(b * 17.0 + 5.0) * 2.2;
    float ridge = mix(0.6, 0.5 + 0.5 * sin(wind * 6.3), 1.0 - smoothstep(0.02, 0.07, slim));
    c = mix(c * vec3(0.5, 0.56, 0.5), c * 1.12, smoothstep(0.1, 0.62, ridge)) * (0.8 + 0.4 * noise3(b * 3.0 + 9.0));
    shade *= 0.62 + 0.38 * ridge;
    high = ridge * 0.012;
  } else if (stuff < 3.5) gloss = 0.35;
  else if (stuff < 4.5) c *= 0.75 + 0.5 * noise3(b * 60.0);
  else if (stuff < 5.5) {
    float pore = noise3(b * 21.0) * 0.6 + noise3(b * 55.0) * 0.4;
    c *= 0.55 + 0.8 * smoothstep(0.25, 0.6, pore);
    high = pore * 0.02;
  } else if (stuff < 6.5) {
    // The mantle of a clam: rows of eyes and a sheen that's made by crystals, not colour.
    float spot = dots(b * 17.0);
    c = mix(c, vec3(0.02, 0.03, 0.10), spot * 0.7);
    c += vec3(0.02, 0.22, 0.34) * pow(max(0.0, 1.0 - abs(dot(n, look))), 2.0);
    gloss = 0.5;
  } else if (stuff < 7.5) {
    c *= 0.8 + 0.35 * noise(vec2(b.x * 260.0 + b.z * 190.0, b.y * 40.0));
    gloss = 0.25;
  } else {
    c *= 0.7 + 0.5 * noise3(b * 24.0);
    high = noise3(b * 24.0) * 0.02;
  }
  n = embossed(n, vWorld, high, 1.0 - smoothstep(0.01, 0.06, slim));
  c = gouache(c, b, 3.4);
  #endif
  vec3 seen = lit(c, n, shade, vFeel.y, vWorld);
  // Living things down here keep a little light of their own.
  vec3 glow = vTint * vFeel.y * 0.012 * smoothstep(-20.0, -40.0, vWorld.y);
  seen += wet(n, look, gloss, vWorld);
  float line = max(ruled(b.y, 0.08) * 0.8, smoothstep(0.55, 0.9, 1.0 - abs(dot(n, look))));
  gl_FragColor = sea(seen, glow, vWorld, line * exp(-dist * 0.04));
  #include <colorspace_fragment>
}`;

const UP = new Vector3(0, 1, 0);
/** From this share of its distance, a thing counts as big. */
const NEAR = 0.066;

/** Everything that grows, in one material. The shapes arrive a little after the scene does, from a worker where there is one. */
export function createGarden(shared: Record<string, IUniform>, levels: readonly [near: number, far: number], share = 1) {
  const material = new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: shared, side: DoubleSide });
  /** Every shape, near and far: the same one with more and with fewer corners. */
  const moulds = new Map<string, BufferGeometry>();
  const waiting: { key: string; mesh: Mesh<InstancedBufferGeometry, ShaderMaterial> }[] = [];
  let worker: Worker | null = null;
  let disposed = false;

  function dress(key: string, mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>) {
    const mould = moulds.get(key);
    if (!mould) return false;
    for (const what of ['position', 'normal', 'tint', 'feel']) mesh.geometry.setAttribute(what, mould.getAttribute(what));
    mesh.geometry.setIndex(mould.index);
    return true;
  }
  function arrived(key: string, { position, normal, tint, feel, index }: Mould) {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(position, 3));
    g.setAttribute('normal', new BufferAttribute(normal, 4, true));
    g.setAttribute('tint', new BufferAttribute(tint, 4, true));
    g.setAttribute('feel', new BufferAttribute(feel, 4, true));
    g.setIndex(new BufferAttribute(index, 1));
    moulds.set(key, g);
    for (const w of waiting) if (w.key === key) dress(key, w.mesh);
  }

  const begin = () => new Promise<void>((done) => {
    const here = async () => {
      for (const name of MOULD_NAMES) {
        for (const [level, fine] of levels.entries()) {
          if (disposed) return;
          if (!moulds.has(name + level)) arrived(name + level, grow(name, fine));
          await new Promise((ok) => setTimeout(ok, 0));
        }
      }
      done();
    };
    try {
      worker = new Worker(new URL('./grower.ts', import.meta.url), { type: 'module' });
      worker.onerror = () => void here();
      worker.onmessage = ({ data: { name, level, mould } }: MessageEvent<Delivery>) => {
        arrived(name + level, mould);
        if (moulds.size < MOULD_NAMES.length * levels.length) return;
        worker?.terminate();
        done();
      };
      worker.postMessage(levels);
    } catch {
      void here();
    }
  });

  const planted: Mesh<InstancedBufferGeometry, ShaderMaterial>[] = [];
  /** Plants one mould many times over. Level 0 is for near by. */
  function plant(name: MouldName, roots: readonly Root[], level = 1) {
    const geometry = new InstancedBufferGeometry();
    geometry.instanceCount = roots.length;
    // Nearest first, so that what's in front hides what's behind before it's painted.
    const sorted = [...roots].sort((a, b) => b.at[2] - a.at[2]);
    const [places, turns] = [new Float32Array(roots.length * 4), new Float32Array(roots.length * 4)];
    const [lean, round, way] = [new Quaternion(), new Quaternion(), new Vector3()];
    sorted.forEach(({ at, size, turn = at[0] * 7.3 + at[2] * 3.1, up }, i) => {
      places.set([...at, size], i * 4);
      if (up) lean.setFromUnitVectors(UP, way.set(...up).normalize());
      else lean.identity();
      lean.multiply(round.setFromAxisAngle(UP, turn)).toArray(turns, i * 4);
    });
    geometry.setAttribute('root', new InstancedBufferAttribute(places, 4));
    geometry.setAttribute('turn', new InstancedBufferAttribute(turns, 4));
    // Something to draw until the real shape is there: nothing.
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(9), 3));
    const mesh = new Mesh(geometry, material);
    // All of it in one ball, so that none of it is drawn while it's out of the picture.
    const box = new Box3().setFromPoints(roots.map(({ at }) => way.clone().set(...at)));
    geometry.boundingSphere = box.getBoundingSphere(new Sphere());
    geometry.boundingSphere.radius += Math.max(...roots.map(({ size }) => size)) * 1.3;
    mesh.renderOrder = 0.2;
    mesh.name = name;
    if (!dress(name + level, mesh)) waiting.push({ key: name + level, mesh });
    planted.push(mesh);
    return mesh;
  }
  let ready: Promise<void> | null = null;
  return {
    /** How much of everything there's room for, from 0 to 1. */
    share,
    /** Starts the growing, and says when it's all there. */
    start: () => (ready ??= begin()),
    plant,
    /** Plants a whole list. What looks big from where the camera stops gets the finer shape. */
    bed(list: Bed, views: readonly { x: number; z: number }[]) {
      const big = ({ at, size }: Root) => views.some((v) => size / Math.hypot(at[0] - v.x, at[2] - v.z) > NEAR);
      return (Object.keys(list) as MouldName[]).flatMap((name) => [list[name]!.filter(big), list[name]!.filter((r) => !big(r))].flatMap((roots, level) => (roots.length ? [plant(name, roots, level)] : [])));
    },
    dispose() {
      disposed = true;
      worker?.terminate();
      for (const g of moulds.values()) g.dispose();
      for (const mesh of planted) mesh.geometry.dispose();
      material.dispose();
    },
  };
}
export type Garden = ReturnType<typeof createGarden>;
export type Bed = Partial<Record<MouldName, Root[]>>;
/** A round patch of sand with something standing on it, and how dark that makes it. */
export interface Foot {
  x: number;
  z: number;
  r: number;
  dark: number;
}

/** The heads of reef round the octopus: where each stands, how big it is, and which one. The nearest is the one the lamp finds first. */
const REEF: readonly (readonly [x: number, z: number, size: number, which: keyof typeof HEADS])[] = [
  [-0.9, 1.0, 2.5, 'headA'],
  [-4.4, -2.4, 2.3, 'headB'],
  [1.6, -4.4, 3.6, 'headC'],
  [-9.6, -1.6, 2.1, 'headC'],
  [-13.6, 1.2, 2.4, 'headA'],
  [6.0, -0.4, 3.0, 'headB'],
  [-7.4, -7.6, 3.2, 'headA'],
  [10.5, -6.0, 3.6, 'headC'],
];

/** The anemone the clownfish live in. */
export const HOST = { x: -7.4, z: 3.9, size: 1.25 };

/**
 * The reef by the questions. Nothing is scattered evenly: every head carries a crowd of its own, tall things on top, fans on the side the
 * current comes from, and bare sand in between, where the octopus has its den.
 */
export function plantReef(share: number) {
  const { x, z, size } = HOST;
  const made = planting(share, dice(20270102), REEF, [{ x: DEN.x, z: DEN.z, r: DEN.room }, { x, z, r: 0.6 }], [-14, 11, -10, 4.5], 1);
  (made.bed.anemoneA ??= []).push({ at: [x, seabed(x, z) - 0.04, z], size });
  made.feet.push({ x, z, r: 0.7, dark: 0.6 });
  return made;
}

/** A smaller garden round the clear ground where a project's model stands. */
export function plantPatch(x: number, z: number, share: number) {
  const heads = [
    [-7.5, -3.5, 2.4, 'headB'],
    [7.8, -4.6, 2.9, 'headA'],
    [-2.2, -9.4, 3.3, 'headC'],
  ] as const;
  return planting(share, dice(Math.round(x * 31 + 977)), heads.map(([a, b, size, which]) => [x + a, z + b, size, which] as const), [{ x, z, r: 4.6 }], [x - 12, x + 12, z - 11, z + 3], 0.5);
}

type Head = (typeof REEF)[number];
function planting(share: number, r: Dice, heads: readonly Head[], clear: readonly { x: number; z: number; r: number }[], area: readonly [left: number, right: number, back: number, front: number], much: number) {
  const bed: Bed = {};
  const feet: Foot[] = [];
  const put = (name: MouldName, root: Root) => void (bed[name] ??= []).push(root);
  const pick = <T>(from: readonly T[]) => from[Math.floor(r() * from.length)];
  const stood = [...clear];
  const TALL = ['staghornA', 'staghornB', 'staghornC', 'tableA', 'tableB', 'platesA'] as const;
  const SOFT = ['softA', 'softB', 'softC', 'starA', 'starB', 'anemoneA', 'anemoneB'] as const;
  const FANS = ['fanA', 'fanB', 'fanC'] as const;
  const LOW = ['brainA', 'brainB', 'spongeA', 'spongeB'] as const;

  heads.forEach(([x, z, size, which], h) => {
    if (share < 0.6 && h > 5) return;
    const turn = r() * 6.28;
    const foot = Math.min(seabed(x, z), seabed(x + size * 0.5, z), seabed(x - size * 0.5, z), seabed(x, z + size * 0.5));
    put(which, { at: [x, foot - 0.06 * size, z], size, turn });
    stood.push({ x, z, r: size * 0.95 });
    feet.push({ x, z, r: size * 1.15, dark: 0.75 });
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    /** A place on this head, in the direction asked for, with what's already there kept clear of. */
    const spots: { p: P; r: number }[] = [];
    const sit = (names: readonly MouldName[], count: number, big: [number, number], high: [number, number], lean: number, room: number, front = false) => {
      for (let i = 0; i < Math.round(count * share); i++) {
        for (let go = 0; go < 14; go++) {
          // Most of it on the side that's seen.
          const a = front || r() < 0.72 ? Math.PI / 2 + r.loose() * 1.5 : r() * 6.28;
          const y = r.between(...high);
          const flat = Math.sqrt(1 - y * y);
          const d: P = [Math.cos(a) * flat, y, Math.sin(a) * flat];
          // Into the head's own directions and back.
          const own: P = [d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c];
          const q = onHead(HEADS[which], own);
          const p: P = [x + (q[0] * c + q[2] * s) * size, foot - 0.06 * size + q[1] * size, z + (-q[0] * s + q[2] * c) * size];
          const sized = r.between(...big) * (0.75 + size * 0.1);
          if (clear.some((o) => Math.hypot(p[0] - o.x, p[2] - o.z) < o.r + 0.3 * sized)) continue;
          if (p[1] < seabed(p[0], p[2]) - 0.05 || spots.some((o) => Math.hypot(o.p[0] - p[0], o.p[1] - p[1], o.p[2] - p[2]) < o.r + sized * room)) continue;
          const up = unit([d[0] * lean, d[1] * lean + 1 - lean + 0.15, d[2] * lean]);
          put(pick(names), { at: [p[0] - up[0] * 0.05 * sized, p[1] - 0.04 * sized, p[2] - up[2] * 0.05 * sized], size: sized, turn: names === FANS ? r.loose() * 0.5 : r() * 6.28, up });
          spots.push({ p, r: sized * room });
          break;
        }
      }
    };
    sit(FANS, 3, [1.0, 1.5], [0.15, 0.7], 0.55, 0.3);
    sit(TALL, 5, [0.7, 1.15], [0.45, 0.98], 0.4, 0.4);
    sit(SOFT, 9, [0.42, 0.8], [0.0, 0.9], 0.7, 0.24, true);
    sit(LOW, 6, [0.35, 0.7], [0.1, 0.95], 0.75, 0.3);
    sit(SOFT, 8, [0.25, 0.45], [-0.15, 0.7], 0.85, 0.2, true);
    sit(['wormA', 'wormB'], 12, [0.07, 0.12], [0.1, 0.9], 0.9, 0.3, true);
    sit(['shrimp'], 3, [0.14, 0.2], [0.25, 0.85], 0.8, 0.5, true);
  });

  // On the sand: thickets, lone boulders, clams and stars, each in the first free place.
  const settle = (names: readonly MouldName[], count: number, big: [number, number], foot: number, dark: number) => {
    for (let i = 0; i < Math.round(count * share * much); i++) {
      const size = r.between(...big);
      for (let go = 0; go < 40; go++) {
        const [x, z] = [r.between(area[0], area[1]), r.between(area[2], area[3])];
        if (stood.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + foot * size)) continue;
        put(pick(names), { at: [x, seabed(x, z) - 0.03 * size, z], size });
        stood.push({ x, z, r: foot * size });
        feet.push({ x, z, r: foot * size * 1.25, dark });
        break;
      }
    }
  };
  settle(['clamA', 'clamB'], 5, [0.7, 1.0], 0.5, 0.6);
  settle(['brainA', 'brainB'], 7, [0.8, 1.5], 0.6, 0.7);
  settle(['staghornA', 'staghornB', 'staghornC'], 9, [1.0, 1.7], 0.55, 0.5);
  settle(['tableA', 'tableB'], 4, [1.3, 2.0], 0.8, 0.55);
  settle(['spongeA', 'spongeB', 'platesA'], 7, [0.7, 1.2], 0.5, 0.6);
  settle(['anemoneA', 'anemoneB', 'softA', 'softB'], 9, [0.5, 0.95], 0.5, 0.5);
  settle(['seaStar'], 8, [0.35, 0.55], 0.5, 0.4);
  return { bed, stood, feet };
}

/** The shade under everything on the sand, as a small picture seen from above. Without it, things look pasted on. */
export function createShade() {
  const [w, h] = [1024, 512];
  const [left, back] = [-SAND.wide / 2, SAND.z - SAND.deep / 2];
  const data = new Uint8Array(w * h).fill(255);
  const texture = new DataTexture(data, w, h, RedFormat);
  texture.minFilter = texture.magFilter = LinearFilter;
  const add = (feet: readonly Foot[]) => {
    for (const { x, z, r, dark } of feet) {
      const [cx, cz] = [((x - left) / SAND.wide) * w, ((z - back) / SAND.deep) * h];
      const [rx, rz] = [(r / SAND.wide) * w * 1.35, (r / SAND.deep) * h * 1.35];
      for (let j = Math.max(0, Math.floor(cz - rz)); j <= Math.min(h - 1, cz + rz); j++) {
        for (let i = Math.max(0, Math.floor(cx - rx)); i <= Math.min(w - 1, cx + rx); i++) {
          const k = clamp((1 - Math.hypot((i - cx) / rx, (j - cz) / rz)) / 0.55);
          data[j * w + i] *= 1 - dark * k * k * (3 - 2 * k);
        }
      }
    }
    texture.needsUpdate = true;
  };
  return { add, uniforms: { uFeet: { value: texture }, uFeetAt: { value: new Vector4(left, back, 1 / SAND.wide, 1 / SAND.deep) } }, dispose: () => texture.dispose() };
}
export type Shade = ReturnType<typeof createShade>;
