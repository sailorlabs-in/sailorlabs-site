import { describe, expect, it } from 'vitest';
import { belowShore, besideLand, BOAT_ROOM, coastAt, type Dive, diveAt, DOLPHIN_ROOM, type Box, type Leap, leapAt, offshore, seenAt, WHALE_ROOM } from './open-water';
import { posesFor, STOPS } from './stops';

const SCREENS = [['a wide screen', false, 1.78], ['a very wide screen', false, 2.35], ['a laptop', false, 1.6], ['a phone', true, 0.46]] as const;
const GOES = 300;

for (const [name, portrait, aspect] of SCREENS) {
  const poses = posesFor(portrait, aspect);
  const { land, islets } = coastAt(portrait, aspect);
  const shores = [land, islets];
  /** Where something is across the picture: -1 is the left edge and 1 the right. */
  const across = (x: number, z: number, eye: { x: number; z: number }) => (x - eye.x) / ((eye.z - z) * Math.tan(Math.PI / 9) * aspect);

  describe(`on ${name}`, () => {
    it('dolphins jump somewhere new each time, in deep water, in sight and clear of the boat and the words', () => {
      const [eye, boat] = [poses[0], { x: portrait ? 0.1 : 4.1, z: portrait ? 0 : -2.2 }];
      // The lines of the paragraph and the buttons, about where they are on the page.
      const words: Box[] = portrait ? [{ left: -0.9, right: 0.9, low: -0.16, high: 0.35 }] : [{ left: -0.84, right: 0.04, low: -0.31, high: -0.17 }, { left: -0.84, right: -0.52, low: -0.39, high: -0.31 }, { left: -0.84, right: -0.36, low: -0.57, high: -0.44 }];
      const seen: Leap[] = [];
      for (let i = 0; i < GOES; i++) {
        const last = seen.at(-1) ?? null;
        const leap = leapAt(portrait, aspect, eye, [boat], words, last);
        expect(offshore(leap.x, leap.z, shores)).toBeGreaterThanOrEqual(DOLPHIN_ROOM);
        expect(Math.hypot(leap.x - boat.x, leap.z - boat.z)).toBeGreaterThanOrEqual(BOAT_ROOM);
        const box = seenAt(leap, eye, aspect);
        for (const w of words) expect(box.left > w.right || box.right < w.left || box.high < w.low || box.low > w.high).toBe(true);
        // Water shows between them and any island behind.
        expect(belowShore(leap.x, leap.z, 1, box.high, eye, shores)).toBeGreaterThanOrEqual(0);
        expect(Math.abs(across(leap.x, leap.z, eye))).toBeLessThan(0.96);
        if (last) expect(Math.hypot(leap.x - last.x, leap.z - last.z)).toBeGreaterThanOrEqual(4);
        seen.push(leap);
      }
      const places = seen.map((l) => across(l.x, l.z, eye));
      expect(Math.max(...places) - Math.min(...places)).toBeGreaterThan(0.5);
      const depths = seen.map((l) => l.z);
      expect(Math.max(...depths) - Math.min(...depths)).toBeGreaterThan(6);
      expect(new Set(seen.map((l) => Math.sign(l.across))).size).toBe(2);
    });

    it('the whale dives in deep water, never where it could seem to touch land', () => {
      const eye = poses[STOPS.indexOf('contact')];
      const form: Box = { left: -0.84, right: -0.13, low: -0.59, high: 0.2 };
      let last: Dive | null = null;
      for (let i = 0; i < GOES; i++) {
        const dive: Dive = diveAt(portrait, aspect, eye, [form], last);
        expect(offshore(dive.x, dive.z, shores)).toBeGreaterThanOrEqual(WHALE_ROOM);
        // A phone has land right across the view. There it dives well this side of it.
        if (portrait) expect(eye.z - dive.z).toBeLessThan(eye.z - land.z - land.r);
        else {
          expect(besideLand(dive.x, dive.z, 0, eye, shores)).toBeGreaterThan(0);
          expect(across(dive.x, dive.z, eye)).toBeGreaterThan(form.right);
        }
        expect(Math.abs(across(dive.x, dive.z, eye))).toBeLessThan(0.8);
        last = dive;
      }
    });
  });
}
