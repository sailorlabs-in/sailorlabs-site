import { describe, expect, it } from 'vitest';
import { HOST, plantPatch, plantReef, type Root } from './garden';
import { grow, MOULD_NAMES, type MouldName } from './grown';
import { DEN, seabed } from './sand';

const moulds = Object.fromEntries(MOULD_NAMES.map((name) => [name, grow(name, 0.3)]));
const rooted = (bed: Partial<Record<MouldName, Root[]>>) => Object.entries(bed).flatMap(([name, roots]) => roots!.map((root) => ({ name: name as MouldName, ...root })));

describe('what grows', () => {
  it('has a proper shape for every mould, about a metre big and standing on its foot', () => {
    for (const name of MOULD_NAMES) {
      const { position, index, wide, high } = moulds[name];
      const count = position.length / 3;
      expect.soft(position.every(Number.isFinite), name).toBe(true);
      expect.soft(Math.max(...index), name).toBeLessThan(count);
      expect.soft(high, name).toBeGreaterThan(0.05);
      expect.soft(high, name).toBeLessThan(1.5);
      expect.soft(wide, name).toBeLessThan(1.5);
      let low = 0;
      for (let i = 1; i < position.length; i += 3) low = Math.min(low, position[i]);
      // A little of it is under the sand, so it never floats on a slope.
      expect.soft(low, name).toBeGreaterThan(-0.5);
    }
  });
  it('keeps the foot of a table coral under its top', () => {
    // The top is a dish at 0.62 at most, and its fingers stand about a tenth above it.
    for (const name of ['tableA', 'tableB'] as const) expect(moulds[name].high, name).toBeLessThan(0.78);
  });
  it('grows the same again from the same seed, and differently from another', () => {
    expect(grow('staghornA', 0.3).position).toEqual(moulds.staghornA.position);
    const [a, b] = [moulds.staghornA.position, moulds.staghornB.position];
    expect(a.length === b.length && a.every((v, i) => v === b[i])).toBe(false);
  });
});

describe('the reef', () => {
  for (const small of [false, true]) {
    const all = rooted(plantReef(small ? 0.55 : 1).bed);
    it(`has no two alike${small ? ' on a phone' : ''}`, () => {
      const seen = new Set(all.map(({ name, size, turn, at }) => `${name} ${size.toFixed(3)} ${(turn ?? at[0]).toFixed(2)}`));
      expect(seen.size).toBe(all.length);
    });
    it(`leaves the octopus its room${small ? ' on a phone' : ''}`, () => {
      for (const { name, at: [x, , z], size } of all) {
        if (x === HOST.x && z === HOST.z) continue;
        expect.soft(Math.hypot(x - DEN.x, z - DEN.z), `${name} at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeGreaterThan(DEN.room + 0.2 * size);
      }
    });
    it(`has nothing under the sand or adrift over it${small ? ' on a phone' : ''}`, () => {
      for (const { name, at: [x, y, z], size } of all) {
        expect.soft(y + moulds[name].high * size, name).toBeGreaterThan(seabed(x, z));
        expect.soft(y, name).toBeLessThan(seabed(x, z) + 5);
      }
    });
  }
  it('keeps the sand clear under a model', () => {
    for (const { name, at: [x, , z], size } of rooted(plantPatch(26, 3, 1).bed)) expect.soft(Math.hypot(x - 26, z - 3), name).toBeGreaterThan(4 - 0.2 * size);
  });
});
