import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  Vector2,
  Vector3,
  Vector4,
  type IUniform,
  type Scene,
  ShaderMaterial,
} from 'three';
import * as shapes from './creatures';
import {
  animalFragment,
  animalVertex,
  bedFragment,
  bedVertex,
  FISH,
  FLAP,
  jellyFragment,
  jellyVertex,
  LEAP,
  plantVertex,
  WHALE,
} from './life-shaders';
import { barycentric } from './bary';
import { type Box, type Leap, leapAt } from './open-water';
import { DEN, SAND, seabed } from './sand';
import { type Ball, createShy, keepApart, keepOut, type School, type Wall } from './shy';
import { HIDE, type Hide, rounded } from './skins';
import type { Pose } from './journey';
import { type Home, HOMES, placeOf, STOPS } from './stops';

type Uniforms = Record<string, IUniform>;

interface Kind {
  /** What the sonar calls them. */
  name: string;
  shape: Float32Array;
  move: number;
  count: number;
  /** How far apart they keep, in x, y and z. */
  spread: [number, number, number];
  /** Middle of the circle they swim: a place in the air, or the stop they live by. */
  at: [number, number, number] | Home;
  /** How far across it goes, its speed round it, and how far back it goes when that's less. */
  circle: [across: number, speed: number, back?: number];
  swim: [size: number, beat: number, sweep: number];
  skin: string[];
  ink?: string;
  mark?: [stripes: number, strength: number, belly: number, tips: number];
  gaze?: [x: number, y: number, size: number];
  /** What its skin is like. Fish have scales unless it says otherwise. */
  hide?: Hide;
}

/** The water a school swims in: an oval seen from above, and how low and high it goes. */
export interface Range {
  x: number;
  z: number;
  wide: number;
  deep: number;
  low: number;
  high: number;
}

const loose = () => Math.random() + Math.random() - 1;
/** Places in a school, scattered but never bunched up: out of a few tries, the one furthest from everybody else. */
function scattered(count: number, sizes: number[], weigh: number[]) {
  const taken: number[][] = [];
  for (let i = 0; i < count; i++) {
    let best: number[] = [];
    let most = -1;
    for (let go = 0; go < 24; go++) {
      const at = sizes.map((s) => loose() * s);
      const far = Math.min(1e9, ...taken.map((t) => Math.hypot(...t.map((v, k) => (v - at[k]) * weigh[k]))));
      if (far > most) [best, most] = [at, far];
    }
    taken.push(best);
  }
  return taken;
}
const pick = (from: string[], i: number) => new Color(from[i % from.length]);

/** The same shape many times over, each with its own place and colour. */
export function crowd(shape: Float32Array, count: number, name: string, place: (i: number) => number[], tints: string[]) {
  const geometry = new InstancedBufferGeometry();
  geometry.instanceCount = count;
  geometry.setAttribute('position', new BufferAttribute(shape, 3));
  geometry.setAttribute('normal', new BufferAttribute(rounded(shape), 3));
  geometry.setAttribute('bary', barycentric(shape.length / 3));
  const places = Float32Array.from(Array.from({ length: count }, (_, i) => place(i)).flat());
  geometry.setAttribute(name, new InstancedBufferAttribute(places, 4));
  geometry.setAttribute('tint', new InstancedBufferAttribute(Float32Array.from(Array.from({ length: count }, (_, i) => pick(tints, i).toArray()).flat()), 3));
  return geometry;
}

/** The sheet of sand, rolling the way `seabed()` says. */
export function createFloor(shared: Uniforms) {
  const ground = new PlaneGeometry(SAND.wide, SAND.deep, SAND.across, SAND.back).rotateX(-Math.PI / 2).translate(0, 0, SAND.z);
  const heights = ground.getAttribute('position');
  for (let i = 0; i < heights.count; i++) heights.setY(i, seabed(heights.getX(i), heights.getZ(i)));
  ground.computeVertexNormals();
  const floor = new Mesh(ground as BufferGeometry, new ShaderMaterial({ vertexShader: bedVertex, fragmentShader: bedFragment, uniforms: { ...shared, uHide: { value: new Vector4() } } }));
  floor.frustumCulled = false;
  // Nearest first: whatever stands in front of the sand hides it, and hidden sand costs nothing.
  floor.renderOrder = 0.5;
  return floor;
}

