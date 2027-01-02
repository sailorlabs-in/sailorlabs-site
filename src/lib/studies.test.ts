import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { PARTS } from '../sea/parts';
import { CLOSED, hopAt, lookAt, type Beat } from '../sea/tour';
import { PRODUCTS, PROJECTS } from './products';
import { pageOf, STUDIES, SUBJECTS } from './studies';

/** The box round one model: left, right, bottom and top. */
function sizeOf(kind: keyof typeof PARTS, paint?: readonly string[]) {
  const box = [Infinity, -Infinity, Infinity, -Infinity];
  for (const { shape } of PARTS[kind](paint)) {
    expect(shape.length % 9).toBe(0);
    for (let i = 0; i < shape.length; i += 3) {
      expect(Number.isFinite(shape[i] + shape[i + 1] + shape[i + 2])).toBe(true);
      box[0] = Math.min(box[0], shape[i]);
      box[1] = Math.max(box[1], shape[i]);
      box[2] = Math.min(box[2], shape[i + 1]);
      box[3] = Math.max(box[3], shape[i + 1]);
    }
  }
  return box;
}

it('every product and project has a page, and every page a product or project', () => {
  const ids = [...PRODUCTS, ...PROJECTS].map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(Object.keys(STUDIES).sort()).toEqual([...ids].sort());
  for (const id of ids) expect(pageOf(id)).toMatch(/^\/projects\/[a-z]+$/);
});

for (const { id, name, product, study } of SUBJECTS) {
  const { parts, pipes, flow } = study;
  const sizes = parts.map((p) => sizeOf(p.kind, p.paint));

  describe(name, () => {
    it('has no loose ends', () => {
      const ids = parts.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeLessThanOrEqual(8);
      for (const pipe of pipes) for (const end of pipe) expect(ids).toContain(end);
      for (const part of ids) expect(pipes.flat()).toContain(part);
      // The light only goes where there's a pipe.
      for (const { along } of flow.steps) {
        expect(along.length).toBeGreaterThan(1);
        along.slice(1).forEach((to, i) => expect(pipes.some((p) => p.includes(to) && p.includes(along[i]) && to !== along[i]), `${along[i]} to ${to}`).toBe(true));
      }
      // A product's picture needs a window to go in.
      if (product) expect(parts.some((p) => p.kind === 'window')).toBe(true);
      expect(study.strengths.length * study.limits.length).toBeGreaterThan(0);
    });

    it('is written the way the rest of the site is', () => {
      const words = [study.intro, flow.title, ...study.strengths, ...study.limits, ...study.facts.flatMap((f) => [f.label, f.value]), ...parts.flatMap((p) => [p.name, p.madeWith, p.does]), ...flow.steps.flatMap((s) => [s.name, s.says])];
      for (const line of words) expect(line).not.toMatch(/—|·|'|n’t\b|(it|that|there|what|who)’s\b|’(re|ve|ll)\b/i);
    });

    it('keeps its parts apart, closed and open', () => {
      for (const [spread, room] of [[CLOSED, -0.12], [1, 0.1]]) {
        for (let i = 0; i < parts.length; i++) {
          for (let j = 0; j < i; j++) {
            const gap = (axis: 0 | 1) => {
              const [a, b] = [parts[i].at[axis] * spread, parts[j].at[axis] * spread];
              const [lo, hi] = [axis * 2, axis * 2 + 1];
              return Math.max(a + sizes[i][lo] - (b + sizes[j][hi]), b + sizes[j][lo] - (a + sizes[i][hi]));
            };
            expect(Math.max(gap(0), gap(1)), `${parts[i].id} and ${parts[j].id} at ${spread}`).toBeGreaterThan(room);
          }
        }
      }
    });

    it('stands beside the words, or above them on a tall screen', () => {
      const beats: Beat[] = [{ show: 'closed' }, { show: 'whole' }, ...parts.map((_, at): Beat => ({ show: 'part', at })), { show: 'flow', at: 0 }];
      const camera = new PerspectiveCamera(40);
      for (const [aspect, top] of [[0.46, 0.11], [0.56, 0.16], [0.75, 0.08], [1.25, 0.08], [1.6, 0.08], [1.78, 0.07], [2.16, 0.19], [2.35, 0.07]]) {
        beats.forEach((beat, route) => {
          const look = lookAt(route, beats, parts, aspect, top);
          const aim = new Vector3(look.x, look.y, look.z);
          camera.aspect = aspect;
          camera.setViewOffset(aspect, 1, -look.right * aspect, look.up, aspect, 1);
          camera.position.set(Math.sin(look.yaw) * Math.cos(look.pitch), Math.sin(look.pitch), Math.cos(look.yaw) * Math.cos(look.pitch)).multiplyScalar(look.away).add(aim);
          camera.lookAt(aim);
          camera.updateMatrixWorld();
          parts.forEach((part, i) => {
            if (beat.show === 'part' && beat.at !== i) return;
            const [l, r, b, t] = sizes[i];
            const big = beat.show === 'part' ? 1.14 : 1;
            for (const [x, y] of [[l, b], [l, t], [r, b], [r, t]]) {
              const at = new Vector3(part.at[0] * look.spread + x * big, part.at[1] * look.spread + y * big, part.at[2]).project(camera);
              const [across, down] = [(at.x + 1) / 2, (1 - at.y) / 2];
              const where = `${id} ${part.id} on ${aspect}, stretch ${route}`;
              expect(across, where).toBeGreaterThan(aspect < 0.9 ? 0 : 0.47);
              expect(across, where).toBeLessThan(1);
              expect(down, where).toBeGreaterThan(top);
              expect(down, where).toBeLessThan(aspect < 0.9 ? 0.53 : 0.97);
            }
          });
        });
      }
    });
  });
}

it('the camera goes from stretch to stretch without a jump', () => {
  const { parts } = SUBJECTS[0].study;
  const beats: Beat[] = [{ show: 'closed' }, { show: 'whole' }, { show: 'part', at: 0 }, { show: 'part', at: 1 }, { show: 'flow', at: 0 }, { show: 'rest' }];
  let last = lookAt(0, beats, parts, 1.6);
  for (let route = 0.01; route <= beats.length - 1; route += 0.01) {
    const next = lookAt(route, beats, parts, 1.6);
    for (const key of Object.keys(next) as (keyof typeof next)[]) expect(Math.abs(next[key] - last[key])).toBeLessThan(0.25);
    last = next;
  }
});

it('the light goes along every pipe of a step, then rests and sets off again', () => {
  const seen = new Set<number>();
  for (let s = 0; s < 12; s += 0.02) {
    const { hop, k, show } = hopAt(s, 3);
    expect(hop >= 0 && hop < 3 && k >= 0 && k <= 1 && show >= 0 && show <= 1).toBe(true);
    seen.add(hop);
  }
  expect(seen.size).toBe(3);
  expect(hopAt(0, 3)).toMatchObject({ hop: 0, k: 0, show: 1 });
});
