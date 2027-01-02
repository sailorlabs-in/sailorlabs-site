import {
  AdditiveBlending,
  AnimationClip,
  type AnimationAction,
  AnimationMixer,
  BufferAttribute,
  BufferGeometry,
  Camera,
  Color,
  ConeGeometry,
  DoubleSide,
  Euler,
  type IUniform,
  Matrix4,
  Mesh,
  Points,
  Quaternion,
  type Scene,
  ShaderMaterial,
  Vector3,
  type Vector4,
} from 'three';
import { ball, type Face, type Joint, letGo, over, type Part, type Point, rig, smooth, tube, turns } from './rig';
import { LIGHT } from './kit';
import { speckFragment } from './shaders';
import { HIDE } from './skins';

const { sin, cos, max, exp, abs, sqrt, tanh, PI } = Math;
const TURN = 2 * PI;
const BUBBLES = 34;
const SIDES = [['A', 1], ['B', -1]] as const;

const ORANGE = '#ff8a2b';
const RUST = '#b5432a';
const SEAM = '#8a3323';
const GLASS = '#a9cfe6';
const LAMP = '#fff0b8';

/** It faces +z, and is just under three metres from dome to propeller. */
const WIDE = 0.5;
const HIGH = 0.54;
/** The glass dome at the front is part of a ball: where its rim is, how big it is, and how far its middle sits behind the rim. */
const DOME = { rim: 0.94, r: 0.345, back: 0.03 };
/** How thick the hull is along its length, as a share of its fattest: drawn in a little to meet the dome, tapering to a point at the tail. */
const girth = (z: number) => (z > 0.3 ? 1 - 0.3 * ((z - 0.3) / 0.64) ** 2 : 1 - 0.86 * (max(0, 0.3 - z) / 1.6) ** 1.9);
const LAMP_AT: Point = [0, -0.5, 0.86];

const joints: Joint[] = [
  { name: 'root', at: [0, 0, 0] },
  { name: 'body', parent: 'root', at: [0, 0, 0] },
  // The clips only move the hull. The propeller, planes and rudder answer to the way it's steering.
  { name: 'prop', parent: 'body', at: [0, 0, -1.36] },
  { name: 'bow', parent: 'body', at: [0, -0.2, 0.5] },
  { name: 'stern', parent: 'body', at: [0, 0, -0.95] },
  { name: 'rudder', parent: 'body', at: [0, 0, -0.95] },
];

/** Sky blue glass: pale at the top, deeper below, with the light caught in a short curve. */
const skyInGlass = ([x, y, z]: Point) => {
  const [round, tip] = [Math.atan2(x, y), (z - DOME.rim + DOME.back) / DOME.r];
  if (abs(abs(round) - 0.75) < 0.27 && tip > 0.42 && tip < 0.62) return '#f3fbff';
  return `#${new Color('#1f93ea').lerp(new Color('#86d9ff'), smooth(0.5 + (y / DOME.r) * 0.6)).getHexString()}`;
};

