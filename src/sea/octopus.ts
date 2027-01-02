import { AnimationClip, type AnimationAction, AnimationMixer, Color, type IUniform, type Scene, Quaternion, type ShaderMaterial, Vector3 } from 'three';
import { ball, type Face, type Joint, letGo, over, type Part, type Point, rig, sizes, smooth, tube, turns } from './rig';
import { HIDE } from './skins';

const { sin, cos, PI, max, min, exp, floor, hypot } = Math;
const ARMS = 8;
const LINKS = 12;
const LINK = 0.205;
const ROOT = 0.26;
/** How high the arms leave the body, before they come down to the sand. */
const CROWN = 0.34;
const REACH = ROOT + LINKS * LINK;
const TURN = 2 * PI;

const angle = (arm: number) => ((arm + 0.5) / ARMS) * TURN;
const out = (arm: number, r: number, y: number): Point => [cos(angle(arm)) * r, y, sin(angle(arm)) * r];
const each = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i));

/** Colours it changes to, one for each question: all of them colours a real one wears. They do it in less than a second. */
const MOODS = ['#d98a4a', '#7f9c84', '#d9b876', '#9c7a9c', '#c9838a', '#8fa3b5'];
/** At rest it's the colour of the sand it sits on. Looked at too closely, it goes red. */
const RESTING = '#c98d52';
const ALARMED = new Color('#b93a26');
const BELLY = '#ecd3bd';
/** How far round it sits, in radians. */
const FACING = -0.6;

const joints: Joint[] = [
  { name: 'body', at: [0, 0.3, 0] },
  // The clips move the neck. The head on it is free to look round.
  { name: 'neck', parent: 'body', at: [0, 0.4, 0] },
  { name: 'head', parent: 'neck', at: [0, 0.5, 0] },
  { name: 'eyes', parent: 'head', at: [0, 0.83, 0.16] },
  // It breathes by filling the mantle with water, which hangs behind the head and sways after it.
  { name: 'mantle', parent: 'head', at: [0, 0.86, -0.16] },
  ...each(ARMS, (a): Joint[] => [
    { name: `socket${a}`, parent: 'body', at: out(a, ROOT, CROWN), turn: -angle(a) },
    ...each(LINKS, (j): Joint => ({ name: `arm${a}_${j}`, parent: j ? `arm${a}_${j - 1}` : `socket${a}`, at: out(a, ROOT + j * LINK, CROWN), turn: -angle(a) })),
  ]).flat(),
];

/** Half as thick as an arm is, at a share of the way along it: stout at the root, and fine as a whip at the tip. */
const thick = (u: number) => 0.185 * max(0, 1 - u) ** 1.15 + 0.011;

/** Which two bones a place on an arm follows. */
const onArm = (a: number, r: number): [string, string, number] => {
  const along = (r - ROOT) / LINK;
  if (along < -0.3) return ['body', `arm${a}_0`, 0];
  const link = max(0, min(LINKS - 1, floor(along + 0.5)));
  return link === 0 ? ['body', `arm${a}_0`, smooth(along / 0.8 + 0.4)] : [`arm${a}_${link - 1}`, `arm${a}_${link}`, smooth(along - link + 0.5)];
};

/** The skin stretched between two arms. It reaches furthest along the arms themselves and hangs back in between. */
function web(a: number): Part {
  const b = (a + 1) % ARMS;
  const [rows, across] = [9, 10];
  const at = (i: number, j: number) => {
    const t = j / across;
    const r = 0.14 + (i / rows) * (0.92 - 0.42 * sin(PI * t) ** 0.8);
    return { t, r };
  };
  const spots = new Map<string, [string, string, number]>();
  const grid = each(rows + 1, (i) =>
    each(across + 1, (j): Point => {
      const { t, r } = at(i, j);
      const way = angle(a) + (t * TURN) / ARMS;
      const p: Point = [cos(way) * r, CROWN + 0.04 - 0.06 * (i / rows), sin(way) * r];
      const link = floor((r - ROOT) / LINK);
      spots.set(p.join(), link < 0 ? ['body', 'body', 0] : [`arm${a}_${link}`, `arm${b}_${link}`, t]);
      return p;
    }),
  );
  const faces = grid.slice(1).flatMap((next, i) => next.slice(1).flatMap((_, j): Face[] => [[grid[i][j], next[j], next[j + 1]], [grid[i][j], next[j + 1], grid[i][j + 1]]]));
  return { faces, tint: '#e9dcd6', mood: 0.9, on: (p) => spots.get(p.join())! };
}

