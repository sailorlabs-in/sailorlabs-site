import { AnimationClip, type AnimationAction, AnimationMixer, Color, type IUniform, type Scene, Vector3 } from 'three';
import { seal, sealArms, sealTail } from './creatures';
import { ball, type Face, type Joint, letGo, over, type Part, type Point, rig, sizes, smooth, tube, turns } from './rig';
import { HIDE } from './skins';

const { sin, cos, PI } = Math;
const TURN = 2 * PI;
const SIDES = [['A', 1], ['B', -1]] as const;
const DARK = '#151c2b';
const [CREAM, BROWN] = [new Color('#e6dcc4'), new Color('#7d7065')];

/** It lies along x with its nose at +x, about two and a half long. */
const joints: Joint[] = [
  { name: 'root', at: [-0.1, 0.16, 0] },
  { name: 'hips', parent: 'root', at: [-0.62, 0.14, 0] },
  { name: 'tail', parent: 'hips', at: [-1.04, 0.1, 0] },
  ...SIDES.map(([side, s]): Joint => ({ name: `foot${side}`, parent: 'tail', at: [-1.14, 0.1, 0.03 * s] })),
  { name: 'chest', parent: 'root', at: [0.26, 0.26, 0] },
  { name: 'neck', parent: 'chest', at: [0.54, 0.46, 0] },
  { name: 'head', parent: 'neck', at: [0.74, 0.7, 0] },
  { name: 'jaw', parent: 'head', at: [0.9, 0.75, 0] },
  { name: 'lids', parent: 'head', at: [0.965, 0.9, 0] },
  ...SIDES.map(([side, s]): Joint => ({ name: `arm${side}`, parent: 'chest', at: [0.36, 0.16, 0.2 * s] })),
];

const loose = (soup: Float32Array): Face[] => Array.from({ length: soup.length / 9 }, (_, t) => [0, 3, 6].map((k) => [soup[t * 9 + k], soup[t * 9 + k + 1], soup[t * 9 + k + 2]] as Point) as Face);
/** Along the body, each stretch bends with the bone it's nearest. Past the chest it climbs, so height counts too. */
const spine: [string, number][] = [['tail', -1.04], ['hips', -0.62], ['root', -0.12], ['chest', 0.34], ['neck', 0.78], ['head', 1.2]];
const onBody = ([x, y]: Point): [string, string, number] => {
  const at = x > 0.2 ? x * 0.62 + (y - 0.1) * 0.62 + 0.12 : x;
  for (let i = 1; i < spine.length; i++) {
    if (at < spine[i][1]) return [spine[i - 1][0], spine[i][0], smooth((at - spine[i - 1][1]) / (spine[i][1] - spine[i - 1][1]))];
  }
  return ['head', 'head', 0];
};