function parts(): Part[] {
  const sides = 48;
  const ring = (z: number, out = 0): Point[] =>
    Array.from({ length: sides }, (_, i): Point => {
      const angle = (i / sides) * TURN;
      return [cos(angle) * (WIDE * girth(z) + out), sin(angle) * (HIGH * girth(z) + out), z];
    });
  const between = (rings: Point[][]): Face[] =>
    rings.slice(1).flatMap((b, r) =>
      b.flatMap((_, i): Face[] => {
        const [a, j] = [rings[r], (i + 1) % sides];
        return [[a[i], a[j], b[i]], [a[j], b[j], b[i]]];
      }),
    );
  const hull = [DOME.rim, 0.84, 0.74, 0.62, 0.48, 0.3, 0.1, -0.1, -0.3, -0.5, -0.7, -0.88, -1.04, -1.18, -1.3].map((z) => ring(z));
  // Round the ball from its rim to the very tip, so there's no gap at the front.
  const dome = Array.from({ length: 19 }, (_, j) => {
    const a = Math.asin(DOME.back / DOME.r) + (j / 18) * (PI / 2 - Math.asin(DOME.back / DOME.r));
    return Array.from({ length: sides }, (_, i): Point => [cos((i / sides) * TURN) * DOME.r * cos(a), sin((i / sides) * TURN) * DOME.r * cos(a), DOME.rim - DOME.back + DOME.r * sin(a)]);
  });
  // A stout ring holds the glass to the hull.
  const seam = [[-0.05, 0], [-0.045, 0.022], [0.02, 0.022], [0.034, 0.008], [0.034, -0.05]].map(([z, out]) => ring(DOME.rim, out).map(([x, y]): Point => [x, y, DOME.rim + z]));
  /** A flat plate cut to an outline, thick in the middle and thin at the edge. */
  const plate = (outline: Point[], thick: Point): Face[] => {
    const middle = [0, 1, 2].map((i) => outline.reduce((sum, p) => sum + p[i], 0) / outline.length);
    return [1, -1].flatMap((t) => outline.map((p, i): Face => [p, outline[(i + 1) % outline.length], middle.map((v, k) => v + thick[k] * t) as Point]));
  };

  // Paint weathers and glass doesn't, so each part says which it is. Below zero, it shines by itself.
  const made: Part[] = [
    { faces: between(hull), tint: ORANGE, on: 'body' },
    // A glass dome to look out of
    { faces: between(dome), tint: skyInGlass, on: 'body' },
    { faces: between(seam), tint: SEAM, on: 'body' },
    // Rivets behind the ring
    ...Array.from({ length: 18 }, (_, i): Part => {
      const angle = ((i + 0.5) / 18) * TURN;
      const z = DOME.rim - 0.1;
      return { faces: ball([cos(angle) * WIDE * girth(z), sin(angle) * HIGH * girth(z), z], [0.016, 0.016, 0.016], 6, 3), tint: SEAM, on: 'body' };
    }),
    // Tower: its back slopes, its front stands up, with a window to look out of
    { faces: tube([[0, 0.42, 0.06], [0, 0.6, 0.08], [0, 0.8, 0.1], [0, 0.92, 0.12], [0, 0.95, 0.12]], [[0.25, 0.42], [0.22, 0.36], [0.2, 0.31], [0.185, 0.28], [0.15, 0.24]], 18), tint: ORANGE, on: 'body' },
    { faces: tube([[0, 0.94, 0.12], [0, 0.975, 0.12]], [[0.165, 0.255], [0.15, 0.24]], 18), tint: RUST, on: 'body' },
    ...[1.02, 1].flatMap((grow, layer): Part[] => [
      {
        faces: Array.from({ length: 8 }, (_, i): Face[] => {
          const wide = layer ? 0.9 : 1.08;
          const [low, high] = layer ? [0.7, 0.83] : [0.675, 0.855];
          const at = (k: number, y: number): Point => {
            const angle = PI / 2 + (k / 8 - 0.5) * wide * 2;
            const [w, d] = [0.24 - (y - 0.42) * 0.1, 0.4 - (y - 0.42) * 0.235];
            return [cos(angle) * (w + 0.012 * grow + layer * 0.008), y, 0.06 + (y - 0.42) * 0.115 + sin(angle) * (d + 0.012 * grow + layer * 0.008)];
          };
          return [[at(i, low), at(i + 1, low), at(i + 1, high)], [at(i, low), at(i + 1, high), at(i, high)]];
        }).flat(),
        tint: layer ? GLASS : SEAM,
        on: 'body',
      },
    ]),
    // Two antennas
    ...([[0.2, 1.3], [0.02, 1.46]] as const).flatMap(([z, tip]): Part[] => [
      { faces: tube([[0, 0.96, z], [0, tip - 0.2, z]], [[0.032, 0.032], [0.03, 0.03]], 8), tint: RUST, on: 'body' },
      { faces: tube([[0, tip - 0.21, z], [0, tip, z], [0, tip + 0.02, z]], [[0.016, 0.016], [0.015, 0.015], [0.006, 0.006]], 6), tint: SEAM, on: 'body' },
    ]),
    // Tail: upright fins that steer, level ones that trim
    ...[1, -1].map((s): Part => ({ faces: plate([[0, 0.24 * s, -0.72], [0, 0.6 * s, -1.02], [0, 0.63 * s, -1.08], [0, 0.61 * s, -1.24], [0, 0.56 * s, -1.27], [0, 0.1 * s, -1.2]], [0.045, 0, 0]), tint: RUST, on: 'rudder' })),
    { faces: tube([[0, 0, -1.28], [0, 0, -1.38], [0, 0, -1.46], [0, 0, -1.5]], [[0.075, 0.075], [0.07, 0.07], [0.05, 0.05], [0.015, 0.015]], 12), tint: SEAM, on: 'prop' },
    ...Array.from({ length: 3 }, (_, i): Part => {
      const at = (r: number, turn: number, z: number): Point => [cos((i / 3) * TURN + turn) * r, sin((i / 3) * TURN + turn) * r, z];
      const edge = [at(0.05, -0.4, -1.36), at(0.18, -0.42, -1.34), at(0.28, -0.24, -1.35), at(0.32, 0.04, -1.38), at(0.28, 0.32, -1.42), at(0.18, 0.46, -1.43), at(0.05, 0.5, -1.41)];
      return { faces: edge.slice(1, -1).map((p, k): Face => [edge[0], p, edge[k + 2]]), tint: RUST, on: 'prop' };
    }),
    // Searchlight
    { faces: tube([[0, -0.42, 0.62], [0, -0.48, 0.7], LAMP_AT], [[0.04, 0.04], [0.085, 0.08], [0.09, 0.085]], 12), tint: RUST, on: 'body' },
    { faces: tube([LAMP_AT, [0, -0.501, 0.876]], [[0.07, 0.066], [0.064, 0.06]], 12), tint: LAMP, on: 'body' },
    ...SIDES.flatMap(([, s]): Part[] => [
      { faces: plate([[0.2 * s, 0, -0.74], [0.56 * s, 0, -1.04], [0.58 * s, 0, -1.1], [0.55 * s, 0, -1.24], [0.1 * s, 0, -1.2]], [0, 0.04, 0]), tint: RUST, on: 'stern' },
      { faces: plate([[0.42 * s, -0.16, 0.68], [0.66 * s, -0.22, 0.54], [0.7 * s, -0.23, 0.48], [0.67 * s, -0.225, 0.4], [0.43 * s, -0.17, 0.4]], [0.012 * s, 0.035, 0]), tint: RUST, on: 'bow' },
      // Portholes, a dark ring round pale glass
      ...[0.34, 0.0, -0.34].flatMap((z): Part[] => {
        const y = 0.09;
        const x = WIDE * girth(z) * sqrt(1 - (y / (HIGH * girth(z))) ** 2);
        return [
          { faces: tube([[(x - 0.06) * s, y, z], [(x + 0.022) * s, y, z], [(x + 0.034) * s, y, z]], [[0.132, 0.132], [0.128, 0.128], [0.112, 0.112]], 18), tint: SEAM, on: 'body' },
          { faces: tube([[(x + 0.024) * s, y, z], [(x + 0.042) * s, y, z]], [[0.092, 0.092], [0.088, 0.088]], 18), tint: GLASS, on: 'body' },
        ];
      }),
    ]),
  ];
  return made.map((part) => ({ mood: part.tint === LAMP ? -1 : part.tint === GLASS || part.tint === skyInGlass ? 0 : 1, ...part }));
}