/** A round part turned a little out of true, so nothing on it looks made on a lathe. */
const uneven = (faces: Face[], much: number): Face[] =>
  faces.map((f) => f.map(([x, y, z]): Point => [x + much * sin(y * 7.1 + z * 5.3 + 1), y + much * sin(x * 6.7 + z * 6.1), z + much * sin(x * 5.9 + y * 6.3 + 2)]) as Face);

function parts(): Part[] {
  // The mantle is a soft bag. It rises from behind the eyes, is fullest past its middle, and sags to a blunt end.
  const steps = 24;
  const bag = each(steps, (i) => i / (steps - 1));
  const mantlePath = bag.map((k): Point => [0.2 * k ** 1.4, 0.66 + 0.7 * sin(k * 1.9) - 0.2 * k * k, 0.02 - 1.32 * k ** 1.1]);
  const mantleRadii = bag.map((k): [number, number] => {
    const full = 0.25 + 0.27 * sin(PI * min(1, k * 0.86 + 0.02)) ** 1.2;
    const end = Math.sqrt(max(0, 1 - max(0, (k - 0.62) / 0.38) ** 2));
    return [max(0.02, full * end), max(0.02, full * end * 0.9)];
  });
  const onMantle = ([, , z]: Point): [string, string, number] => ['head', 'mantle', smooth((0.02 - z) / 0.42)];
  // Small soft spikes, as it raises on its skin among weed and rock.
  const spikes = each(26, (i): Part => {
    const k = 0.16 + 0.72 * ((i * 0.755) % 1);
    const [n, s] = [floor(k * (steps - 1)), ((i * 0.57) % 1) * 2.6 - 1.3];
    const [[x, y, z], [w, h]] = [mantlePath[n], mantleRadii[n]];
    const up = [sin(s), cos(s) * 0.92, cos(s) * 0.38];
    const from: Point = [x + up[0] * w * 0.93, y + up[1] * h * 0.93, z + up[2] * h * 0.93];
    const long = 0.05 + 0.035 * ((i * 0.271) % 1);
    const at = (t: number): Point => [from[0] + up[0] * t, from[1] + up[1] * t, from[2] + up[2] * t];
    return { faces: tube([at(-0.01), at(long * 0.45), at(long)], [[0.042, 0.042], [0.022, 0.022], [0.005, 0.005]], 9), tint: '#ffffff', mood: 1, on: onMantle };
  });

  const eye = (s: number): Part[] => {
    // They stand out on both sides of the head and look out and a little forward.
    const [x, y, z] = [0.185 * s, 0.83, 0.11];
    const long = hypot(0.78, 0.1, 0.62);
    const [ox, oy, oz] = [(0.78 * s) / long, 0.1 / long, 0.62 / long];
    const ahead = (far: number, side = 0, up = 0): Point => [x + ox * far + oz * side, y + oy * far + up, z + oz * far - ox * side];
    const slit = each(11, (i): Point => {
      const a = (i / 10 - 0.5) * 1.15;
      return ahead(0.062 + 0.1215 * cos(a), 0.1215 * sin(a), 0.002);
    });
    return [
      { faces: uneven(ball([x, y, z], [0.165, 0.16, 0.17], 16, 10), 0.008), tint: '#f6efec', mood: 1, on: 'head' },
      // A brow, which leads from the eye into the head.
      { faces: uneven(ball([0.09 * s, 0.83, 0.04], [0.19, 0.145, 0.19], 16, 10), 0.008), tint: '#ffffff', mood: 1, on: 'head' },
      { faces: ball(ahead(0.062), [0.118, 0.118, 0.118], 16, 10), tint: '#e6c57e', on: 'eyes' },
      // A level slit, wherever the head is. Wider at the ends than in the middle.
      { faces: tube(slit, each(11, (i): [number, number] => [0.005, 0.017 + 0.011 * Math.abs(i / 5 - 1) ** 1.5 * (i % 10 ? 1 : 0.5)]), 10), tint: '#120d12', on: 'eyes' },
      { faces: ball(ahead(0.166, -0.03, 0.052), [0.0115, 0.0115, 0.0115], 8, 6), tint: '#ffffff', on: 'eyes' },
      // Heavy lids above and below, the same skin as the rest.
      { faces: ball(ahead(0.04, 0, 0.071), [0.13, 0.108, 0.13], 16, 10), tint: '#e6d8d2', mood: 1, on: 'head' },
      { faces: ball(ahead(0.038, 0, -0.084), [0.126, 0.094, 0.126], 16, 10), tint: '#f3e9e4', mood: 1, on: 'head' },
      // The little horn over each eye.
      { faces: tube([ahead(0.03, 0, 0.13), ahead(0.045, 0, 0.2), ahead(0.035, 0, 0.255)], [[0.05, 0.05], [0.026, 0.026], [0.006, 0.006]], 10), tint: '#ffffff', mood: 1, on: 'head' },
    ];
  };

  const rings = 30;
  return [
    // From the crown of the arms up into the head: one soft column, broad at the foot.
    {
      faces: uneven(tube([[0, 0.14, 0], [0, 0.22, 0], [0, 0.34, 0], [0, 0.48, 0.01], [0, 0.62, 0.02], [0, 0.76, 0.01], [0, 0.88, -0.02], [0, 0.97, -0.05], [0, 1.02, -0.07]], [[0.16, 0.16], [0.34, 0.34], [0.39, 0.39], [0.32, 0.31], [0.275, 0.26], [0.27, 0.25], [0.235, 0.22], [0.15, 0.14], [0.04, 0.04]], 28), 0.008),
      tint: ([, y]) => (y < 0.24 ? '#fff1e6' : '#ffffff'),
      mood: 1,
      on: (p) => ['body', 'head', smooth((p[1] - 0.32) / 0.3)],
    },
    { faces: uneven(tube(mantlePath, mantleRadii, 30), 0.014), tint: '#ffffff', mood: 1, on: onMantle },
    ...spikes,
    // The siphon it breathes out and swims with, on one side of the neck.
    { faces: tube([[-0.2, 0.52, 0.02], [-0.31, 0.56, 0.05], [-0.39, 0.6, 0.1], [-0.43, 0.62, 0.14]], [[0.1, 0.09], [0.082, 0.074], [0.062, 0.056], [0.05, 0.045]], 14), tint: '#efe2da', mood: 0.9, on: 'head' },
    ...[1, -1].flatMap(eye),
    ...each(ARMS, web),
    ...each(ARMS, (a): Part[] => {
      const [ca, sa] = [cos(angle(a)), sin(angle(a))];
      const long = REACH + 0.06 - 0.1;
      const skin = ([x, , z]: Point) => onArm(a, hypot(x, z));
      /** Half the height and width of the arm, this far from the middle of the body. */
      const at = (r: number) => thick((r - 0.1) / long);
      // Two rows of suckers, side by side near the root and smaller all the way to the tip.
      const suckers = each(17, (pair) =>
        [-1, 1].map((side): Part => {
          const u = 0.17 + 0.78 * ((pair + (side > 0 ? 0.5 : 0)) / 17.5) ** 0.92;
          const r = 0.1 + u * long;
          const size = at(r);
          const cup = max(0.008, size * 0.34);
          const off = side * size * 0.44;
          const [sx, sz, sy] = [ca * r - sa * off, sa * r + ca * off, CROWN - size * 0.66];
          return {
            faces: tube([[sx, sy, sz], [sx, sy - cup * 0.55, sz]], [[cup * 0.78, cup * 0.78], [cup, cup]], 8),
            tint: '#efd3bf',
            mood: 0.3,
            on: skin,
          };
        }),
      ).flat();
      return [
        {
          faces: tube(each(rings, (i) => out(a, 0.1 + (i / (rings - 1)) * long, CROWN)), each(rings, (i): [number, number] => [thick(i / (rings - 1)), thick(i / (rings - 1)) * 0.86]), 13),
          tint: BELLY,
          // Full colour on top, fading to the pale side where the suckers are.
          mood: ([x, y, z]) => smooth((y - CROWN) / at(hypot(x, z)) / 1.1 + 0.75),
          on: skin,
        },
        ...suckers,
      ];
    }).flat(),
  ];
}

