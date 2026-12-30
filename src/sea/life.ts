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
import { DEN, SAND, seabed } from './sand';
import { createShy } from './shy';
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
  /** Its radius, and speed round it. */
  circle: [radius: number, speed: number];
  swim: [size: number, beat: number, sweep: number];
  skin: string[];
  ink?: string;
  mark?: [stripes: number, strength: number, belly: number, tips: number];
  gaze?: [x: number, y: number, size: number];
  /** What its skin is like. Fish have scales unless it says otherwise. */
  hide?: Hide;
}

const loose = () => Math.random() + Math.random() - 1;
const pick = (from: string[], i: number) => new Color(from[i % from.length]);

function crowd(shape: Float32Array, count: number, name: string, place: (i: number) => number[], tints: string[]) {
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


/** Everything alive: what's in the sky, at the surface, at each depth and on the seabed. */
export function createLife(scene: Scene, shared: Uniforms, small: boolean) {
  const many = (n: number) => Math.round(n * (small ? 0.55 : 1));

  /** Whose home is whose, in the order they're made: swimmers first, then jellyfish. */
  const homes: Home[] = [];
  const animals = (k: Kind) => {
    if (!Array.isArray(k.at)) homes.push(k.at);
    const geometry = crowd(k.shape, k.count, 'seed', (i) => {
      const lone = k.count === 1;
      const along = k.move === LEAP ? i * 0.035 : lone ? 0.6 : loose() * 0.75;
      return [along, ...k.spread.map((s) => loose() * s)];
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
          uCentre: { value: Array.isArray(k.at) ? new Vector3(...k.at) : new Vector3() },
          uCircle: { value: new Vector2(...k.circle) },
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
    animals({ name: 'Dolphins', shape: shapes.dolphin(), move: LEAP, count: 3, spread: [0.6, 0.1, 2.4], at: [6.5, 0, -15], circle: [6.4, 8], swim: [0.95, 5, 0.12], skin: ['#5f86b8', '#6c93c4', '#557cae'], mark: [0, 0, 0.85, 0], gaze: [1.0, 0.02, 0.03], hide: [HIDE.smooth, 4, 0.3, 0.9] }),
  ];

  const water = [
    // Shallows
    animals({ name: 'Clownfish', shape: shapes.reefFish(), move: FISH, count: many(22), spread: [2, 1, 1.8], at: HOMES.clownfish, circle: [5, 0.28], swim: [0.3, 9, 0.2], skin: ['#ff7a2f', '#ff8f3d'], ink: '#ffffff', mark: [6.2, 0.95, 0, 0], gaze: eye }),
    animals({ name: 'Damselfish', shape: shapes.reefFish(), move: FISH, count: many(18), spread: [2.6, 1.3, 2], at: HOMES.damselfish, circle: [6, -0.22], swim: [0.32, 8, 0.2], skin: ['#ffd23f', '#ffe27a'], ink: '#1c4fb8', mark: [4.4, 0.85, 0, 0], gaze: eye }),
    animals({ name: 'Sea turtle', shape: shapes.turtle(), move: FLAP, count: 1, spread: [0, 0, 0], at: HOMES.turtle, circle: [4.6, 0.16], swim: [1.05, 1.7, 0.6], skin: ['#4d9a72'], ink: '#23573f', mark: [0, 0, 0.5, 0], gaze: [1.15, 0.08, 0.028], hide: [HIDE.plates, 3.6, 0.9, 0.5] }),
    // Blue water
    animals({ name: 'Angelfish', shape: shapes.angelFish(), move: FISH, count: many(13), spread: [2.2, 1.2, 1.8], at: HOMES.angelfish, circle: [5, -0.24], swim: [0.42, 5, 0.15], skin: ['#ffe27a', '#ffffff', '#ffd23f'], ink: '#0b1f4b', mark: [7.5, 0.9, 0, 0], gaze: [0.6, 0.1, 0.05] }),
    animals({ name: 'Manta rays', shape: shapes.manta(), move: FLAP, count: 2, spread: [2, 1, 2], at: HOMES.mantas, circle: [6.5, 0.16], swim: [1.45, 1.4, 0.55], skin: ['#24427f', '#2c4f94'], mark: [0, 0, 0.9, 0], gaze: [0.62, 0, 0.03], hide: [HIDE.smooth, 5, 0.55, 0.6] }),
    // Twilight
    animals({ name: 'Mackerel', shape: shapes.mackerel(), move: FISH, count: many(70), spread: [2.8, 1.2, 2], at: HOMES.mackerel, circle: [5.4, 0.36], swim: [0.3, 11, 0.16], skin: ['#9fc4ea', '#c4dcf5', '#86b2e0'], ink: '#24508f', mark: [16, 0.55, 0.9, 0], gaze: [1.02, 0.03, 0.035], hide: [HIDE.scales, 15, 0.7, 1] }),
    // Deep
    animals({ name: 'Shark', shape: shapes.shark(), move: FISH, count: 1, spread: [0, 0, 0], at: HOMES.shark, circle: [6, 0.19], swim: [1.15, 2.6, 0.3], skin: ['#7d9cc4'], mark: [0, 0, 0.9, 0], gaze: [1.78, 0.08, 0.035], hide: [HIDE.smooth, 6, 0.5, 0.55] }),
    animals({ name: 'Angelfish', shape: shapes.angelFish(), move: FISH, count: many(12), spread: [2.2, 1.2, 1.8], at: HOMES.coralAngelfish, circle: [5, -0.25], swim: [0.36, 5, 0.15], skin: ['#f59ac1', '#ff7a4d'], ink: '#ffffff', mark: [5, 0.8, 0, 0], gaze: [0.6, 0.1, 0.05] }),
    // A shoal in the city's own colours
    animals({ name: 'Lanternfish', shape: shapes.mackerel(), move: FISH, count: many(26), spread: [2.4, 1.2, 1.8], at: HOMES.lanternfish, circle: [5, 0.3], swim: [0.34, 9, 0.17], skin: ['#35e6ff', '#ff3fa4', '#ffe14a'], ink: '#101a4a', mark: [10, 0.5, 0, 0], gaze: [1.02, 0.03, 0.035], hide: [HIDE.scales, 14, 0.7, 1] }),
    // Near the bottom
    animals({ name: 'Whale', shape: shapes.whale(), move: WHALE, count: 1, spread: [0, 0, 0], at: HOMES.whale, circle: [5, 0.15], swim: [1.35, 1.2, 0.3], skin: ['#4c74ad'], ink: '#3a5f96', mark: [0, 0, 0.75, 0], gaze: [1.85, -0.12, 0.045], hide: [HIDE.grooved, 3.4, 0.7, 0.5] }),
    animals({ name: 'Reef fish', shape: shapes.reefFish(), move: FISH, count: many(20), spread: [2.4, 0.8, 1.8], at: HOMES.reefFish, circle: [4, 0.24], swim: [0.24, 9, 0.2], skin: ['#7de0d0', '#ffd23f', '#ff9ab0'], ink: '#ffffff', mark: [5, 0.5, 0, 0], gaze: eye }),
    animals({ name: 'Damselfish', shape: shapes.reefFish(), move: FISH, count: many(16), spread: [2.6, 0.8, 1.8], at: HOMES.grazers, circle: [4.4, -0.24], swim: [0.26, 9, 0.2], skin: ['#ffd23f', '#ff9ab0', '#7de0d0'], ink: '#1c4fb8', mark: [4.4, 0.6, 0, 0], gaze: eye }),
    // On the way home. Dolphins find each other by sound, so they get the stop about messages.
    animals({ name: 'Dolphins', shape: shapes.dolphin(), move: WHALE, count: 4, spread: [1.8, 1, 1.6], at: HOMES.dolphins, circle: [5.4, 0.27], swim: [0.8, 3.2, 0.16], skin: ['#7fa6d6', '#92b6e2', '#6f97c9'], mark: [0, 0, 0.85, 0], gaze: [1.0, 0.02, 0.03], hide: [HIDE.smooth, 4, 0.4, 0.8] }),
  ];

  const jellies = [
    { at: HOMES.jellies, count: many(9), spread: [4.6, 2.6, 3.2], size: 0.75, skin: ['#ff9ad0', '#9fd0ff', '#c9a6ff'] },
    { at: HOMES.deepJellies, count: many(7), spread: [5, 2.6, 4], size: 0.6, skin: ['#7dffe6', '#8fc7ff'] },
    { at: HOMES.risingJellies, count: many(6), spread: [4, 2.2, 3], size: 0.65, skin: ['#c9a6ff', '#ff9ad0'] },
  ].map(({ at, count, spread, size, skin }) => {
    homes.push(at);
    const mesh = new Mesh(
      crowd(shapes.jellyfish(), count, 'seed', () => [Math.random(), ...spread.map((s) => loose() * s)], skin),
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

  // Fish dart from the pointer. The rest are too big to care, but everybody steers round the submarine.
  const shoals = [...sky, ...water, ...jellies].map((mesh) => {
    const jelly = 'uSize' in mesh.material.uniforms;
    const size = jelly ? (mesh.material.uniforms.uSize.value as number) : (mesh.material.uniforms.uSwim.value as Vector3).x;
    mesh.geometry.computeBoundingSphere();
    const shy = createShy(mesh.geometry.instanceCount, 0.5 + size * (mesh.geometry.boundingSphere?.radius ?? 1) * 0.95, jelly || mesh.material.defines.MOVE !== FISH);
    const strayed = new InstancedBufferAttribute(shy.strayed, 3).setUsage(DynamicDrawUsage);
    const rush = new InstancedBufferAttribute(shy.rush, 3).setUsage(DynamicDrawUsage);
    mesh.geometry.setAttribute('strayed', strayed).setAttribute('rush', rush);
    return { mesh, shy, strayed, rush, jelly, size, disturbed: false };
  });

  // The seabed and what grows on it.
  const ground = new PlaneGeometry(SAND.wide, SAND.deep, SAND.across, SAND.back).rotateX(-Math.PI / 2).translate(0, 0, SAND.z);
  const heights = ground.getAttribute('position');
  for (let i = 0; i < heights.count; i++) heights.setY(i, seabed(heights.getX(i), heights.getZ(i)));
  ground.computeVertexNormals();
  const floor = new Mesh(ground as BufferGeometry, new ShaderMaterial({ vertexShader: bedVertex, fragmentShader: bedFragment, uniforms: { ...shared, uHide: { value: new Vector4() } } }));
  floor.frustumCulled = false;
  // Nearest first: whatever stands in front of the sand hides it, and hidden sand costs nothing.
  floor.renderOrder = 0.5;
  scene.add(floor);

  /** Anything that would grow up through the octopus grows next to it instead. */
  const besideDen = ([x, z]: [number, number]): [number, number] => {
    const [dx, dz] = [x - DEN.x, z - DEN.z];
    const push = Math.max(1, DEN.room / Math.max(0.01, Math.hypot(dx, dz)));
    return [DEN.x + dx * push, DEN.z + dz * push];
  };
  const rooted = (shape: Float32Array, count: number, size: [number, number], sway: [number, number], skin: string[], where: (i: number) => [number, number], fine = 3, ink?: [string, number, number]) => {
    const mesh = new Mesh(
      crowd(shape, count, 'root', (i) => {
        const [x, z] = besideDen(where(i));
        return [x, seabed(x, z), z, size[0] + Math.random() * (size[1] - size[0])];
      }, skin),
      new ShaderMaterial({
        vertexShader: plantVertex,
        fragmentShader: animalFragment,
        side: DoubleSide,
        uniforms: {
          ...shared,
          uSway: { value: new Vector2(...sway) },
          uInk: { value: new Color(ink?.[0] ?? '#ffffff') },
          uMark: { value: new Vector4(ink?.[1] ?? 0, ink?.[2] ?? 0, 0, 0) },
          uGaze: { value: new Vector3() },
          uAir: { value: 0 },
          uHush: { value: 0.5 },
          uHide: { value: new Vector4(HIDE.growth, fine, 0.8, 0.12) },
        },
      }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 0.2;
    scene.add(mesh);
    return mesh;
  };
  // Life on a reef clumps together, with bare sand between.
  const reefs = [[-7, 1], [-2.5, -3], [3, 0], [7.5, 2], [0.5, -9], [10, -6], [-11, -6]];
  const onReef = (i: number): [number, number] => {
    const [x, z] = reefs[i % reefs.length];
    return [x + loose() * 2.3, z + loose() * 2];
  };
  const onSand = (): [number, number] => [loose() * 13, 4 - Math.random() * 13];
  const plants = [
    rooted(shapes.kelp(), many(38), [11, 21], [0.13, 0.7], ['#3c9c78', '#55b88c', '#2b7f66'], (i) => [(i % 2 ? 1 : -1) * (8.5 + Math.random() * 9), -3 - Math.random() * 15]),
    rooted(shapes.rock(), many(16), [0.7, 1.9], [0, 0], ['#5673a3', '#48638f'], onReef),
    rooted(shapes.coral(7), many(16), [1.2, 2.5], [0, 0], ['#ff7f6b', '#f59ac1', '#ffb45c'], onReef),
    rooted(shapes.coral(23), many(12), [0.9, 1.9], [0, 0], ['#c9a6ff', '#ffd23f', '#ff8fa8'], onReef),
    rooted(shapes.sponge(), many(11), [0.9, 1.8], [0, 0], ['#ffc94d', '#b58cff', '#ff9f6b'], onReef),
    rooted(shapes.anemone(), many(14), [0.8, 1.5], [0.22, 1.5], ['#7de0d0', '#ff9ab0', '#d9f5a8'], onReef),
    rooted(shapes.starfish(), many(9), [0.5, 0.9], [0, 0], ['#ff8f3d', '#ff6f61', '#ffd23f'], onSand),
    rooted(shapes.crab(), many(5), [0.6, 0.9], [0, 0], ['#ff6a3d', '#e8553a'], onSand),
  ];

  /** Everything that lives by a stop, with the middle of its circle. */
  const settled = [...water, ...jellies].map((mesh, i) => ({
    mesh,
    centre: mesh.material.uniforms.uCentre.value as Vector3,
    home: homes[i],
    stop: STOPS.indexOf(homes[i].by),
  }));
  const all = [...sky, ...water, ...jellies, floor, ...plants];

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
        const circle = m.material.uniforms.uCircle?.value as Vector2 | undefined;
        if (!circle || m === sky[2]) {
          found.push({ name: m.name, x, y, z });
          continue;
        }
        const a = (m.geometry.instanceCount === 1 ? 0.6 : 0) + time * circle.y;
        found.push({ name: m.name, x: x + Math.cos(a) * circle.x, y, z: z + Math.sin(a) * circle.x });
      }
      return found;
    },
    /** Fish keep away from where the pointer looks. With no time passing they are all back in place. */
    flee(dt: number, time: number, eye: Vector3, scare: Vector4, boat: Vector3 | null) {
      for (const s of shoals) {
        if (sky.includes(s.mesh as (typeof sky)[number])) continue;
        if (dt === 0 || !s.mesh.visible) {
          if (!s.disturbed) continue;
          s.shy.calm();
          s.disturbed = false;
        } else {
          const seed = s.mesh.geometry.getAttribute('seed').array;
          const { x, y, z } = s.mesh.material.uniforms.uCentre.value as Vector3;
          const circle = s.jelly ? null : (s.mesh.material.uniforms.uCircle.value as Vector2);
          s.shy.step(dt, { eye, scare, boat }, (i, into) => {
            if (!circle) {
              const own = seed[i * 4] * 30;
              into[0] = x + seed[i * 4 + 1] + Math.sin(time * 0.12 + own) * 1.4;
              // Measured halfway down its arms.
              into[1] = y + seed[i * 4 + 2] + Math.sin(time * 0.2 + own) * 1.3 - s.size * 0.6;
              into[2] = z + seed[i * 4 + 3];
              return;
            }
            const a = seed[i * 4] + time * circle.y;
            into[0] = x + Math.cos(a) * circle.x + seed[i * 4 + 1];
            into[1] = y + seed[i * 4 + 2] + Math.sin(a * 2 + seed[i * 4 + 1]) * 0.5;
            into[2] = z + Math.sin(a) * circle.x + seed[i * 4 + 3];
          });
          s.disturbed = true;
        }
        s.strayed.needsUpdate = s.rush.needsUpdate = true;
      }
    },
    /** Takes everybody to the stop they belong to. */
    settle(poses: readonly Pose[], portrait: boolean) {
      for (const { centre, home } of settled) {
        const { x, y, z } = placeOf(home, poses, portrait);
        centre.set(x, y, z);
      }
    },
    /** Only what could be in sight is drawn. */
    show(eyeY: number, night: boolean, route: number) {
      for (const m of sky) m.visible = !night && eyeY > -2;
      // Those on the way up would swim right through the stops on the way down, so they wait their turn.
      for (const s of settled) s.mesh.visible = eyeY < 0.5 && Math.abs(s.centre.y - eyeY) < 12 && (s.home.by !== 'message' || route > s.stop - 0.8);
      floor.visible = eyeY < -28;
      plants.forEach((m, i) => (m.visible = eyeY < (i ? -31 : -16)));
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
          if (a < edge && b >= edge) found.push([uCentre.value.x + seed.getY(i) + uCircle.value.x * (0.5 - edge), uCentre.value.z + seed.getW(i)]);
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