function clips() {
  const under = 2.8;
  const hold = 5;
  const roll = 2.2;
  return {
    /** Under way: steady, with the smallest of rolls. */
    cruise: new AnimationClip('cruise', under, [turns('body', under, (k) => [0.012 * sin(TURN * k), 0, 0.05 * sin(TURN * k + 0.8)])]),
    /** Holding still in a slow swell. */
    float: new AnimationClip('float', hold, [turns('body', hold, (k) => [0.05 * sin(TURN * k), 0.04 * sin(TURN * k + 2), 0.06 * sin(TURN * k + 1)])]),
    /** All the way round its own keel. */
    roll: new AnimationClip('roll', roll, [turns('root', roll, (k) => [0, 0, TURN * smooth(k)], 28)]),
  };
}

/** Which way the lamp points when nothing asks for it: a little down. */
const AHEAD = new Vector3(0, -sin(0.16), cos(0.16));

const bubbleVertex = /* glsl */ `
attribute vec4 born; // where, and when
attribute float size;
uniform float uTime;
uniform float uPixels;
varying float vShow;
varying float vRound;
void main() {
  float age = uTime - born.w;
  vec3 world = born.xyz + vec3(sin(age * 4.0 + size * 30.0) * 0.07, age * (0.7 + size * 0.6), cos(age * 3.0 + size * 20.0) * 0.05);
  vec4 view = viewMatrix * vec4(world, 1.0);
  vShow = step(0.0, age) * smoothstep(0.0, 0.15, age) * (1.0 - smoothstep(2.2, 3.6, age)) * step(world.y, 0.0) * 1.5;
  vRound = 1.0;
  gl_Position = projectionMatrix * view;
  gl_PointSize = uPixels * (0.018 + size * 0.09) * (1.0 + age * 0.15) / max(-view.z, 0.4);
}`;

