import { describe, expect, it } from 'vitest';
import { OFFERS } from '../lib/offers';
import { PRODUCTS, PROJECTS } from '../lib/products';
import { createFrameMeter } from './frame-meter';
import { approach, poseAt, routeAt, type Pose } from './journey';
import * as creatures from './creatures';
import { CHARMS, foldBoat, pleat, PLEATS, TOKENS } from './paper';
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
    for (const shape of [foldBoat(), ...Object.values(TOKENS).map((fold) => fold()), ...Object.values(CHARMS).map((fold) => fold()), ...Object.values(creatures).map((make) => make())]) {
      expect(shape.length).toBeGreaterThan(0);
      expect(shape.length % 9).toBe(0);
      expect(shape.every(Number.isFinite)).toBe(true);
    }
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
  const links = [...PRODUCTS.flatMap((p) => [p.url, ...p.links.map((l) => l.url)]), ...PROJECTS.flatMap((p) => p.links.map((l) => l.url))];
  for (const link of links) expect(new URL(link).protocol).toBe('https:');
  expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
});
