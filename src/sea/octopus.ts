import { AnimationClip, type AnimationAction, AnimationMixer, Color, type IUniform, type Scene, Quaternion, type ShaderMaterial, Vector3 } from 'three';
import { ball, type Joint, letGo, over, type Part, type Point, rig, sizes, smooth, tube, turns } from './rig';
import { HIDE } from './skins';

const { sin, cos, PI, max, min, exp } = Math;
const ARMS = 8;
const LINKS = 5;
const LINK = 0.44;
const ROOT = 0.24;
const TURN = 2 * PI;

const angle = (arm: number) => ((arm + 0.5) / ARMS) * TURN;
const out = (arm: number, r: number, y: number): Point => [cos(angle(arm)) * r, y, sin(angle(arm)) * r];
const each = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i));

/** Colours it changes to, one for each question. Real ones do it in less than a second. */
const MOODS = ['#ff8a4c', '#5fe3c8', '#ffd23f', '#c59bff', '#ff8fc2', '#8fd0ff'];
const RESTING = '#ff6f61';

const joints: Joint[] = [
  { name: 'body', at: [0, 0.3, 0] },
  // The clips move the neck. The head on it is free to look round.
  { name: 'neck', parent: 'body', at: [0, 0.4, 0] },
  { name: 'head', parent: 'neck', at: [0, 0.4, 0] },
  { name: 'eyes', parent: 'head', at: [0, 0.68, 0.32] },
  ...each(ARMS, (a): Joint[] => [
    { name: `socket${a}`, parent: 'body', at: out(a, ROOT, 0.22), turn: -angle(a) },
    ...each(LINKS, (j): Joint => ({ name: `arm${a}_${j}`, parent: j ? `arm${a}_${j - 1}` : `socket${a}`, at: out(a, ROOT + j * LINK, 0.22), turn: -angle(a) })),
  ]).flat(),
];

function parts(): Part[] {
  const rings = 13;
  const reach = LINKS * LINK;
  return [
    { faces: tube([[0, 0.12, 0], [0, 0.3, 0], [0, 0.52, 0.02], [0, 0.78, -0.02], [0, 1.08, -0.16], [0, 1.38, -0.34], [0, 1.6, -0.5], [0, 1.7, -0.58]], [[0.2, 0.2], [0.38, 0.36], [0.36, 0.34], [0.4, 0.38], [0.52, 0.48], [0.5, 0.46], [0.3, 0.28], [0.08, 0.08]], 12), tint: ([, , z]) => (z < -0.3 ? '#e4e4e4' : '#ffffff'), mood: 1, on: (p) => ['body', 'head', smooth((p[1] - 0.2) / 0.35)] },
    ...[1, -1].flatMap((s): Part[] => [
      { faces: ball([0.24 * s, 0.68, 0.27], [0.15, 0.16, 0.13], 9, 5), tint: '#e9e9e9', mood: 1, on: 'head' },
      { faces: ball([0.25 * s, 0.68, 0.32], [0.12, 0.12, 0.11], 9, 5), tint: '#fff9ec', on: 'eyes' },
      { faces: tube([[0.262 * s, 0.68, 0.42], [0.262 * s, 0.68, 0.442]], [[0.075, 0.036], [0.07, 0.03]], 8), tint: '#0b1f4b', on: 'eyes' },
    ]),
    ...each(ARMS, (a): Part => {
      const path = each(rings, (i) => out(a, 0.1 + (i / (rings - 1)) * (reach + 0.12), 0.22));
      return {
        faces: tube(path, each(rings, (i): [number, number] => [0.17 * (1 - i / rings) ** 0.85 + 0.012, 0.13 * (1 - i / rings) ** 0.85 + 0.012]), 10),
        // Paler underneath, where the suckers are.
        tint: ([, y]) => (y < 0.2 ? '#fff1e6' : '#f4f4f4'),
        mood: 1,
        on: ([x, , z]) => {
          const along = (Math.hypot(x, z) - ROOT) / LINK;
          if (along < -0.3) return ['body', `arm${a}_0`, 0];
          const link = max(0, min(LINKS - 1, Math.floor(along + 0.5)));
          return link === 0 ? ['body', `arm${a}_0`, smooth(along / 0.8 + 0.4)] : [`arm${a}_${link - 1}`, `arm${a}_${link}`, smooth(along - link + 0.5)];
        },
      };
    }),
  ];
}

