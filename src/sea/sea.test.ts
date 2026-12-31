import { DoubleSide, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { OFFERS } from '../lib/offers';
import { PRODUCTS, PROJECTS } from '../lib/products';
import { MESSAGE_LINKS, STEPS } from '../lib/message';
import { QUESTIONS } from '../lib/questions';
import { createPushes, edgeOf, spotAfter } from '../lib/ticks';
import { createFrameMeter } from './frame-meter';
import { approach, poseAt, routeAt, type Pose } from './journey';
import * as creatures from './creatures';
import { CHARMS } from './charms';
import { foldBoat, pleat, PLEATS, TOKENS } from './paper';
import { BED, SAND, seabed } from './sand';
import { BEATS, beatAt, paperPlaces, rollAt, storyAt } from './scroll';
import { createShy } from './shy';
import { HOMES, placeOf, posesFor, seatAt, STOPS } from './stops';
import { settle } from './submarine';
import { WAVES, waveAt, wavesToGLSL } from './waves';

describe('journey', () => {
  const stops = [{ from: 0, to: 0 }, { from: 100, to: 200 }, { from: 300, to: 300 }];

  it('holds at a stop and moves evenly between them', () => {
    expect([0, 50, 100, 150, 200, 250, 300, 999].map((s) => routeAt(s, stops))).toEqual([0, 0.5, 1, 1, 1, 1.5, 2, 2]);
  });

  it('knows how far each stop is from arriving', () => {
    expect([0, 50, 100, 200, 250, 900].map((s) => approach(s, stops[1], 100))).toEqual([1, 0.5, 0, 0, -0.5, -1]);
  });

  it('passes exactly through every pose, looking down on the way down', () => {
    const at = (y: number): Pose => ({ x: 0, y, z: 0, yaw: 0, pitch: 0 });
    const poses = [at(2), at(-8), at(4)];
    poses.forEach((pose, i) => expect(poseAt(i, poses).y).toBeCloseTo(pose.y));
    expect(poseAt(0.5, poses).pitch).toBeLessThan(0);
    expect(poseAt(1.5, poses).pitch).toBeGreaterThan(0);
    expect(poseAt(9, poses).y).toBeCloseTo(4);
  });
});

describe('paper', () => {
  it('a pleated sheet is flat when open, narrow when shut, and never tears', () => {
    for (const from of [-1, 1] as const) {
      const flat = pleat(0, from);
      expect(flat[PLEATS * 2] - flat[0]).toBeCloseTo(1);
      const shut = pleat(1, from);
      expect(shut[PLEATS * 2] - shut[0]).toBeLessThan(0.2);
      for (const fold of [0, 0.3, 0.6, 1]) {
        const c = pleat(fold, from);
        for (let i = 0; i < PLEATS; i++) {
          expect(Math.hypot(c[i * 2 + 2] - c[i * 2], c[i * 2 + 3] - c[i * 2 + 1])).toBeCloseTo(1 / PLEATS);
        }
      }
    }
  });

  it('every body is made of whole triangles', () => {
    for (const shape of [foldBoat(), ...Object.values(TOKENS).map((fold) => fold()), ...Object.values(CHARMS).flatMap((make) => make().map((piece) => piece.shape)), ...Object.values(creatures).map((make) => make())]) {
      expect(shape.length).toBeGreaterThan(0);
      expect(shape.length % 9).toBe(0);
      expect(shape.every(Number.isFinite)).toBe(true);
    }
  });
});

describe('the message', () => {
  const places = paperPlaces();
  const sides = (shape: Float32Array) =>
    Array.from({ length: shape.length / 9 }, (_, t) =>
      [0, 1, 2].map((v) => {
        const [a, b] = [t * 9 + v * 3, t * 9 + ((v + 1) % 3) * 3];
        return Math.hypot(shape[a] - shape[b], shape[a + 1] - shape[b + 1], shape[a + 2] - shape[b + 2]);
      }),
    ).flat();

  it('rolls up without stretching the paper, and never jumps', () => {
    const flat = sides(rollAt(0, places));
    for (const k of [0.2, 0.5, 0.8, 1]) expect(Math.max(...sides(rollAt(k, places)).map((long, i) => Math.abs(long - flat[i])))).toBeLessThan(0.02);
    for (let k = 0; k < 1; k += 0.01) {
      const [a, b] = [rollAt(k, places), rollAt(k + 0.01, places)];
      expect(a.reduce((most, v, i) => Math.max(most, Math.abs(v - b[i])), 0)).toBeLessThan(0.05);
    }
  });

  it('is rolled small enough for the neck of the flask before it goes in', () => {
    const dropping = [...Array(400).keys()].map((i) => (i / 400) * BEATS).find((t) => storyAt(t).drop > 0.02)!;
    const roll = rollAt(storyAt(dropping).roll, places);
    for (let i = 0; i < roll.length; i += 3) expect(Math.hypot(roll[i], roll[i + 2])).toBeLessThan(0.33);
  });

  it('has one step for reading the letter and one for every change', () => {
    expect(STEPS).toHaveLength(BEATS + 1);
    expect(beatAt(0, STEPS.length)).toBe(0);
    expect(beatAt(0.199, STEPS.length)).toBe(0);
    expect(beatAt(0.59, STEPS.length)).toBe(2);
    expect(beatAt(1, STEPS.length)).toBe(BEATS);
  });
});

describe('one tick, one section', () => {
  const spots = [{ from: 0, to: 0 }, { from: 1000, to: 1000 }, { from: 2000, to: 2900 }, { from: 4000, to: 8000, plays: 6 }, { from: 9000, to: 9000 }];

  it('goes all the way down and all the way back up, one at a time', () => {
    const walk = (y: number, way: 1 | -1) => {
      const seen: number[] = [];
      for (let next = spotAfter(spots, y, way); next; next = spotAfter(spots, y, way)) seen.push((y = next.y));
      return seen;
    };
    expect(walk(0, 1)).toEqual([1000, 2000, 4000, 9000]);
    expect(walk(9000, -1)).toEqual([8000, 2900, 1000, 0]);
    // From anywhere in between, or halfway through something that plays.
    expect(walk(5000, 1)).toEqual([9000]);
    expect(walk(5000, -1)).toEqual([2900, 1000, 0]);
    expect(walk(1400, -1)).toEqual([1000, 0]);
  });

  it('sets off from the edge of what it shows, but never skips something that plays', () => {
    const [still, plays] = [{ from: 100, to: 200 }, { from: 300, to: 900, plays: 6 }];
    expect([edgeOf([still, plays], 100, 1), edgeOf([still, plays], 200, -1), edgeOf([still, plays], 250, 1), edgeOf([still, plays], 500, 1)]).toEqual([200, 100, 250, 500]);
  });

  it('counts a trackpad flick once, tail and all', () => {
    const push = createPushes();
    const flick = [4, 20, 60, 85, 80, 70, 55, 40, 28, 18, 11, 6, 3, 2, 1];
    const count = (from: number) => flick.filter((d, i) => push(d, from + i * 16).fresh).length;
    // It gathers speed for a moment. After that it's all the same push.
    flick.slice(0, 4).forEach((d, i) => push(d, i * 16));
    expect(flick.slice(4).filter((d, i) => push(d, 64 + i * 16).fresh)).toHaveLength(0);
    expect(count(1000)).toBeGreaterThan(0);
  });
});

describe('water', () => {
  it('slopes match the surface, and the shader has every wave', () => {
    const [x, z, t, d] = [1.3, -4.2, 7.7, 1e-5];
    const { slopeX, slopeZ } = waveAt(x, z, t);
    expect((waveAt(x + d, z, t).y - waveAt(x - d, z, t).y) / (2 * d)).toBeCloseTo(slopeX, 6);
    expect((waveAt(x, z + d, t).y - waveAt(x, z - d, t).y) / (2 * d)).toBeCloseTo(slopeZ, 6);
    expect(wavesToGLSL().match(/sin\(/g)).toHaveLength(WAVES.length);
  });
});

it('sand is measured where it is drawn', () => {
  const ground = new PlaneGeometry(SAND.wide, SAND.deep, SAND.across, SAND.back).rotateX(-Math.PI / 2).translate(0, 0, SAND.z);
  const corners = ground.getAttribute('position');
  for (let i = 0; i < corners.count; i++) corners.setY(i, seabed(corners.getX(i) + 1e-6, corners.getZ(i) + 1e-6));
  const floor = new Mesh(ground, new MeshBasicMaterial({ side: DoubleSide }));
  for (const [x, z] of [[-4.6, 3.4], [-6.1, 2.2], [-3.3, 4.9], [0.2, -7.7], [11.9, -20.1]]) {
    const [hit] = new Raycaster(new Vector3(x, 0, z), new Vector3(0, -1, 0)).intersectObject(floor);
    expect(hit.point.y).toBeCloseTo(seabed(x, z), 4);
    expect(Math.abs(hit.point.y - BED)).toBeLessThan(1.3);
  }
});

describe('who lives where', () => {
  it('has the stops in the order of the page', () => {
    expect(STOPS).toEqual(['top', 'provide', ...PRODUCTS.map((p) => p.id), 'projects', 'questions', 'message', 'contact']);
  });

  it('gives every stop under water animals of its own, in the picture and off the words', () => {
    for (const [portrait, aspect] of [[false, 1.6], [false, 1.33], [true, 0.46]] as const) {
      const poses = posesFor(portrait, aspect);
      const camera = new PerspectiveCamera(40, aspect);
      const lived = new Set<string>();
      for (const home of Object.values(HOMES)) {
        const { x, y, z, yaw, pitch } = poses[STOPS.indexOf(home.by)];
        camera.position.set(x, y, z);
        camera.rotation.set(pitch, yaw, 0, 'YXZ');
        camera.updateMatrixWorld();
        const place = placeOf(home, poses, portrait);
        const at = new Vector3(place.x, place.y, place.z).project(camera);
        expect(Math.max(Math.abs(at.x), Math.abs(at.y))).toBeLessThan(0.95);
        // On a wide screen the words are on the left, except beside every second product.
        if (!portrait) expect(Math.sign(at.x)).toBe(home.by === 'ejsviewer' || home.by === 'relayflow' ? -1 : 1);
        lived.add(home.by);
      }
      expect([...lived].toSorted()).toEqual(STOPS.slice(1, -1).toSorted());
    }
  });
});

describe('shy fish', () => {
  const eye = { x: 0, y: 0, z: 0 };
  const home = (_: number, into: number[]) => void into.splice(0, 3, 0.02, 0, -6);
  const swim = (seconds: number, fps: number, pointer: (t: number) => { x: number; w: number }) => {
    const shy = createShy(1, 1);
    let [furthest, jump] = [0, 0];
    for (let t = 0; t < seconds; t += 1 / fps) {
      const { x, w } = pointer(t);
      const length = Math.hypot(x, 6);
      const before = shy.strayed[0];
      shy.step(1 / fps, { eye, scare: { x: x / length, y: 0, z: -6 / length, w }, balls: [] }, home);
      jump = Math.max(jump, Math.abs(shy.strayed[0] - before));
      furthest = Math.max(furthest, Math.abs(shy.strayed[0]));
    }
    return { shy, furthest, jump };
  };

  it('get out of the way without a jump, even when the pointer runs right over them', () => {
    const { furthest, jump } = swim(3, 60, (t) => ({ x: Math.sin(t * 9) * 3, w: 2.6 }));
    expect(furthest).toBeGreaterThan(0.4);
    expect(jump).toBeLessThan(0.09);
  });

  it('never touch the submarine, however fast it comes', () => {
    for (const speed of [0.5, 4, 20]) {
      const shy = createShy(1, 1.2);
      let nearest = 9;
      for (let t = -3; t < 3; t += 1 / 60) {
        const boat = { x: 0.02 + t * speed, y: 0.01, z: -6 };
        shy.step(1 / 60, { eye, scare: { x: 0, y: 0, z: 1, w: 0 }, balls: [{ ...boat, r: 0 }] }, home);
        nearest = Math.min(nearest, Math.hypot(0.02 + shy.strayed[0] - boat.x, shy.strayed[1] - boat.y, shy.strayed[2] - 6 - boat.z));
      }
      expect(nearest).toBeGreaterThan(1.2 * 0.69);
    }
  });

  it('go home when left alone, at any frame rate', () => {
    for (const fps of [20, 60, 144]) {
      const { shy, furthest } = swim(8, fps, (t) => ({ x: 0, w: t < 1 ? 1 : 0 }));
      expect(furthest).toBeGreaterThan(0.2);
      expect(Math.abs(shy.strayed[0])).toBeLessThan(0.02);
    }
  });
});

describe('the submarine', () => {
  it('leaves and arrives gently between any two stops', () => {
    for (const portrait of [true, false]) {
      const step = 0.01;
      for (let route = step; route < STOPS.length - 1 - step; route += step) {
        const [a, b, c] = [-step, 0, step].map((d) => seatAt(route + d, portrait));
        for (const key of ['x', 'y', 'size'] as const) {
          expect(Math.abs(c[key] - b[key])).toBeLessThan(0.08);
          // No kink: its speed hardly changes from one step to the next.
          expect(Math.abs(c[key] - 2 * b[key] + a[key])).toBeLessThan(0.006);
        }
      }
    }
  });

  it('settles without a jolt or going too far, at any frame rate', () => {
    const run = (fps: number) => {
      const what = { at: 0, rate: 0 };
      let most = 0;
      for (let i = 0; i < fps; i++) {
        settle(what, 1, 5, 1 / fps);
        most = Math.max(most, what.at);
      }
      expect(most).toBeLessThanOrEqual(1);
      return what.at;
    };
    expect(run(20)).toBeCloseTo(run(144), 6);
    expect(run(60)).toBeGreaterThan(0.95);
  });
});

it('the frame meter reports the median and skips tab switches', () => {
  const readings: number[] = [];
  const meter = createFrameMeter((fps) => readings.push(fps), 5);
  [1000, 1020, 1040, 1060, 9000, 9020, 9100].forEach((t) => meter.tick(t));
  expect(readings).toEqual([50]);
});

it('everything we say we provide is on the page', () => {
  const stops = new Set(PRODUCTS.map((p) => `#${p.id}`));
  const seen = OFFERS.flatMap((o) => o.see.map((l) => l.url)).filter((url) => url.startsWith('#'));
  expect(seen.toSorted()).toEqual([...stops].toSorted());
});

it('every product and project links somewhere secure', () => {
  const links = [...PRODUCTS.flatMap((p) => [p.url, ...p.links.map((l) => l.url)]), ...PROJECTS.flatMap((p) => p.links.map((l) => l.url)), ...MESSAGE_LINKS.map((l) => l.url), ...QUESTIONS.flatMap((q) => q.links.map((l) => l.url)).filter((url) => !url.startsWith('#'))];
  for (const link of links) expect(new URL(link).protocol).toBe('https:');
  expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
});
