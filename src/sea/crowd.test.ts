import { type InstancedBufferGeometry, type Mesh, PerspectiveCamera, Scene, type ShaderMaterial, Vector3, Vector4 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PRODUCTS } from '../lib/products';
import { createCity } from './city';
import { poseAt } from './journey';
import { createLife } from './life';
import { berthAt, boatRoom, COURIER, crowding, RIDING, submarineRoom, surfacedOn } from './mooring';
import { BED } from './sand';
import { type Ball, roomFor, type School, type Wall } from './shy';
import { posesFor, seatAt, STOPS } from './stops';

const FIRST = STOPS.indexOf(PRODUCTS[0].id as (typeof STOPS)[number]);
const calm = new Vector4(0, 0, -1, 0);

/** The sheet and the submarine as they are at a place on the route. */
function setting(route: number, portrait: boolean, aspect: number) {
  const camera = new PerspectiveCamera(40, aspect);
  const pose = poseAt(route, posesFor(portrait, aspect));
  camera.position.set(pose.x, pose.y, pose.z);
  camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
  camera.updateMatrixWorld();
  const at = (x: number, y: number, away: number) => {
    const high = away * Math.tan(Math.PI / 9);
    return new Vector3(x * high * aspect, y * high, -away).applyMatrix4(camera.matrixWorld);
  };
  const seat = seatAt(route, portrait);
  const balls: Ball[] = [{ ...at(seat.x, seat.y, seat.away), r: 0.16 + (1.37 * seat.size * seat.away) / 5 }];
  const stop = Math.round(route);
  const walls: Wall[] = [];
  if (stop >= FIRST && stop < FIRST + PRODUCTS.length) {
    const axis = (k: number) => new Vector3().setFromMatrixColumn(camera.matrixWorld, k);
    const wide = portrait ? 0.9 : 1.75;
    walls.push({ at: at(portrait ? 0 : (stop - FIRST) % 2 ? -0.4 : 0.4, portrait ? 0.4 : 0, 6), right: axis(0), up: axis(1), out: axis(2), wide, high: wide / 1.6 });
  }
  return { eye: camera.position, balls, walls };
}

/** How far into each other the worst two are, as a share of the room they need, and how far anyone is into a sheet or a ball. */
function worst(schools: readonly School[], balls: readonly Ball[], walls: readonly Wall[]) {
  let [pair, solid] = [0, 0];
  const all = schools.flatMap((s) => Array.from({ length: s.count }, (_, i) => ({ s, i, p: new Vector3().fromArray(s.home, i * 3).add(new Vector3().fromArray(s.strayed, i * 3)) })));
  const way = new Vector3();
  all.forEach((a, n) => {
    for (const b of all.slice(0, n)) {
      const far = way.subVectors(a.p, b.p).length();
      way.divideScalar(far);
      const need = roomFor(a.s, a.i, way.x, way.y, way.z) + roomFor(b.s, b.i, way.x, way.y, way.z);
      pair = Math.max(pair, 1 - far / need);
    }
    for (const ball of balls) {
      const far = way.copy(a.p).sub(ball as unknown as Vector3).length();
      way.divideScalar(far);
      solid = Math.max(solid, ball.r + roomFor(a.s, a.i, way.x, way.y, way.z) - far);
    }
    for (const w of walls) {
      way.subVectors(a.p, w.at as Vector3);
      const near = way.dot(w.out as Vector3);
      if (Math.abs(way.dot(w.right as Vector3)) > w.wide || Math.abs(way.dot(w.up as Vector3)) > w.high) continue;
      solid = Math.max(solid, near + roomFor(a.s, a.i, w.out.x, w.out.y, w.out.z));
    }
  });
  return { pair, solid };
}

