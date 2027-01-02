import { describe, expect, it } from 'vitest';
import { SUBJECTS } from '../lib/studies';
import { NOWHERE, spotsOf } from './places';
import { BED, SAND, seabed } from './sand';
import { posesFor } from './stops';
import { secondsFor, tripAt, type View3 } from './trip';

const flat = { right: 0, up: 0 };
const rest: View3 = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, ...flat };
const ends = (portrait: boolean): View3[] => {
  const poses = posesFor(portrait, portrait ? 0.46 : 1.6);
  const spots = [...spotsOf(SUBJECTS, poses).values()];
  // The camera stands some way in front of each model.
  return [...poses, NOWHERE, ...spots.map((s) => ({ x: s.x + Math.sin(s.yaw) * 9, y: s.y + 1, z: s.z + Math.cos(s.yaw) * 9, yaw: s.yaw, pitch: -0.1 }))].map((p) => ({ ...p, ...flat }));
};

describe('a trip', () => {
  it('takes between 1.2 and 2.5 seconds, leaves from where it was and ends where it should', () => {
    for (const a of ends(false)) {
      for (const b of ends(false)) {
        const seconds = secondsFor(a, b);
        expect(seconds).toBeGreaterThanOrEqual(1.2);
        expect(seconds).toBeLessThanOrEqual(2.5);
        const [start, end] = [tripAt({ from: a, speed: rest, seconds }, b, 0), tripAt({ from: a, speed: rest, seconds }, b, seconds)];
        for (const key of ['x', 'y', 'z'] as const) {
          expect(start[key]).toBeCloseTo(a[key], 5);
          expect(end[key]).toBeCloseTo(b[key], 5);
        }
      }
    }
  });

  it('never goes through the sand', () => {
    for (const portrait of [false, true]) {
      const all = ends(portrait);
      for (const a of all) for (const b of all) {
        const seconds = secondsFor(a, b);
        for (let t = 0; t <= seconds; t += seconds / 40) {
          const { x, y, z } = tripAt({ from: a, speed: rest, seconds }, b, t);
          if (z < SAND.z + SAND.deep / 2) expect(y).toBeGreaterThan(seabed(x, z) + 0.9);
          else expect(y).toBeGreaterThan(BED + 1);
        }
      }
    }
  });

  it('turns round without a jolt when a second link is followed halfway', () => {
    const [a, b, c] = [ends(false)[2], ends(false)[14], ends(false)[17]];
    const first = { from: a, speed: rest, seconds: secondsFor(a, b) };
    const step = 1 / 120;
    const [before, now] = [tripAt(first, b, 0.7 - step), tripAt(first, b, 0.7)];
    const speed = Object.fromEntries(Object.keys(rest).map((k) => [k, (now[k as keyof View3] - before[k as keyof View3]) / step])) as unknown as View3;
    const second = { from: now, speed, seconds: secondsFor(now, c) };
    const after = tripAt(second, c, step);
    for (const key of ['x', 'y', 'z'] as const) expect(Math.abs(after[key] - now[key] - (now[key] - before[key]))).toBeLessThan(0.03);
  });

  it('keeps every model well clear of the others', () => {
    const spots = [...spotsOf(SUBJECTS, posesFor(false, 1.6)).values()];
    spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeGreaterThan(5)));
  });
});
