import { describe, expect, it } from 'vitest';
import { checkLetter, LIMITS, mailto } from './letter';
import { createLimit } from './limit';
import { createLoading } from './loading';
import { PHRASE, SCALE, writePhrase } from './music';
import { cryOf, songOf } from './surroundings';
import { createRope } from './rope';

describe('letter', () => {
  const good = { name: 'Asha', email: 'asha@example.com', message: 'Hello' };

  it('accepts a proper letter and tidies it', () => {
    expect(checkLetter({ ...good, name: '  Asha \r\nBcc: x ' })).toEqual({ letter: { ...good, name: 'Asha Bcc: x' }, mistakes: {} });
  });

  it('says what is wrong, for anything at all', () => {
    expect(Object.keys(checkLetter({}).mistakes)).toEqual(['name', 'email', 'message']);
    expect(Object.keys(checkLetter({ name: 4, email: {}, message: null }).mistakes)).toHaveLength(3);
    for (const email of ['asha', 'asha@', '@example.com', 'a b@example.com', 'a@b', 'a@b.com, c@d.com', 'a@b.com\nBcc: c@d.com', '<a@b.com>']) {
      expect(checkLetter({ ...good, email }).mistakes.email, email).toBeTruthy();
    }
    for (const email of ['first.last+tag@mail.example.co.in', "o'neil@example.com"]) expect(checkLetter({ ...good, email }).mistakes, email).toEqual({});
    expect(checkLetter({ ...good, message: 'x'.repeat(LIMITS.message + 3) }).mistakes.message).toContain('3 characters');
  });

  it('carries the letter over to a mail app', () => {
    const link = new URL(mailto('to@example.com', { ...good, message: 'A & B?\nC' }));
    expect(link.pathname).toBe('to@example.com');
    expect(link.searchParams.get('body')).toBe('A & B?\nC');
  });
});

it('the limit holds, for each key alone, and lets go again', () => {
  let now = 0;
  const allow = createLimit(2, 100, () => now);
  expect([allow('a'), allow('a'), allow('a'), allow('b')]).toEqual([true, true, false, true]);
  now = 101;
  expect(allow('a')).toBe(true);
});

it('loading counts real work and ends once', () => {
  let now = 0;
  const loading = createLoading(() => now);
  expect(loading.progress).toBe(0);
  loading.begin('shaders');
  now = 40;
  loading.report('shaders', 5, 10);
  expect(loading.progress).toBeCloseTo(0.2);
  loading.report('shaders', 10, 10);
  expect(loading.steps[2].took).toBe(40);
  for (const id of ['engine', 'build', 'prints', 'dive'] as const) loading.report(id, 1);
  expect(loading.progress).toBe(1);
  loading.finish('ready');
  loading.finish('failed');
  expect(loading.outcome).toBe('ready');
});

it('the rope settles hanging at its length, and never flies apart', () => {
  const rope = createRope(26);
  rope.reset(50, 100, 130);
  const away = { x: -999, y: -999 };
  // Yanked out and back in, far faster than anyone scrolls.
  for (let i = 0; i < 300; i++) rope.step(1 / 60, i % 40 < 20 ? 600 : 40, i / 60, away);
  for (let i = 0; i < 600; i++) rope.step(1 / 60, 400, 5 + i / 60, away);
  const end = rope.points[25];
  expect(rope.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
  expect(Math.abs(end.y - 500)).toBeLessThan(30);
  expect(Math.abs(end.x - 50)).toBeLessThan(40);
});

it('gulls and whales keep to the voices they have', () => {
  let seed = 11;
  const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 300; n++) {
    const [cry, song] = [cryOf(dice), songOf(dice)];
    for (const [calls, low, high] of [[cry, 500, 1700], [song, 70, 750]] as const)
      for (const { at, lasts, pitch, force } of calls) {
        expect(at >= 0 && lasts > 0 && force > 0 && force <= 1).toBe(true);
        for (const f of pitch) expect(f > low && f < high).toBe(true);
      }
    // A whale takes its time, and never talks over itself.
    for (let i = 1; i < song.length; i++) expect(song[i].at).toBeGreaterThan(song[i - 1].at + song[i - 1].lasts);
    expect(song.at(-1)!.at).toBeGreaterThan(8);
  }
});

it('the music keeps to its scale and its bar, and leaves plenty of silence', () => {
  let most = 0;
  let total = 0;
  // The same dice every time, or a phrase with an unlucky lot of notes fails one run in many.
  let seed = 5;
  const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 400; n++) {
    const notes = writePhrase(n, dice);
    most = Math.max(most, notes.length);
    total += notes.length;
    for (const { at, pitch, force } of notes) {
      expect(SCALE).toContain(pitch);
      expect(at >= 0 && at < PHRASE && force > 0 && force <= 1).toBe(true);
    }
  }
  expect(most).toBeLessThan(13);
  expect(total / 400).toBeGreaterThan(2);
  expect(total / 400).toBeLessThan(6.5);
});