const beamVertex = /* glsl */ `
varying float vAlong;
varying vec3 vNormalView;
varying vec3 vView;
void main() {
  vAlong = 1.0 - uv.y;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vView = view.xyz;
  vNormalView = normalMatrix * normal;
  gl_Position = projectionMatrix * view;
}`;

const beamFragment = /* glsl */ `
uniform float uBeam;
varying float vAlong;
varying vec3 vNormalView;
varying vec3 vView;
${LIGHT}
void main() {
  float edge = abs(dot(normalize(vNormalView), normalize(vView)));
  gl_FragColor = vec4(vec3(1.0, 0.93, 0.68) * edge * edge * pow(max(1.0 - vAlong, 0.0), 1.7) * uBeam * (1.0 - 0.9 * calmHere()) * (1.0 - 0.9 * uStanding), 1.0);
  #include <colorspace_fragment>
}`;

/** One step of a spring that never overshoots, exact at any frame rate. The higher `stiff` is, the sooner it's there. */
export function settle(what: { at: number; rate: number }, to: number, stiff: number, dt: number) {
  const off = what.at - to;
  const pull = what.rate + stiff * off;
  const left = exp(-stiff * dt);
  what.at = to + (off + pull * dt) * left;
  what.rate = (what.rate - stiff * pull * dt) * left;
}

