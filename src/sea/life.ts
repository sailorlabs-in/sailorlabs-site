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
  jellyFragment,
  jellyVertex,
  LEAP,
} from './life-shaders';
import { barycentric } from './bary';
import { type Box, type Leap, leapAt } from './open-water';
import { createGarden, createShade, HOST, plantReef, type Root, type Shade } from './garden';
import { SAND, seabed } from './sand';
import { type Ball, createShy, keepApart, keepOut, type School, type Wall } from './shy';
import { rounded } from './skins';
import { dressed, type Species, SPECIES, type SpeciesName, tintsOf } from './species';
import type { Pose } from './journey';
import { type Home, HOMES, placeOf, posesFor, STOPS } from './stops';
import { createWhale } from './whale';

type Uniforms = Record<string, IUniform>;

/** A school of one species, and the water it has. */
interface Kind {
  of: SpeciesName;
  count: number;
  /** How far apart they keep, in x, y and z. */
  spread: [number, number, number];
  /** Middle of the circle they swim: a place in the air, or the stop they live by. */
  at: [number, number, number] | Home;
  /** How far across it goes, its speed round it, and how far back it goes when that's less. */
  circle: [across: number, speed: number, back?: number];
  /** Whatever is different from the rest of its kind. */
  but?: Partial<Species>;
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

/** The same shape many times over, each with its own place and colour. */
export function crowd(shape: Float32Array, count: number, name: string, place: (i: number) => number[], tints: Color[]) {
  const geometry = new InstancedBufferGeometry();
  geometry.instanceCount = count;
  geometry.setAttribute('position', new BufferAttribute(shape, 3));
  geometry.setAttribute('normal', new BufferAttribute(rounded(shape), 3));
  geometry.setAttribute('bary', barycentric(shape.length / 3));
  const places = Float32Array.from(Array.from({ length: count }, (_, i) => place(i)).flat());
  geometry.setAttribute(name, new InstancedBufferAttribute(places, 4));
  geometry.setAttribute('tint', new InstancedBufferAttribute(Float32Array.from(Array.from({ length: count }, (_, i) => tints[i % tints.length].toArray()).flat()), 3));
  return geometry;
}

/** The sheet of sand, rolling the way `seabed()` says. */
export function createFloor(shared: Uniforms, shade: Shade) {
  const ground = new PlaneGeometry(SAND.wide, SAND.deep, SAND.across, SAND.back).rotateX(-Math.PI / 2).translate(0, 0, SAND.z);
  const heights = ground.getAttribute('position');
  for (let i = 0; i < heights.count; i++) heights.setY(i, seabed(heights.getX(i), heights.getZ(i)));
  ground.computeVertexNormals();
  const floor = new Mesh(ground as BufferGeometry, new ShaderMaterial({ vertexShader: bedVertex, fragmentShader: bedFragment, uniforms: { ...shared, ...shade.uniforms, uHide: { value: new Vector4() } } }));
  floor.frustumCulled = false;
  // Nearest first: whatever stands in front of the sand hides it, and hidden sand costs nothing.
  floor.renderOrder = 0.5;
  return floor;
}

/** Everything alive: what's in the sky, at the surface, at each depth and on the seabed. */
export function createLife(scene: Scene, shared: Uniforms, small: boolean, garden = createGarden(shared, [0.3, 0.3]), shade = createShade()) {
  const many = (n: number) => Math.round(n * (small ? 0.55 : 1));

  /** Whose home is whose, in the order they're made: swimmers first, then jellyfish. */
  const homes: Home[] = [];
  const animals = (k: Kind) => {
    const kind: Species = { ...SPECIES[k.of], ...k.but };
    if (!Array.isArray(k.at)) homes.push(k.at);
    // Up and down counts for most: that's the one way they never move past each other.
    const places = scattered(k.count, [0.75, ...k.spread], [k.circle[0] * 0.7, 1.6, 1.6, 1]);
    const geometry = crowd(kind.shape(), k.count, 'seed', (i) => {
      const along = kind.move === LEAP ? i * 0.035 : k.count === 1 ? 0.6 : places[i][0];
      return [along, ...places[i].slice(1)];
    }, tintsOf(kind));
    const mesh = new Mesh(
      geometry,
      new ShaderMaterial({
        vertexShader: animalVertex,
        fragmentShader: animalFragment,
        defines: { MOVE: kind.move },
        side: DoubleSide,
        uniforms: {
          ...shared,
          ...dressed(kind),
          ...(kind.move === LEAP && { uHigh: { value: 1 } }),
          uCentre: { value: Array.isArray(k.at) ? new Vector3(...k.at) : new Vector3() },
          uCircle: { value: new Vector3(k.circle[0], k.circle[1], k.circle[2] ?? k.circle[0]) },
        },
      }),
    );
    mesh.frustumCulled = false;
    mesh.name = kind.name;
    scene.add(mesh);
    return mesh;
  };

  const sky = [
    animals({ of: 'gull', count: many(7), spread: [1.8, 1.5, 2], at: [11.4, 6.6, -15], circle: [3.4, 0.2, 5] }),
    animals({ of: 'gull', count: many(12), spread: [5, 2.2, 5], at: [21, 12, -42], circle: [6, -0.12, 9], but: { swim: [0.85, 6, 0.7], gaze: undefined } }),
    animals({ of: 'dolphin', count: 3, spread: [0.6, 0.1, 2.4], at: [6.5, 0, -15], circle: [6.4, 8, 0.6], but: { move: LEAP, swim: [0.95, 5, 0.12] } }),
  ];

  const water = [
    // Shallows
    animals({ of: 'sergeant', count: many(18), spread: [2.6, 1.3, 2], at: HOMES.sergeants, circle: [5.6, -0.22, 2.6] }),
    animals({ of: 'turtle', count: 1, spread: [0, 0, 0], at: HOMES.turtle, circle: [4.6, 0.16, 2.8] }),
    animals({ of: 'fusilier', count: many(44), spread: [2.6, 1.2, 1.7], at: HOMES.fusiliers, circle: [4.6, 0.3, 2.2], but: { swim: [0.44, 9, 0.16] } }),
    // Blue water
    animals({ of: 'bannerfish', count: many(15), spread: [2.4, 1.5, 1.4], at: HOMES.bannerfish, circle: [5, -0.24, 2.2] }),
    animals({ of: 'manta', count: 2, spread: [2, 1.4, 2], at: HOMES.mantas, circle: [6.2, 0.16, 3] }),
    // Twilight
    animals({ of: 'mackerel', count: many(60), spread: [3, 1.9, 1.8], at: HOMES.mackerel, circle: [5.4, 0.34, 2.8] }),
    // Deep
    animals({ of: 'shark', count: 1, spread: [0, 0, 0], at: HOMES.shark, circle: [6, 0.19, 3.4] }),
    animals({ of: 'trevally', count: many(22), spread: [2.4, 1.5, 1.4], at: HOMES.trevally, circle: [5, -0.25, 2] }),
    animals({ of: 'lanternfish', count: many(40), spread: [2.8, 1.7, 1.5], at: HOMES.lanternfish, circle: [5, 0.3, 2.2] }),
    // Near the bottom
    animals({ of: 'anthias', count: many(30), spread: [2.4, 0.6, 1.4], at: HOMES.anthias, circle: [4, 0.24, 2.2] }),
    animals({ of: 'anthias', count: many(22), spread: [2.4, 0.5, 1.2], at: HOMES.grazers, circle: [3.8, -0.24, 1.6] }),
    // On the way home. Dolphins find each other by sound, so they get the stop about messages.
    animals({ of: 'dolphin', count: 4, spread: [1.8, 1, 1.6], at: HOMES.dolphins, circle: [5.6, 0.25, 3] }),
  ];

  // The biggest of all keeps you company on the long way up from the seabed, see whale.ts. Its circle is a mere dot that only says which way.
  const whale = animals({ of: 'humpback', count: 1, spread: [0, 0, 0], at: [0, 0, 0], circle: [-1, 1e-9, 0.1], but: { swim: [3, 0.75, 0.34] } });
  whale.visible = false;
  const company = createWhale();

  // They never leave the anemone they were born near.
  const residents = [
    animals({ of: 'clownfish', count: 5, spread: [0.16, 0.1, 0.14], at: [HOST.x, seabed(HOST.x, HOST.z) + 0.44 * HOST.size + 0.12, HOST.z + 0.1], circle: [0.5, 0.55, 0.3] }),
    // They keep to their own corner of the coral, where other fish come to them.
    animals({ of: 'cleaner', count: 3, spread: [0.3, 0.14, 0.2], at: [0.5, seabed(0.5, 2.6) + 1.75, 2.9], circle: [0.55, 0.7, 0.28] }),
  ];

  const jellies = [
    { at: HOMES.jellies, count: many(9), spread: [4.6, 2.6, 2.6], size: 0.75, skin: ['#ff9ad0', '#9fd0ff', '#c9a6ff'] },
    { at: HOMES.deepJellies, count: many(7), spread: [5, 2.6, 4], size: 0.6, skin: ['#7dffe6', '#8fc7ff'] },
    { at: HOMES.risingJellies, count: many(6), spread: [4, 2.2, 3], size: 0.65, skin: ['#c9a6ff', '#ff9ad0'] },
  ].map(({ at, count, spread, size, skin }) => {
    homes.push(at);
    const places = scattered(count, spread, [1, 0.5, 1]);
    const mesh = new Mesh(
      crowd(shapes.jellyfish(), count, 'seed', (i) => [Math.random(), ...places[i]], skin.map((c) => new Color(c))),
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
  const shoals = [...sky, ...water, ...jellies, ...residents, whale].map((mesh) => {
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
  const floor = createFloor(shared, shade);
  scene.add(floor);

  const reef = plantReef(garden.share);
  shade.add(reef.feet);
  // Kelp stands at both sides, in front of the city, which starts at -12.8.
  const forest = Array.from({ length: Math.round(38 * garden.share) }, (_, i): Root => {
    const [x, z] = [(i % 2 ? 1 : -1) * (8.5 + Math.random() * 9), -3 - Math.random() ** 0.7 * 8.6];
    return { at: [x, seabed(x, z), z], size: 11 + Math.random() * 9 };
  });
  const kelp = [garden.plant('kelpA', forest.filter((_, i) => i % 4 < 2)), garden.plant('kelpB', forest.filter((_, i) => i % 4 > 1))].map((mesh) => {
    const root = mesh.geometry.getAttribute('root');
    // It's moved about to suit the screen, so its ball can't be trusted.
    mesh.frustumCulled = false;
    return { mesh, root, home: Float32Array.from(root.array) };
  });
  const growth = garden.bed(reef.bed, [posesFor(small, 1.6)[STOPS.indexOf('projects')], posesFor(small, 1.6)[STOPS.indexOf('questions')]]);
  scene.add(...kelp.map((k) => k.mesh), ...growth);

  /** Everything that lives by a stop, with the middle of its circle. */
  const settled = [...water, ...jellies].map((mesh, i) => ({
    mesh,
    centre: mesh.material.uniforms.uCentre.value as Vector3,
    home: homes[i],
    stop: STOPS.indexOf(homes[i].by),
    school: shoals[sky.length + i].school,
    size: shoals[sky.length + i].size,
  }));
  const all = [...sky, ...water, ...jellies, ...residents, whale, floor];

  /** The jump the dolphins are at, and where it is. */
  let leaps = NaN;
  let leap: Leap | null = null;

  const heads = [...sky, ...water, ...jellies, ...residents, whale].reduce((sum, m) => sum + m.geometry.instanceCount, 0);

  return {
    all,
    heads,
    /** Every school in sight: its name, and the middle of it. The same sums the shader does. */
    schools(time: number) {
      const found: { name: string; x: number; y: number; z: number }[] = [];
      for (const m of [...sky, ...water, ...jellies, ...residents, whale]) {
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
      // By day they keep to the sky beside the words, or on a phone to what's left of it under them.
      (sky[0].material.uniforms.uCentre.value as Vector3).set(portrait ? 1.5 : 11.4, portrait ? 3.6 : 6.6, portrait ? -24 : -15);
      (sky[1].material.uniforms.uCentre.value as Vector3).set(portrait ? 0 : 21, portrait ? 4 : 12, portrait ? -60 : -42);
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
      for (const { root, home } of kelp) {
        for (let i = 0; i < root.count; i++) {
          let [x, , z, tall] = home.subarray(i * 4, i * 4 + 4);
          const leaves = tall * 0.09;
          // Only sideways, because the city is right behind.
          for (let go = 0; go < 3; go++) {
            for (const r of ranges) {
              if (seabed(x, z) + tall < r.low) continue;
              const half = Math.sqrt(Math.max(0, 1 - ((z - r.z) / (r.deep + leaves)) ** 2)) * (r.wide + leaves);
              if (Math.abs(x - r.x) < half) x = r.x + (x < 0 ? -half : half);
            }
          }
          root.setXYZW(i, x, seabed(Math.max(-44, Math.min(44, x)), z), z, tall);
        }
        root.needsUpdate = true;
      }
      return ranges;
    },
    /** Only what could be in sight is drawn. `here` is how much of the dive's own company is about: on a project's page it has swum off, and the page has its own. */
    show(eyeY: number, night: boolean, route: number, here: number) {
      for (const m of sky) m.visible = !night && eyeY > -2;
      // Those on the way up would swim right through the stops on the way down, so they wait their turn. Once it's time to climb, the water is theirs and the whale's.
      const climbing = route > STOPS.indexOf('questions') + 0.1;
      for (const s of settled) {
        s.mesh.visible = here > 0.01 && eyeY < 0.5 && Math.abs(s.centre.y - eyeY) < 12 && (s.home.by === 'message' ? route > s.stop - 0.8 : !climbing);
        const { uSize, uSwim } = s.mesh.material.uniforms;
        if (uSize) uSize.value = s.size * here;
        else (uSwim.value as Vector3).x = s.size * here;
      }
      floor.visible = eyeY < -28;
      for (const { mesh } of kelp) mesh.visible = eyeY < -16;
      for (const mesh of growth) mesh.visible = eyeY < -31;
      for (const mesh of residents) mesh.visible = eyeY < -38;
    },
    /** Moves the whale on, and says where it is while it's about. `route` is null on the way to somewhere else. `seen` has it in front of you at once, to get it ready. */
    pass(dt: number, route: number | null, eye: Vector3, still: boolean, seen: boolean): Vector3 | null {
      const swim = seen ? { x: eye.x, y: eye.y, z: eye.z - 12, ahead: [1, 0] } : company.step(dt, route === null ? null : route - STOPS.indexOf('questions'), eye, still);
      whale.visible = swim !== null;
      if (!swim) return null;
      // The shader reads where it's heading from a circle that's hardly there, so what the circle adds is taken off again.
      const [across, back] = [(-0.1 * swim.ahead[0]) / Math.sin(0.6), (0.1 * swim.ahead[1]) / Math.cos(0.6)];
      (whale.material.uniforms.uCircle.value as Vector3).set(across, 1e-9, back);
      return (whale.material.uniforms.uCentre.value as Vector3).set(swim.x - Math.cos(0.6) * across, swim.y, swim.z - Math.sin(0.6) * back);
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
