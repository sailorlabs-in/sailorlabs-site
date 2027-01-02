import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { easeParts, LEVELS_OF_FINISH, metresOf } from './finish';
import { qualityFor } from './quality';

test('only cards known to be strong get the rich sea', () => {
  const big = { small: false };
  expect(qualityFor('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)', big)).toBe('rich');
  expect(qualityFor('ANGLE (Intel, Intel(R) UHD Graphics 770 Direct3D11 vs_5_0 ps_5_0, D3D11)', big)).toBe('plain');
  expect(qualityFor('ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)', big)).toBe('plain');
  expect(qualityFor('NVIDIA GeForce RTX 3060', { small: true })).toBe('plain');
  expect(qualityFor('', { small: false, asked: 'rich' })).toBe('rich');
  expect(qualityFor('', { small: false, asked: 'nonsense' })).toBe('plain');
});

test('the finishing pass fades its parts one level at a time', () => {
  const parts = { shade: 1, light: 1, glow: 1, paint: 1 };
  easeParts(parts, 2, 0.35);
  expect(parts.glow).toBeCloseTo(0.5);
  expect(parts.shade).toBe(1);
  easeParts(parts, 0, 9);
  expect(parts).toEqual({ shade: 0, light: 0, glow: 0, paint: 0 });
  expect(LEVELS_OF_FINISH.map((l) => l.shade + l.light + l.glow + l.paint)).toEqual([0, 2, 3, 4]);
});

test('the depth picture is read back in metres', () => {
  const [near, far] = [0.1, 220];
  expect(metresOf(0, near, far)).toBeCloseTo(near);
  expect(metresOf(1, near, far)).toBeCloseTo(far);
});

test('no shader takes a slope inside a branch', () => {
  // On Windows that makes every pixel run both sides of it.
  for (const file of readdirSync('src/sea').filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts')))
    for (const [i, line] of readFileSync(`src/sea/${file}`, 'utf8').split('\n').entries()) expect.soft(/\bif \(.*(dFdx|dFdy|fwidth)/.test(line), `${file}:${i + 1}`).toBe(false);
});