/**
 * Each arm has its own way of lying: how far it curls to the side, and how far its tip lifts off the sand.
 * Those at the front part in the middle and curl outwards, so no arm runs into the next.
 */
const CURL = [1.15, 1.35, -1.2, -1.3, -0.45, 0.45, 1.1, 1.3];
const LIFTED = [0.25, 0.05, 0.3, 0, 0.3, 0.1, 0.05, 0.2];
/** How an arm lies along the sand: out over the crown, down, then off to the side in an ever tighter curl. */
const lying = (a: number, j: number): [side: number, up: number] => {
  const f = j / (LINKS - 1);
  return [CURL[a] * (0.72 * f ** 1.5 - 0.15 * sin(PI * min(1, f * 1.7))), [0.1, -0.2, -0.22, -0.06, 0.1][j] ?? 0.7 * LIFTED[a] * f - 0.05];
};

function clips() {
  const rest = 9;
  const wave = 3.2;
  const flinch = 1.05;
  const every = (make: (a: number, j: number, f: number) => ReturnType<typeof turns>) => each(ARMS, (a) => each(LINKS, (j) => make(a, j, j / (LINKS - 1)))).flat();
  return {
    /** Every arm on its own, a slow wave running out to the tip. */
    rest: new AnimationClip('rest', rest, [
      ...every((a, j, f) => {
        const [side, up] = lying(a, j);
        const times = a % 3 ? 1 : 2;
        return turns(`arm${a}_${j}`, rest, (k) => [0.1 * f * sin(TURN * k + a), side + (0.015 + 0.09 * f) * sin(TURN * times * k - j * 0.5 + a * 2.3), up + (0.01 + 0.06 * f * f) * sin(TURN * times * k - j * 0.55 + a * 1.7)], 28);
      }),
      // In slowly, out a little quicker.
      sizes('mantle', rest, (k) => {
        const full = sin(TURN * 3 * k + 0.5 * sin(TURN * 3 * k));
        return [1 + 0.05 * full, 1 + 0.035 * full, 1 + 0.015 * full];
      }, 48),
      turns('mantle', rest, (k) => [0.05 * sin(TURN * k + 0.6) + 0.02 * sin(TURN * 3 * k), 0.1 * sin(TURN * k - 0.7), 0.05 * sin(TURN * k)], 30),
      turns('neck', rest, (k) => [0.03 * sin(TURN * k), 0.08 * sin(TURN * k + 1), 0.035 * sin(TURN * k)], 24),
      // Two slow blinks.
      sizes('eyes', rest, (k) => [1, 1 - 0.9 * max(0, 1 - min(Math.abs(k - 0.31), Math.abs(k - 0.74)) / 0.02), 1], 150),
    ]),
    /** One arm up in the air, its tip curling over. */
    raise: each(ARMS, (a) => new AnimationClip(`raise${a}`, wave, each(LINKS, (j) => {
      const f = j / (LINKS - 1);
      return turns(`arm${a}_${j}`, wave, (k) => [0, 0.05 * sin(TURN * k - j * 0.5) * (1 + f), 0.52 * (1 - f) ** 2.2 + 0.07 - 0.62 * f ** 2.4 + (0.02 + 0.12 * f) * sin(TURN * k - j * 0.42)], 20);
    }))),
    /** Pulls itself in, then thinks better of it. */
    flinch: new AnimationClip('flinch', flinch, [
      ...every((a, j, f) => {
        const [side, up] = lying(a, j);
        return turns(`arm${a}_${j}`, flinch, (k) => {
          const pulled = sin(PI * k ** 0.6);
          return [0, side * (1 + 0.5 * pulled), up + pulled * (j ? -0.07 - 0.24 * f : 0.4)];
        }, 14);
      }),
      sizes('neck', flinch, (k) => [1 + 0.1 * sin(PI * k ** 0.5), 1 - 0.22 * sin(PI * k ** 0.5), 1 + 0.1 * sin(PI * k ** 0.5)], 12),
      sizes('mantle', flinch, (k) => [1 - 0.14 * sin(PI * k ** 0.5), 1 - 0.1 * sin(PI * k ** 0.5), 1 + 0.06 * sin(PI * k ** 0.5)], 12),
      sizes('eyes', flinch, (k) => [1, 1 - 0.5 * sin(PI * k ** 0.5), 1], 12),
    ]),
  };
}