function parts(): Part[] {
  // Cream underneath, and brown grey along the back, where the hair has faded in the sun.
  const coat = ([x, y]: Point) => {
    const under = y - (x > 0.4 ? 0.1 + (x - 0.4) * 0.95 : 0.1);
    return `#${CREAM.clone().lerp(BROWN, smooth((under + 0.05) / 0.2)).getHexString()}`;
  };
  const eye = (s: number): Point => [0.958, 0.882, 0.116 * s];
  return [
    { faces: loose(seal()), tint: coat, mood: 1, on: onBody },
    ...SIDES.flatMap(([side, s]): Part[] => {
      const mine = (faces: Face[]) => faces.filter((f) => (f[0][2] + f[1][2] + f[2][2]) * s > 0);
      const [x, y, z] = eye(s);
      return [
        { faces: mine(loose(sealArms())), tint: '#75695e', mood: 0.6, on: `arm${side}` },
        { faces: mine(loose(sealTail())), tint: '#75695e', mood: 0.6, on: ([a]) => ['tail', `foot${side}`, smooth((-1.06 - a) / 0.14)] },
        // Big dark eyes with the sky in them, in a paler ring
        { faces: ball([x - 0.004, y, z - 0.006 * s], [0.046, 0.047, 0.027], 16, 11), tint: '#c2b7a5', on: 'head' },
        { faces: ball([x + 0.008, y, z + 0.004 * s], [0.037, 0.039, 0.029], 18, 12), tint: DARK, on: 'head' },
        { faces: ball([x + 0.032, y + 0.016, z + 0.021 * s], [0.0085, 0.0095, 0.0075], 8, 6), tint: '#ffffff', on: 'head' },
        // Eyelids, flat until it blinks
        { faces: ball([x + 0.009, y + 0.012, z + 0.005 * s], [0.041, 0.045, 0.033], 14, 9), tint: '#887c70', on: 'lids' },
        // Plump cheeks, the dots its whiskers grow from, and the whiskers
        { faces: ball([1.066, 0.768, 0.043 * s], [0.066, 0.05, 0.052], 18, 12), tint: '#d8ceba', on: 'head' },
        ...Array.from({ length: 9 }, (_, i): Part[] => {
          const [row, k] = [Math.floor(i / 3), i % 3];
          const from: Point = [1.092 - k * 0.026, 0.788 - row * 0.017, (0.078 + k * 0.012 - row * 0.002) * s];
          const long = 0.17 + 0.035 * k - 0.02 * row;
          return [
            { faces: ball(from, [0.0055, 0.0055, 0.005], 6, 4), tint: '#4a4f5c', on: 'head' },
            { faces: tube([from, [from[0] + long * 0.3, from[1] + 0.012 - row * 0.016, from[2] + long * 0.55 * s], [from[0] + long * 0.34, from[1] - 0.03 - row * 0.034, from[2] + long * s]], [[0.0026, 0.0026], [0.002, 0.002], [0.0007, 0.0007]], 5), tint: '#f7f6f2', on: 'head' },
          ];
        }).flat(),
        // An ear is only a small fold, and a fingernail on each toe
        { faces: ball([0.832, 0.872, 0.158 * s], [0.016, 0.011, 0.009], 8, 6), tint: '#63594f', on: 'head' },
        { faces: ball([1.144, 0.81, 0.013 * s], [0.009, 0.0075, 0.006], 8, 6), tint: '#05070c', on: 'head' },
      ];
    }),
    { faces: ball([1.122, 0.812, 0], [0.026, 0.023, 0.034], 16, 11), tint: DARK, on: 'head' },
    // The lower jaw, and the line where the mouth closes
    { faces: ball([1.02, 0.722, 0], [0.082, 0.036, 0.056], 18, 12), tint: '#ded4bf', on: 'jaw' },
    { faces: ball([1.02, 0.734, 0], [0.074, 0.02, 0.048], 14, 8), tint: '#7a3540', on: 'jaw' },
  ];
}

/** Seconds: one round of resting, and one call. */
const REST = 10;
const CALL = 3.2;
/** How often it calls by itself. */
const EVERY = 12;