describe('nobody goes through anybody', () => {
  // The same animals every time, or this would pass or fail by luck.
  beforeEach(() => {
    let seed = Number(process.env.SEED ?? 7);
    vi.spyOn(Math, 'random').mockImplementation(() => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    });
  });
  afterEach(() => vi.restoreAllMocks());

  for (const [name, portrait, aspect] of [['a wide screen', false, 1.6], ['a phone', true, 0.46]] as const) {
    it(`at every stop on ${name}`, () => {
      const life = createLife(new Scene(), {}, portrait);
      life.settle(posesFor(portrait, aspect), portrait);
      let time = 0;
      for (let stop = 1; stop < STOPS.length - 1; stop++) {
        const { eye, balls, walls } = setting(stop, portrait, aspect);
        life.show(eye.y, stop > 9, stop, 1);
        let [pair, solid] = [0, 0];
        for (let i = 0; i < 25 * 30; i++) {
          life.flee(1 / 30, (time += 1 / 30), eye, calm, balls, walls);
          if (i % 10) continue;
          const found = worst(life.swimming(), balls, walls);
          pair = Math.max(pair, found.pair);
          solid = Math.max(solid, found.solid);
        }
        // The room each one gets is a little more than its body, so this much is still clear.
        expect.soft(pair, `${STOPS[stop]}: two animals`).toBeLessThan(0.15);
        expect.soft(solid, `${STOPS[stop]}: an animal and something solid`).toBeLessThan(0.15);
      }
    }, 30_000);
  }

  it('puts everyone in a clear place at once when nothing moves', () => {
    const life = createLife(new Scene(), {}, false);
    life.settle(posesFor(false, 1.6), false);
    for (let stop = 1; stop < STOPS.length - 1; stop++) {
      const { eye, balls, walls } = setting(stop, false, 1.6);
      life.show(eye.y, stop > 9, stop, 1);
      life.flee(0, 4, eye, calm, balls, walls);
      const { pair, solid } = worst(life.swimming(), balls, walls);
      expect.soft(pair, STOPS[stop]).toBeLessThan(0.15);
      expect.soft(solid, STOPS[stop]).toBeLessThan(0.15);
    }
  });

  it('keeps towers and kelp out of the water they swim in', () => {
    for (const [portrait, aspect] of [[false, 1.6], [true, 0.46]] as const) {
      const [scene, life] = [new Scene(), createLife(new Scene(), {}, false)];
      const ranges = life.settle(posesFor(portrait, aspect), portrait);
      const city = createCity(scene, {}, BED, ['#000000', '#ffffff', '#ffffff', '#ffffff'], false);
      city.clear(ranges);
      const { geometry } = city.all[0] as Mesh<InstancedBufferGeometry, ShaderMaterial>;
      const [plot, rise] = [geometry.getAttribute('plot'), geometry.getAttribute('rise')];
      for (let i = 0; i < plot.count; i++) {
        for (const r of ranges) {
          if (((plot.getX(i) - r.x) / r.wide) ** 2 + ((plot.getY(i) - r.z) / r.deep) ** 2 > 1) continue;
          expect(rise.getX(i) + rise.getY(i)).toBeLessThan(Math.max(r.low, BED + 1) + 0.01);
        }
      }
    }
  });
});

describe('the harbour at night', () => {
  for (const [name, portrait, aspect] of [['a wide screen', false, 1.6], ['a small laptop', false, 1.33], ['a phone', true, 0.46]] as const) {
    it(`gives every boat clear water on ${name}`, () => {
      const boats = PRODUCTS.map((_, i) => {
        const { x, z } = berthAt(i, portrait, aspect);
        return boatRoom(x, z, RIDING, 0.8);
      });
      const { x, z, size } = surfacedOn(portrait, aspect, posesFor(portrait, aspect)[STOPS.length - 1]);
      const letter = COURIER(portrait, aspect);
      const all = [submarineRoom(x, z, size), ...boats, boatRoom(letter.x, letter.z, RIDING, 0.8)];
      all.forEach((a, i) => all.slice(0, i).forEach((b, j) => expect.soft(crowding(a, b).gap, `${i} and ${j}`).toBe(0)));
    });
  }
});