/** An octopus on the seabed. It puts an arm up when a question is opened, and changes colour to suit. */
export function createOctopus(scene: Scene, shared: Record<string, IUniform>, den: { x: number; z: number }, size: number, ground: (x: number, z: number) => number) {
  const { mesh, mood, bone } = rig(joints, parts(), shared, [HIDE.soft, 5, 1, 0.55]);
  // It sits square on the slope it's on.
  const lean = (dx: number, dz: number) => (ground(den.x + dx, den.z + dz) - ground(den.x - dx, den.z - dz)) / (2 * Math.hypot(dx, dz));
  const upright = new Vector3(-lean(0.6, 0), 1, -lean(0, 0.6)).normalize();
  // And turned to the words, so its mantle is seen from the side.
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), upright).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), FACING));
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
  const shown = new Color();
  mood.copy(wanted);
  let asked = -1;
  let settled = false;
  const centre = mesh.position.clone().addScaledVector(upright, 0.75 * size);

  const arms = each(ARMS, (a) => each(LINKS, (j) => ({ bone: bone(`arm${a}_${j}`), posed: new Quaternion() })));
  // Half as thick as the arm is at the end of each link, suckers and all, and a little to spare.
  const clear = each(LINKS, (j) => size * (thick((j + 1) / LINKS) + 0.022));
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
    /** `alarm` is how closely somebody is looking at it, from 0 to 1. */
    step(dt: number, look: { x: number; y: number }, alarm = 0) {
      letGo(flinch, 0.3, letting);
      // The mixer leaves alone whatever hasn't changed, so last time's settling is undone first.
      for (const { bone: link, posed } of arms.flat()) if (settled) link.quaternion.copy(posed);
      mixer.update(dt);
      for (const { bone: link, posed } of arms.flat()) posed.copy(link.quaternion);
      settled = true;
      settle();
      shown.copy(wanted).lerp(ALARMED, asked < 0 ? max(0, min(1, flinch.isRunning() ? 1 : alarm)) : 0);
      mood.lerp(shown, dt === 0 ? 1 : 1 - exp(-3.5 * dt));
      // Keeps an eye on you.
      bone('head').rotation.set(-look.y * 0.12, look.x * 0.3, 0);
    },
    dispose() {
      mixer.stopAllAction();
      mesh.skeleton.dispose();
      mesh.geometry.dispose();
      const skin = mesh.material as ShaderMaterial;
      skin.uniforms.uCloud.value.dispose();
      skin.dispose();
    },
  };
}