function clips() {
  const w = (k: number, times: number, late = 0) => sin(k * TURN * times - late);
  /** Up quickly, held for a while, and down again, at its own time. */
  const spell = (k: number, from: number, to: number, ease = 0.05) => smooth((k - from) / ease) * (1 - smooth((k - to) / ease));
  const blink = (k: number) => Math.max(...[0.12, 0.47, 0.5, 0.83].map((t) => 1 - Math.min(1, Math.abs(k - t) / 0.011)));
  const rest = new AnimationClip('rest', REST, [
    turns('chest', REST, (k) => [0, 0, 0.022 * w(k, 3)], 48),
    // It looks out to sea, then round at you, then back.
    turns('neck', REST, (k) => [0, 0.16 * w(k, 1) - 0.34 * spell(k, 0.42, 0.74, 0.08), 0.05 * w(k, 1, 1) - 0.02 * w(k, 3, 0.5)], 60),
    turns('head', REST, (k) => [0.16 * spell(k, 0.5, 0.66, 0.06), 0.12 * w(k, 1, 0.5) - 0.42 * spell(k, 0.42, 0.74, 0.08), 0.05 * w(k, 2, 1.4)], 60),
    sizes('lids', REST, (k) => [0.6 + 0.4 * blink(k), 0.03 + 0.97 * blink(k), 0.6 + 0.4 * blink(k)], 360),
    turns('hips', REST, (k) => [0, 0.05 * w(k, 1), 0], 30),
    turns('tail', REST, (k) => [0, 0.09 * w(k, 1, 0.8), 0.34 * spell(k, 0.18, 0.34, 0.07) + 0.03 * w(k, 3)], 60),
    // Hind flippers open like a fan and close again.
    ...SIDES.map(([side, s]) => turns(`foot${side}`, REST, (k) => [0, -s * (0.1 + 0.4 * spell(k, 0.2, 0.36, 0.05) + 0.05 * w(k, 2)), 0.16 * spell(k, 0.2, 0.36, 0.05) * w(k, 12)], 100)),
    // Now and then it pats the rock.
    turns('armA', REST, (k) => [-0.35 * spell(k, 0.78, 0.92, 0.03) * (0.5 - 0.5 * cos(k * TURN * 14)), 0, 0], 120),
  ]);
  const up = (k: number) => smooth(k / 0.16) * (1 - smooth((k - 0.8) / 0.2));
  const bark = (k: number) => up(k) * Math.max(0, sin((k - 0.16) * TURN * 5)) * (k > 0.16 && k < 0.78 ? 1 : 0);
  const call = new AnimationClip('call', CALL, [
    turns('chest', CALL, (k) => [0, 0, 0.13 * up(k)], 30),
    turns('neck', CALL, (k) => [0, -0.2 * up(k), 0.16 * up(k) + 0.06 * bark(k)], 60),
    turns('head', CALL, (k) => [0, -0.25 * up(k), 0.12 * up(k) + 0.14 * bark(k)], 60),
    turns('jaw', CALL, (k) => [0, 0, -0.5 * bark(k)], 60),
    // It claps its flippers as it calls.
    ...SIDES.map(([side, s]) => turns(`arm${side}`, CALL, (k) => [-s * up(k) * (0.55 + 0.4 * sin(k * TURN * 6)), 0, 0.25 * up(k)], 70)),
    turns('tail', CALL, (k) => [0, 0, up(k) * (0.4 + 0.12 * sin(k * TURN * 4))], 50),
  ]);
  return { rest, call };
}

/** A monk seal, of the kind that sleeps on beaches under palms, in Hawaii. It rests, looks about, blinks and pats the rock, and calls out now and then. */
export function createSeal(scene: Scene, shared: Record<string, IUniform>) {
  const { mesh } = rig(joints, parts(), shared, [HIDE.fur, 7, 1, 0.5]);
  mesh.name = 'Seal';
  mesh.visible = false;
  scene.add(mesh);
  const mixer = new AnimationMixer(mesh);
  const made = clips();
  mixer.clipAction(made.rest).play();
  const call = mixer.clipAction(made.call);
  const letting = new Set<AnimationAction>();
  const middle = new Vector3();
  let until = 5;
  const greet = () => {
    if (call.isRunning()) return;
    until = EVERY;
    letting.delete(call);
    over(call, true, 0.2);
  };

  return {
    mesh,
    middle: () => middle.copy(mesh.position).setY(mesh.position.y + 0.4 * mesh.scale.y),
    /** Calls out, unless it already is. */
    greet,
    step(dt: number) {
      if (dt && (until -= dt) < 0) greet();
      letGo(call, 0.3, letting);
      mixer.update(dt);
    },
    dispose() {
      mixer.stopAllAction();
      mesh.skeleton.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
    },
  };
}