function clips() {
  const rest = 6;
  const wave = 2.6;
  const flinch = 0.95;
  const slack = [-0.16, -0.02, 0.1, 0.34, 0.6];
  return {
    /** Every arm on its own, a slow wave running out to the tip. */
    rest: new AnimationClip('rest', rest, [
      ...each(ARMS, (a) => each(LINKS, (j) => turns(`arm${a}_${j}`, rest, (k) => [0, (0.05 + 0.06 * j) * sin(TURN * k - j * 0.9 + a * 2.3), slack[j] + (0.05 + 0.07 * j) * sin(TURN * (a % 2 ? 1 : 2) * k - j * 0.8 + a * 1.7)], 24))).flat(),
      sizes('neck', rest, (k) => [1 + 0.045 * sin(TURN * 2 * k), 1 - 0.03 * sin(TURN * 2 * k), 1 + 0.045 * sin(TURN * 2 * k)], 24),
      turns('neck', rest, (k) => [0.03 * sin(TURN * k), 0.09 * sin(TURN * k + 1), 0.04 * sin(TURN * k)], 24),
      // Two quick blinks.
      sizes('eyes', rest, (k) => [1, Math.abs(k - 0.31) < 0.012 || Math.abs(k - 0.74) < 0.012 ? 0.06 : 1, 1], 90),
    ]),
    /** One arm up in the air. */
    raise: each(ARMS, (a) => new AnimationClip(`raise${a}`, wave, each(LINKS, (j) => turns(`arm${a}_${j}`, wave, (k) => [0, 0.12 * sin(TURN * k - j * 0.5), [0.95, 0.38, 0.18, 0.08, -0.25][j] + [0.03, 0.06, 0.12, 0.3, 0.55][j] * sin(TURN * k - j * 0.7)], 20)))),
    /** Pulls itself in, then thinks better of it. */
    flinch: new AnimationClip('flinch', flinch, [
      ...each(ARMS, (a) => each(LINKS, (j) => turns(`arm${a}_${j}`, flinch, (k) => [0, 0, slack[j] + sin(PI * k ** 0.6) * [0.75, -1.1, -0.9, -0.8, -0.7][j]], 12))).flat(),
      sizes('neck', flinch, (k) => [1 + 0.16 * sin(PI * k ** 0.5), 1 - 0.26 * sin(PI * k ** 0.5), 1 + 0.16 * sin(PI * k ** 0.5)], 12),
      sizes('eyes', flinch, (k) => [1 + 0.25 * sin(PI * k), 1 + 0.45 * sin(PI * k), 1], 12),
    ]),
  };
}

/** An octopus on the seabed. It puts an arm up when a question is opened, and changes colour to suit. */
export function createOctopus(scene: Scene, shared: Record<string, IUniform>, den: { x: number; z: number }, size: number, ground: (x: number, z: number) => number) {
  const { mesh, mood, bone } = rig(joints, parts(), shared, 0.88, [HIDE.soft, 5, 1, 0.55]);
  // It sits square on the slope it's on.
  const lean = (dx: number, dz: number) => (ground(den.x + dx, den.z + dz) - ground(den.x - dx, den.z - dz)) / (2 * Math.hypot(dx, dz));
  const upright = new Vector3(-lean(0.6, 0), 1, -lean(0, 0.6)).normalize();
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), upright);
  mesh.position.set(den.x, ground(den.x, den.z), den.z);
  mesh.scale.setScalar(size);
  mesh.name = 'Octopus';
  scene.add(mesh);

  const mixer = new AnimationMixer(mesh);
  const made = clips();
  mixer.clipAction(made.rest).play();
  const flinch = mixer.clipAction(made.flinch);
  const raise = made.raise.map((clip) => mixer.clipAction(clip));
  const letting = new Set<AnimationAction>();
  const wanted = new Color(RESTING);
  mood.copy(wanted);
  let asked = -1;
  let settled = false;
  const centre = mesh.position.clone().addScaledVector(upright, 0.75 * size);

  const arms = each(ARMS, (a) => each(LINKS, (j) => ({ bone: bone(`arm${a}_${j}`), posed: new Quaternion() })));
  // Half as thick as the arm is at the end of each link, and a little to spare.
  const clear = each(LINKS, (j) => size * (0.13 * max(0, 1 - ((j + 1) * LINK + ROOT) / 2.4) ** 0.85 + 0.045));
  const [from, to] = [new Vector3(), new Vector3()];
  /** Lays the arms on the sand: any link that would go under is turned up until its end rests on top. */
  function settle() {
    mesh.updateWorldMatrix(true, false);
    bone('body').updateWorldMatrix(false, false);
    arms.forEach((links, a) => {
      bone(`socket${a}`).updateWorldMatrix(false, false);
      links.forEach(({ bone: link }, j) => {
        link.updateWorldMatrix(false, false);
        from.setFromMatrixPosition(link.matrixWorld);
        to.set(LINK, 0, 0).applyMatrix4(link.matrixWorld);
        const under = ground(to.x, to.z) + clear[j] - to.y;
        if (under <= 0) return;
        const reach = LINK * size;
        const now = (to.y - from.y) / reach;
        link.rotateZ(Math.asin(min(0.95, now + under / reach)) - Math.asin(max(-1, min(1, now))));
        link.updateWorldMatrix(false, false);
      });
    });
  }

  return {
    mesh,
    centre,
    /** Which question is open, or -1. */
    answer(question: number) {
      if (question === asked) return;
      // Arms on the side of the words, turn about.
      const arm = (q: number) => [3, 0, 2, 1, 4, 7][q % 6];
      if (asked >= 0) raise[arm(asked)].fadeOut(0.5);
      asked = question;
      wanted.set(question < 0 ? RESTING : MOODS[question % MOODS.length]);
      if (question >= 0) over(raise[arm(question)], false, 0.45);
    },
    startle() {
      if (flinch.isRunning()) return;
      letting.delete(flinch);
      over(flinch, true, 0.08);
    },
    step(dt: number, look: { x: number; y: number }) {
      letGo(flinch, 0.3, letting);
      // The mixer leaves alone whatever hasn't changed, so last time's settling is undone first.
      for (const { bone: link, posed } of arms.flat()) if (settled) link.quaternion.copy(posed);
      mixer.update(dt);
      for (const { bone: link, posed } of arms.flat()) posed.copy(link.quaternion);
      settled = true;
      settle();
      mood.lerp(wanted, dt === 0 ? 1 : 1 - exp(-7 * dt));
      // Keeps an eye on you.
      bone('head').rotation.set(-look.y * 0.12, look.x * 0.3, 0);
    },
    dispose() {
      mixer.stopAllAction();
      mesh.skeleton.dispose();
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
    },
  };
}
