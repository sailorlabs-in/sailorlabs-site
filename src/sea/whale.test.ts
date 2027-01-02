import { describe, expect, it } from 'vitest';
import { poseAt } from './journey';
import { posesFor, STOPS } from './stops';
import { createWhale } from './whale';

const poses = posesFor(false, 1.6);
const QUESTIONS = STOPS.indexOf('questions');
const STEP = 1 / 60;

/** Swims along while the page goes through `route`, which is told how many seconds have passed. */
function follow(seconds: number, route: (t: number) => number) {
  const whale = createWhale();
  const seen: ({ t: number; x: number; y: number; z: number; ahead: number[] } | null)[] = [];
  for (let t = 0; t < seconds; t += STEP) {
    const swim = whale.step(STEP, route(t), poseAt(QUESTIONS + route(t), poses), false);
    seen.push(swim && { t, ...swim, ahead: [...swim.ahead] });
  }
  return seen;
}

describe('the whale', () => {
  it('stays for as long as you read about the message', () => {
    const seen = follow(180, (t) => Math.min(1, t / 4.2));
    const first = seen.findIndex(Boolean);
    expect(first * STEP).toBeLessThan(0.5);
    expect(seen.slice(first).every(Boolean)).toBe(true);
  });
  it('never jumps, and never turns on the spot', () => {
    const seen = follow(90, (t) => Math.min(1, t / 4.2) + Math.min(0.9, Math.max(0, t - 80) / 3)).filter((s) => s !== null);
    for (let i = 1; i < seen.length; i++) {
      const [a, b] = [seen[i - 1], seen[i]];
      expect(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)).toBeLessThan(14 * STEP);
      expect(a.ahead[0] * b.ahead[0] + a.ahead[1] * b.ahead[1]).toBeGreaterThan(Math.cos(1.1 * STEP));
    }
  });
  it('keeps out of the city, which starts at -12.8 and ends well below', () => {
    for (const swim of follow(120, () => 1)) if (swim && swim.z < -9) expect(swim.y).toBeGreaterThan(-17);
  });
  it('goes once you are back on the seabed or out of the water', () => {
    expect(follow(12, (t) => (t < 6 ? 1 : Math.max(0, 1 - (t - 6) / 3))).at(-1)).toBeNull();
    expect(follow(12, (t) => (t < 6 ? 1 : Math.min(2, 1 + (t - 6) / 3))).at(-1)).toBeNull();
  });
});