/** A submarine that goes down with you. It keeps pace while you travel, and signals with its light where you stop. */
export function createSubmarine(scene: Scene, shared: Record<string, IUniform>) {
  const { mesh, bone } = rig(joints, parts(), shared, [HIDE.smooth, 3, 0.12, 0.9], true);
  mesh.name = 'Submarine';
  scene.add(mesh);

  const beam = new Mesh(
    new ConeGeometry(0.7, 4.4, 24, 1, true).translate(0, -2.2, 0).rotateX(-PI / 2 + 0.16),
    new ShaderMaterial({ vertexShader: beamVertex, fragmentShader: beamFragment, uniforms: { ...shared, uBeam: { value: 0 } }, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }),
  );
  beam.position.set(...LAMP_AT);
  beam.frustumCulled = false;
  beam.renderOrder = 3;
  bone('body').add(beam);

  const born = new BufferAttribute(new Float32Array(BUBBLES * 4).fill(-99), 4);
  const bubbles = new Points(
    new BufferGeometry(),
    new ShaderMaterial({ vertexShader: bubbleVertex, fragmentShader: speckFragment, uniforms: shared, transparent: true, depthWrite: false, blending: AdditiveBlending }),
  );
  bubbles.geometry.setAttribute('position', new BufferAttribute(new Float32Array(BUBBLES * 3), 3));
  bubbles.geometry.setAttribute('born', born);
  bubbles.geometry.setAttribute('size', new BufferAttribute(Float32Array.from({ length: BUBBLES }, () => Math.random() ** 1.6 * 0.6), 1));
  bubbles.frustumCulled = false;
  bubbles.renderOrder = 4;
  scene.add(bubbles);
  let next = 0;
  let breath = 0;

  const mixer = new AnimationMixer(mesh);
  const made = clips();
  const cruise = mixer.clipAction(made.cruise).play();
  const float = mixer.clipAction(made.float).play();
  const roll = mixer.clipAction(made.roll);
  const letting = new Set<AnimationAction>();

  const at = new Vector3();
  const goal = new Vector3();
  const [before, helmBefore] = [new Vector3(), new Vector3()];
  const [up, front, side] = [new Vector3(0, 1, 0), new Vector3(), new Vector3()];
  const basis = new Matrix4();
  const steer = new Quaternion();
  const heading = new Euler(0, 0, 0, 'YXZ');
  const tail = new Vector3();
  /** Which way the lamp really points. It swings, and never jumps. */
  const [aimed, wanted, unturned] = [new Vector3(0, 0, 1), new Vector3(), new Quaternion()];
  /** Everything that moves it goes through one of these, so it can't start or stop with a jolt. */
  const [across, high, size, behind, effort, climb, turn, spin, bow] = Array.from({ length: 9 }, () => ({ at: 0, rate: 0 }));
  let placed = false;
  let stop = -1;
  let sway = 0;
  /** Seconds since it last signalled. */
  let flash = 9;
  let glow = 1;

  /** Where to be, seen from the camera: across and up from -1 to 1, and how many metres off. */
  function follow(camera: Camera & { fov: number; aspect: number }, x: number, y: number, away: number) {
    const high = away * Math.tan((camera.fov * PI) / 360);
    return goal.set(x * high * camera.aspect, y * high, -away).applyMatrix4(camera.matrixWorld);
  }

  function once(action: AnimationAction) {
    letting.delete(action);
    over(action, true, 0.25);
  }

  return {
    parts: [mesh, bubbles],
    /** Middle of the hull. */
    at,
    /** How much room it needs all round. */
    /** How hard the propeller is turning, from 0 to 1. */
    work: () => effort.at,
    reach: () => 0.16 + 1.37 * mesh.scale.x,
    /** Right round its own keel, unless already at it. */
    tumble() {
      if (!roll.isRunning()) once(roll);
    },
    show(on: boolean) {
      mesh.visible = bubbles.visible = on;
      if (on) return;
      placed = false;
      (shared.uLamp.value as Vector4).w = 0;
    },
    /** `parked` is the stop being held at, or -1 on the way. `surface` is how high to float when it's up in the air. */
    step(dt: number, time: number, camera: Camera & { fov: number; aspect: number }, seat: { x: number; y: number; away: number; size: number; bow?: number; heads?: 1 | -1 }, parked: number, depth: number, surface: number | null, look: { x: number; y: number }, aim: Vector3 | null) {
      const still = dt === 0;
      // In place at once if nobody has seen it yet. After that it glides.
      const fresh = !placed || still;
      const glide = (what: { at: number; rate: number }, to: number, stiff: number) => {
        if (fresh) [what.at, what.rate] = [to, 0];
        else settle(what, to, stiff, dt);
        return what.at;
      };
      if (fresh) helmBefore.copy(camera.position);
      const [sinking, pace] = still ? [0, 0] : [(helmBefore.y - camera.position.y) / dt, helmBefore.distanceTo(camera.position) / dt];
      helmBefore.copy(camera.position);
      // It hangs back a little as you set off, and catches up once you slow down.
      const late = glide(behind, 0.16 * tanh(sinking * 0.06), 2.6);
      follow(camera, glide(across, seat.x, 5), glide(high, seat.y, 5) + late, seat.away);
      if (surface !== null) goal.y = surface;
      at.copy(goal);
      if (fresh) before.copy(at);
      const rising = glide(climb, still || surface !== null ? 0 : (at.y - before.y) / dt, 3.5);
      before.copy(at);
      placed = true;
      const work = glide(effort, smooth(pace / 5), 3.2);
      const calm = 1 - work;

      // Shows its side, never its stern: its bow points into the picture, and dips on the way down.
      front.copy(camera.position).sub(at).setY(0).normalize();
      side.crossVectors(up, front);
      mesh.quaternion.setFromRotationMatrix(basis.makeBasis(side, up, front));
      // Turning round shows its nose, so it only does that when its next place is on the other side.
      const facing = glide(turn, seat.heads ?? (seat.x > 0.2 ? -1 : 1), 2.8);
      const dive = work * 0.38 * tanh(-rising * 0.1);
      heading.set(dive, facing * (glide(bow, seat.bow ?? 1.04, 2.4) + 0.08 * work) + sin(time * 0.25) * 0.08 + calm * look.x * 0.1, -facing * work * 0.14);
      mesh.quaternion.multiply(steer.setFromEuler(heading));
      sway += dt;
      mesh.position.copy(at);
      const big = glide(size, seat.size, 5);
      mesh.position.y += still ? 0 : sin(sway * 1.35) * 0.09 * big * calm;
      mesh.scale.setScalar(big);

      cruise.setEffectiveWeight(max(0.0001, work));
      cruise.setEffectiveTimeScale(0.8 + 1.1 * work);
      float.setEffectiveWeight(max(0.0001, calm));
      if (parked !== stop) {
        stop = parked;
        if (parked > 0 && !still) flash = 0;
      }
      letGo(roll, 0.25, letting);
      mixer.update(dt);
      // The planes and the rudder do what it takes to get there. At rest they trim towards your pointer.
      const trim = dive * 0.9 + calm * look.y * -0.22;
      bone('bow').rotation.x = trim;
      bone('stern').rotation.x = -trim;
      bone('rudder').rotation.y = -facing * work * 0.3 - calm * look.x * 0.3;
      // The propeller takes a while to run down.
      bone('prop').rotation.z += dt * glide(spin, 14 + 26 * work, 1.6);

      flash += dt;
      // Two short, one long.
      const lit = still || flash > 1.9 || [0.25, 0.62, 1].some((t, i) => flash > t && flash < t + [0.18, 0.18, 0.6][i]) || flash < 0.12;
      // Where the lamp is the only light there is, it dips instead of going out.
      glow += ((lit ? 1 : 0.06 + 0.66 * smooth((depth - 12) / 20)) - glow) * (still ? 1 : 1 - exp(-26 * dt));
      beam.material.uniforms.uBeam.value = surface === null && Math.abs(seat.x) < 2 ? 0.5 * glow * (0.35 + 0.65 * smooth((depth - 6) / 16)) : 0;
      // What it falls on lights up too, more the darker it gets.
      mesh.updateMatrixWorld();
      tail.set(...LAMP_AT).applyMatrix4(bone('body').matrixWorld);
      const way = side.copy(AHEAD).transformDirection(bone('body').matrixWorld);
      wanted.copy(way);
      if (aim) {
        // It can't shine back through its own hull.
        wanted.subVectors(aim, tail).normalize();
        wanted.addScaledVector(way, Math.max(0, 0.3 - wanted.dot(way))).normalize();
      }
      aimed.lerp(wanted, fresh ? 1 : 1 - exp(-3.4 * dt)).normalize();
      (shared.uLampWay.value as Vector3).copy(aimed);
      bone('body').getWorldQuaternion(unturned).invert();
      beam.quaternion.setFromUnitVectors(AHEAD, wanted.copy(aimed).applyQuaternion(unturned));
      (shared.uLamp.value as Vector4).set(tail.x, tail.y, tail.z, surface === null ? glow * (0.25 + 4.6 * smooth((depth - 4) / 30)) : 0.4 * glow);
      if (!still && surface === null) {
        breath -= dt;
        if (breath < 0) {
          // A few at a time when resting, a steady stream when working.
          breath = work > 0.4 ? 0.09 : Math.random() < 0.7 ? 0.14 : 1.6;
          tail.set(0, 0.12, -0.2);
          bone('prop').localToWorld(tail);
          born.setXYZW(next, tail.x, tail.y, tail.z, time);
          born.needsUpdate = true;
          next = (next + 1) % BUBBLES;
        }
      }
    },
    dispose() {
      mixer.stopAllAction();
      mesh.skeleton.dispose();
      for (const thing of [mesh, beam, bubbles]) {
        thing.geometry.dispose();
        (thing.material as ShaderMaterial).dispose();
      }
    },
  };
}