/** Plants, rocks and the like, each at [x, y, z, size]. */
export function createPlants(shape: Float32Array, count: number, place: (i: number) => number[], sway: [number, number], skin: string[], shared: Uniforms) {
  const mesh = new Mesh(
    crowd(shape, count, 'root', place, skin),
    new ShaderMaterial({
      vertexShader: plantVertex,
      fragmentShader: animalFragment,
      side: DoubleSide,
      uniforms: {
        ...shared,
        uSway: { value: new Vector2(...sway) },
        uInk: { value: new Color('#ffffff') },
        uMark: { value: new Vector4() },
        uGaze: { value: new Vector3() },
        uAir: { value: 0 },
        uHush: { value: 0.5 },
        uHide: { value: new Vector4(HIDE.growth, 3, 0.8, 0.12) },
      },
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 0.2;
  return mesh;
}

/** Everything alive: what's in the sky, at the surface, at each depth and on the seabed. */
export function createLife(scene: Scene, shared: Uniforms, small: boolean) {
  const many = (n: number) => Math.round(n * (small ? 0.55 : 1));

  /** Whose home is whose, in the order they're made: swimmers first, then jellyfish. */
  const homes: Home[] = [];
  const animals = (k: Kind) => {
    if (!Array.isArray(k.at)) homes.push(k.at);
    // Up and down counts for most: that's the one way they never move past each other.
    const places = scattered(k.count, [0.75, ...k.spread], [k.circle[0] * 0.7, 1.6, 1.6, 1]);
    const geometry = crowd(k.shape, k.count, 'seed', (i) => {
      const along = k.move === LEAP ? i * 0.035 : k.count === 1 ? 0.6 : places[i][0];
      return [along, ...places[i].slice(1)];
    }, k.skin);
    const mesh = new Mesh(
      geometry,
      new ShaderMaterial({
        vertexShader: animalVertex,
        fragmentShader: animalFragment,
        defines: { MOVE: k.move },
        side: DoubleSide,
        uniforms: {
          ...shared,
          ...(k.move === LEAP && { uHigh: { value: 1 } }),
          uCentre: { value: Array.isArray(k.at) ? new Vector3(...k.at) : new Vector3() },
          uCircle: { value: new Vector3(k.circle[0], k.circle[1], k.circle[2] ?? k.circle[0]) },
          uSwim: { value: new Vector3(...k.swim) },
          uInk: { value: new Color(k.ink ?? '#0b1f4b') },
          uMark: { value: new Vector4(...(k.mark ?? [0, 0, 0, 0])) },
          uGaze: { value: new Vector3(...(k.gaze ?? [0, 0, 0])) },
          uAir: { value: Array.isArray(k.at) ? 1 : 0 },
          uHush: { value: 0.93 },
          uHide: { value: new Vector4(...(k.hide ?? [HIDE.scales, 11, 0.75, 0.8])) },
        },
      }),
    );
    mesh.frustumCulled = false;
    mesh.name = k.name;
    scene.add(mesh);
    return mesh;
  };

  const eye: Kind['gaze'] = [0.72, 0.08, 0.045];
  const sky = [
    animals({ name: 'Gulls', shape: shapes.gull(), move: FLAP, count: many(7), spread: [3, 1.4, 3], at: [8, 6.4, -15], circle: [7, 0.16], swim: [0.62, 7, 0.75], skin: ['#ffffff'], ink: '#33466f', mark: [0, 0, 0, 0.9], gaze: [0.47, 0.03, 0.018], hide: [HIDE.smooth, 9, 0.25, 0] }),
    animals({ name: 'Gulls', shape: shapes.gull(), move: FLAP, count: many(12), spread: [9, 2.5, 5], at: [-6, 12, -42], circle: [15, -0.09], swim: [0.85, 6, 0.7], skin: ['#f4f8ff'], ink: '#33466f', mark: [0, 0, 0, 0.9], hide: [HIDE.smooth, 9, 0.2, 0] }),
    animals({ name: 'Dolphins', shape: shapes.dolphin(), move: LEAP, count: 3, spread: [0.6, 0.1, 2.4], at: [6.5, 0, -15], circle: [6.4, 8, 0.6], swim: [0.95, 5, 0.12], skin: ['#5f86b8', '#6c93c4', '#557cae'], mark: [0, 0, 0.85, 0], gaze: [1.0, 0.02, 0.03], hide: [HIDE.smooth, 4, 0.3, 0.9] }),
  ];

  const water = [
    // Shallows
    animals({ name: 'Clownfish', shape: shapes.reefFish(), move: FISH, count: many(22), spread: [2, 1, 1.6], at: HOMES.clownfish, circle: [5, 0.28, 2.2], swim: [0.3, 9, 0.2], skin: ['#ff7a2f', '#ff8f3d'], ink: '#ffffff', mark: [6.2, 0.95, 0, 0], gaze: eye }),
    animals({ name: 'Damselfish', shape: shapes.reefFish(), move: FISH, count: many(18), spread: [2.6, 1.3, 2], at: HOMES.damselfish, circle: [5.6, -0.22, 2.6], swim: [0.32, 8, 0.2], skin: ['#ffd23f', '#ffe27a'], ink: '#1c4fb8', mark: [4.4, 0.85, 0, 0], gaze: eye }),
    animals({ name: 'Sea turtle', shape: shapes.turtle(), move: FLAP, count: 1, spread: [0, 0, 0], at: HOMES.turtle, circle: [4.6, 0.16, 2.8], swim: [1.05, 1.7, 0.6], skin: ['#4d9a72'], ink: '#23573f', mark: [0, 0, 0.5, 0], gaze: [1.15, 0.08, 0.028], hide: [HIDE.plates, 3.6, 0.9, 0.5] }),
    // Blue water
    animals({ name: 'Angelfish', shape: shapes.angelFish(), move: FISH, count: many(13), spread: [2.4, 1.5, 1.4], at: HOMES.angelfish, circle: [5, -0.24, 2.2], swim: [0.42, 5, 0.15], skin: ['#ffe27a', '#ffffff', '#ffd23f'], ink: '#0b1f4b', mark: [7.5, 0.9, 0, 0], gaze: [0.6, 0.1, 0.05] }),
    animals({ name: 'Manta rays', shape: shapes.manta(), move: FLAP, count: 2, spread: [2, 1.4, 2], at: HOMES.mantas, circle: [6.2, 0.16, 3], swim: [1.45, 1.4, 0.55], skin: ['#24427f', '#2c4f94'], mark: [0, 0, 0.9, 0], gaze: [0.62, 0, 0.03], hide: [HIDE.smooth, 5, 0.55, 0.6] }),
    // Twilight
    animals({ name: 'Mackerel', shape: shapes.mackerel(), move: FISH, count: many(60), spread: [3, 1.9, 1.8], at: HOMES.mackerel, circle: [5.4, 0.34, 2.8], swim: [0.3, 11, 0.16], skin: ['#9fc4ea', '#c4dcf5', '#86b2e0'], ink: '#24508f', mark: [16, 0.55, 0.9, 0], gaze: [1.02, 0.03, 0.035], hide: [HIDE.scales, 15, 0.7, 1] }),
    // Deep
    animals({ name: 'Shark', shape: shapes.shark(), move: FISH, count: 1, spread: [0, 0, 0], at: HOMES.shark, circle: [6, 0.19, 3.4], swim: [1.15, 2.6, 0.3], skin: ['#7d9cc4'], mark: [0, 0, 0.9, 0], gaze: [1.78, 0.08, 0.035], hide: [HIDE.smooth, 6, 0.5, 0.55] }),
    animals({ name: 'Angelfish', shape: shapes.angelFish(), move: FISH, count: many(12), spread: [2.4, 1.5, 1.4], at: HOMES.coralAngelfish, circle: [5, -0.25, 2], swim: [0.36, 5, 0.15], skin: ['#f59ac1', '#ff7a4d'], ink: '#ffffff', mark: [5, 0.8, 0, 0], gaze: [0.6, 0.1, 0.05] }),
    // A shoal in the city's own colours
    animals({ name: 'Lanternfish', shape: shapes.mackerel(), move: FISH, count: many(26), spread: [2.6, 1.5, 1.4], at: HOMES.lanternfish, circle: [5, 0.3, 2.2], swim: [0.34, 9, 0.17], skin: ['#35e6ff', '#ff3fa4', '#ffe14a'], ink: '#101a4a', mark: [10, 0.5, 0, 0], gaze: [1.02, 0.03, 0.035], hide: [HIDE.scales, 14, 0.7, 1] }),
    // Near the bottom
    animals({ name: 'Whale', shape: shapes.whale(), move: WHALE, count: 1, spread: [0, 0, 0], at: HOMES.whale, circle: [5, 0.15], swim: [1.35, 1.2, 0.3], skin: ['#4c74ad'], ink: '#3a5f96', mark: [0, 0, 0.75, 0], gaze: [1.85, -0.12, 0.045], hide: [HIDE.grooved, 3.4, 0.7, 0.5] }),
    animals({ name: 'Reef fish', shape: shapes.reefFish(), move: FISH, count: many(20), spread: [2.4, 0.6, 1.4], at: HOMES.reefFish, circle: [4, 0.24, 2.2], swim: [0.24, 9, 0.2], skin: ['#7de0d0', '#ffd23f', '#ff9ab0'], ink: '#ffffff', mark: [5, 0.5, 0, 0], gaze: eye }),
    animals({ name: 'Damselfish', shape: shapes.reefFish(), move: FISH, count: many(16), spread: [2.4, 0.5, 1.2], at: HOMES.grazers, circle: [3.8, -0.24, 1.6], swim: [0.26, 9, 0.2], skin: ['#ffd23f', '#ff9ab0', '#7de0d0'], ink: '#1c4fb8', mark: [4.4, 0.6, 0, 0], gaze: eye }),
    // On the way home. Dolphins find each other by sound, so they get the stop about messages.
    animals({ name: 'Dolphins', shape: shapes.dolphin(), move: WHALE, count: 4, spread: [1.8, 1, 1.6], at: HOMES.dolphins, circle: [5.6, 0.25, 3], swim: [0.8, 3.2, 0.16], skin: ['#7fa6d6', '#92b6e2', '#6f97c9'], mark: [0, 0, 0.85, 0], gaze: [1.0, 0.02, 0.03], hide: [HIDE.smooth, 4, 0.4, 0.8] }),
  ];

  const jellies = [
    { at: HOMES.jellies, count: many(9), spread: [4.6, 2.6, 2.6], size: 0.75, skin: ['#ff9ad0', '#9fd0ff', '#c9a6ff'] },
    { at: HOMES.deepJellies, count: many(7), spread: [5, 2.6, 4], size: 0.6, skin: ['#7dffe6', '#8fc7ff'] },
    { at: HOMES.risingJellies, count: many(6), spread: [4, 2.2, 3], size: 0.65, skin: ['#c9a6ff', '#ff9ad0'] },
  ].map(({ at, count, spread, size, skin }) => {
    homes.push(at);
    const places = scattered(count, spread, [1, 0.5, 1]);
    const mesh = new Mesh(
      crowd(shapes.jellyfish(), count, 'seed', (i) => [Math.random(), ...places[i]], skin),
      new ShaderMaterial({
        vertexShader: jellyVertex,
        fragmentShader: jellyFragment,
        uniforms: { ...shared, uCentre: { value: new Vector3() }, uSize: { value: size } },
        side: DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 3;
    mesh.name = 'Jellyfish';
    scene.add(mesh);
    return mesh;
  });

  // Fish dart from the pointer. The rest are too big to care, but everybody makes room for everybody else.
  const shoals = [...sky, ...water, ...jellies].map((mesh) => {
    const jelly = 'uSize' in mesh.material.uniforms;
    const size = jelly ? (mesh.material.uniforms.uSize.value as number) : (mesh.material.uniforms.uSwim.value as Vector3).x;
    mesh.geometry.computeBoundingBox();
    const { min, max } = mesh.geometry.boundingBox!;
    const [x, y, z] = (['x', 'y', 'z'] as const).map((axis) => (jelly ? (max[axis] - min[axis]) / 2 : Math.max(-min[axis], max[axis])));
    const [long, wide] = jelly ? [y, x] : [x, Math.max(y, z)];
    const { count } = mesh.geometry.getAttribute('seed');
    const seed = mesh.geometry.getAttribute('seed').array;
    // Each is a little bigger or smaller than the next. The same sums the shader does.
    const reach = Float32Array.from({ length: count }, (_, i) => {
      const own = seed[i * 4] * (jelly ? 30 : 40);
      return size * long * (jelly ? 0.6 + 0.8 * (own - Math.floor(own)) : 0.8 + 0.4 * (own - Math.floor(own)));
    });
    const shy = createShy(count, size * long, jelly || mesh.material.defines.MOVE !== FISH);
    const strayed = new InstancedBufferAttribute(shy.strayed, 3).setUsage(DynamicDrawUsage);
    const rush = new InstancedBufferAttribute(shy.rush, 3).setUsage(DynamicDrawUsage);
    mesh.geometry.setAttribute('strayed', strayed).setAttribute('rush', rush);
    const slim = wide / long;
    const school: School = { ...shy, reach, slim, widest: Math.max(...reach) * Math.max(1, slim), fresh: true };
    return { mesh, shy, school, strayed, rush, jelly, size, leaps: mesh.material.defines?.MOVE === LEAP };
  });

  // The seabed and what grows on it.
  const floor = createFloor(shared);
  scene.add(floor);

  /** Where everything stands so far, so nothing grows up through anything else. The octopus was here first. */
  const stood = [{ x: DEN.x, z: DEN.z, r: DEN.room }];
  /** The first free spot out of many, or failing that the roomiest. */
  const freeSpot = (where: (i: number, loose: number) => [number, number], i: number, r: number) => {
    let best = { x: 0, z: 0, r };
    let most = -Infinity;
    for (let go = 0; go < 60 && most < 0; go++) {
      const [x, z] = where(i, 1 + go / 40);
      const room = Math.min(...stood.map((s) => Math.hypot(x - s.x, z - s.z) - s.r - r));
      if (room > most) [best, most] = [{ x, z, r }, room];
    }
    stood.push(best);
    return best;
  };
  const rooted = (shape: Float32Array, count: number, size: [number, number], sway: [number, number], skin: string[], foot: number, where: (i: number, loose: number) => [number, number]) => {
    const mesh = createPlants(shape, count, (i) => {
      const big = size[0] + Math.random() * (size[1] - size[0]);
      const { x, z } = freeSpot(where, i, foot * big);
      return [x, seabed(x, z), z, big];
    }, sway, skin, shared);
    scene.add(mesh);
    return mesh;
  };
  // Life on a reef clumps together, with bare sand between.
  const reefs = [[-7, 1], [-2.5, -3], [3, 0], [7.5, 2], [0.5, -9], [10, -6], [-11, -6]];
  const onReef = (i: number, far: number): [number, number] => {
    const [x, z] = reefs[i % reefs.length];
    return [x + loose() * 2.6 * far, Math.max(-11, z + loose() * 2.3 * far)];
  };
  const onSand = (): [number, number] => [loose() * 13, 4 - Math.random() * 13];
  // `foot` is how wide each one stands, as a share of its height.
  const plants = [
    // Kept in front of the city, which starts at -12.8.
    rooted(shapes.kelp(), many(38), [11, 20], [0.09, 0.7], ['#3c9c78', '#55b88c', '#2b7f66'], 0.045, (i, far) => [(i % 2 ? 1 : -1) * (8.5 + Math.random() * 9 * far), -3 - Math.random() ** 0.7 * 8.6]),
    rooted(shapes.rock(), many(16), [0.7, 1.9], [0, 0], ['#5673a3', '#48638f'], 0.85, onReef),
    rooted(shapes.coral(7), many(16), [1.2, 2.5], [0, 0], ['#ff7f6b', '#f59ac1', '#ffb45c'], 0.4, onReef),
    rooted(shapes.coral(23), many(12), [0.9, 1.9], [0, 0], ['#c9a6ff', '#ffd23f', '#ff8fa8'], 0.4, onReef),
    rooted(shapes.sponge(), many(11), [0.9, 1.8], [0, 0], ['#ffc94d', '#b58cff', '#ff9f6b'], 0.55, onReef),
    rooted(shapes.anemone(), many(14), [0.8, 1.5], [0.22, 1.5], ['#7de0d0', '#ff9ab0', '#d9f5a8'], 0.65, onReef),
    rooted(shapes.starfish(), many(9), [0.5, 0.9], [0, 0], ['#ff8f3d', '#ff6f61', '#ffd23f'], 0.6, onSand),
    rooted(shapes.crab(), many(5), [0.6, 0.9], [0, 0], ['#ff6a3d', '#e8553a'], 1, onSand),
  ];
  const kelp = plants[0].geometry.getAttribute('root');
  const kelpRoots = Float32Array.from(kelp.array);

  /** Everything that lives by a stop, with the middle of its circle. */
  const settled = [...water, ...jellies].map((mesh, i) => ({
    mesh,
    centre: mesh.material.uniforms.uCentre.value as Vector3,
    home: homes[i],
    stop: STOPS.indexOf(homes[i].by),
    school: shoals[sky.length + i].school,
  }));
  const all = [...sky, ...water, ...jellies, floor, ...plants];

  /** The jump the dolphins are at, and where it is. */
  let leaps = NaN;
  let leap: Leap | null = null;

  const heads = [...sky, ...water, ...jellies].reduce((sum, m) => sum + m.geometry.instanceCount, 0);

  return {
    all,
    heads,
    /** Every school in sight: its name, and the middle of it. The same sums the shader does. */
    schools(time: number) {
      const found: { name: string; x: number; y: number; z: number }[] = [];
      for (const m of [...sky, ...water, ...jellies]) {
        if (!m.visible) continue;
        const { x, y, z } = m.material.uniforms.uCentre.value as Vector3;
        const circle = m.material.uniforms.uCircle?.value as Vector3 | undefined;
        if (!circle || m === sky[2]) {
          found.push({ name: m.name, x, y, z });
          continue;
        }
        const a = (m.geometry.instanceCount === 1 ? 0.6 : 0) + time * circle.y;
        found.push({ name: m.name, x: x + Math.cos(a) * circle.x, y, z: z + Math.sin(a) * circle.z });
      }
      return found;
    },
    /**
     * Moves everybody on: away from where the pointer looks, round `balls`, behind `walls`, and out of each other's way.
     * With no time passing they are put in their places at once, still clear of each other.
     */
    flee(dt: number, time: number, eye: Vector3, scare: Vector4, balls: readonly Ball[], walls: readonly Wall[]) {
      const here = shoals.filter((s) => s.mesh.visible && !s.leaps);
      for (const s of shoals) if (!s.mesh.visible) s.school.fresh = true;
      for (const s of here) {
        if (dt === 0) s.school.fresh = true;
        if (s.school.fresh) s.shy.calm();
        const seed = s.mesh.geometry.getAttribute('seed').array;
        const { x, y, z } = s.mesh.material.uniforms.uCentre.value as Vector3;
        const circle = s.jelly ? null : (s.mesh.material.uniforms.uCircle.value as Vector3);
        s.shy.step(s.school.fresh ? 0 : dt, { eye, scare, balls }, (i, into) => {
          if (!circle) {
            const own = seed[i * 4] * 30;
            into[0] = x + seed[i * 4 + 1] + Math.sin(time * 0.12 + own) * 1.4;
            // Measured halfway down its arms.
            into[1] = y + seed[i * 4 + 2] + Math.sin(time * 0.2 + own) * 1.3 - s.size * 0.6;
            into[2] = z + seed[i * 4 + 3];
            [into[3], into[4], into[5]] = [0, 1, 0];
            return;
          }
          const a = seed[i * 4] + time * circle.y;
          into[0] = x + Math.cos(a) * circle.x + seed[i * 4 + 1];
          into[1] = y + seed[i * 4 + 2] + Math.sin(a * 2 + seed[i * 4 + 1]) * 0.5;
          into[2] = z + Math.sin(a) * circle.z + seed[i * 4 + 3];
          const [ahead, over] = [-Math.sin(a) * circle.x, Math.cos(a) * circle.z];
          const long = Math.hypot(ahead, over);
          [into[3], into[4], into[5]] = [ahead / long, 0, over / long];
        });
      }
      const schools = here.map((s) => s.school);
      // Newcomers sort themselves out before anybody sees them.
      if (schools.some((s) => s.fresh)) {
        for (let go = 0; go < 120; go++) {
          for (const s of schools) if (s.fresh) keepOut(s, balls, walls, 1);
          if (keepApart(schools, 0.8, true) < 0.05) break;
        }
        for (const s of schools) s.fresh = false;
      }
      if (dt) {
        // A little at a time, so nobody jumps.
        const share = 1 - Math.exp(-12 * dt);
        for (let go = 0; go < 3; go++) {
          keepApart(schools, share);
          for (const s of schools) keepOut(s, balls, walls, share);
        }
      }
      for (const s of here) s.strayed.needsUpdate = s.rush.needsUpdate = true;
    },
    /** Every school in sight, with where each one is. */
    swimming: () => shoals.filter((s) => s.mesh.visible && !s.leaps).map((s) => s.school),
    /** Takes everybody to the stop they belong to, and clears the kelp out of their way. Returns the water they swim in, for the city to keep out of. */
    settle(poses: readonly Pose[], portrait: boolean): Range[] {
      const ranges = settled.map(({ mesh, centre, home, school }): Range => {
        const { x, y, z } = placeOf(home, poses, portrait);
        centre.set(x, y, z);
        school.fresh = true;
        const circle = mesh.material.uniforms.uCircle?.value as Vector3 | undefined;
        mesh.geometry.computeBoundingBox();
        const seed = mesh.geometry.getAttribute('seed').array;
        const most = [1, 2, 3].map((k) => Math.max(...Array.from(seed as Float32Array).filter((_, i) => i % 4 === k).map(Math.abs)));
        const [flat, tall] = circle ? [school.widest, school.widest * Math.min(1, school.slim)] : [school.widest * school.slim, school.widest];
        // Jellyfish drift instead of going round.
        const [across, back, bob] = circle ? [circle.x, circle.z, 0.5] : [1.4, 0, 1.3];
        return { x, z, wide: across + most[0] + flat + 0.4, deep: back + most[2] + flat + 0.4, low: y - most[1] - bob - tall - 0.4, high: y + most[1] + bob + tall + 0.4 };
      });
      for (let i = 0; i < kelp.count; i++) {
        let [x, , z, tall] = kelpRoots.subarray(i * 4, i * 4 + 4);
        const leaves = tall * 0.14;
        // Only sideways, because the city is right behind.
        for (let go = 0; go < 3; go++) {
          for (const r of ranges) {
            if (seabed(x, z) + tall < r.low) continue;
            const half = Math.sqrt(Math.max(0, 1 - ((z - r.z) / (r.deep + leaves)) ** 2)) * (r.wide + leaves);
            if (Math.abs(x - r.x) < half) x = r.x + (x < 0 ? -half : half);
          }
        }
        kelp.setXYZW(i, x, seabed(Math.max(-44, Math.min(44, x)), z), z, tall);
      }
      kelp.needsUpdate = true;
      return ranges;
    },
    /** Only what could be in sight is drawn. */
    show(eyeY: number, night: boolean, route: number) {
      for (const m of sky) m.visible = !night && eyeY > -2;
      // Those on the way up would swim right through the stops on the way down, so they wait their turn.
      for (const s of settled) s.mesh.visible = eyeY < 0.5 && Math.abs(s.centre.y - eyeY) < 12 && (s.home.by !== 'message' || route > s.stop - 0.8);
      floor.visible = eyeY < -28;
      plants.forEach((m, i) => (m.visible = eyeY < (i ? -31 : -16)));
    },
    /** Sends the dolphins somewhere else between two jumps, while all of them are under water. */
    roam(time: number, portrait: boolean, aspect: number, eye: Pose, boats: readonly { x: number; z: number }[], words: () => readonly Box[]) {
      const { uCentre, uCircle, uHigh } = sky[2].material.uniforms;
      // Just before the first one sets off, so they know where the boats are.
      const now = Math.floor(time / uCircle.value.y + 0.1);
      if (now === leaps) return;
      leaps = now;
      leap = leapAt(portrait, aspect, eye, boats, words(), leap);
      uCentre.value.set(leap.x, 0, leap.z);
      uCircle.value.set(leap.across, uCircle.value.y, leap.nearer);
      uHigh.value = leap.high;
    },
    /** Dolphins that break the surface between two moments, and where. */
    splashes(before: number, now: number) {
      const pod = sky[2];
      const { uCentre, uCircle } = pod.material.uniforms;
      const seed = pod.geometry.getAttribute('seed');
      const found: [number, number][] = [];
      for (let i = 0; i < seed.count; i++) {
        const k = (t: number) => (((t / uCircle.value.y + seed.getX(i)) % 1) + 1) % 1 / 0.17;
        const [a, b] = [k(before), k(now)];
        for (const edge of [0.12, 0.88]) {
          if (a < edge && b >= edge) found.push([uCentre.value.x + seed.getY(i) + uCircle.value.x * (0.5 - edge), uCentre.value.z + seed.getW(i) + uCircle.value.z * (edge - 0.5)]);
        }
      }
      return found;
    },
    dispose() {
      for (const m of all) {
        m.geometry.dispose();
        m.material.dispose();
      }
    },
  };
}
