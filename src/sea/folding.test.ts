import { expect, it } from 'vitest';
import { CORNERS, foldedAt, FOLDING, SHEET } from './folding';
import { foldBoat } from './paper';

const corner = (out: Float32Array, i: number) => [out[i * 3], out[i * 3 + 1], out[i * 3 + 2]] as const;
const apart = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

it('starts as one flat sheet, the size of a letter', () => {
  const flat = foldedAt(0);
  const [xs, ys, zs] = [0, 1, 2].map((axis) => Array.from(flat.filter((_, i) => i % 3 === axis)));
  expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(SHEET.wide, 3);
  expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(SHEET.high, 3);
  for (const z of zs) expect(Math.abs(z)).toBeLessThan(0.01);
  // Every part of it is covered once.
  let area = 0;
  for (let i = 0; i < CORNERS.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => corner(flat, i + k));
    area += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  }
  expect(area).toBeCloseTo(SHEET.wide * SHEET.high, 2);
});

it('never stretches while it is being folded', () => {
  const flat = foldedAt(0);
  for (let t = 0; t <= 1.95; t += 0.05) {
    const now = foldedAt(t);
    for (let i = 0; i < CORNERS.length; i += 3)
      for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) expect(Math.abs(apart(corner(now, i + a), corner(now, i + b)) - apart(corner(flat, i + a), corner(flat, i + b)))).toBeLessThan(0.05);
  }
});

it('ends as the boat that sails off with it', () => {
  const key = (p: readonly number[]) => p.map((n) => (Math.abs(n) < 1e-4 ? 0 : n).toFixed(2)).join();
  const end = foldedAt(FOLDING);
  const made = new Set(CORNERS.map((_, i) => key(corner(end, i))));
  const boat = foldBoat();
  for (let i = 0; i < boat.length / 3; i++) expect(made).toContain(key(corner(boat, i)));
});
