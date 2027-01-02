import { BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Euler, Mesh, type PerspectiveCamera, Quaternion, type Scene, ShaderMaterial, Vector3 } from 'three';
import { barycentric } from './bary';
import type { Moment, Shared } from './moment';
import { boatFragment, boatVertex } from './shaders';

/**
 * A sheet of paper that folds itself into a boat, the way a child does it: in half, both corners down to the middle, both brims up,
 * and then it's opened and pulled into shape. Every crease but the last turns like a hinge, so the paper never stretches.
 */

/** Half the width of the sheet, and the height of a brim. The flat sheet is twice as wide as the first, and four times that and twice the other high. */
const HALF = 2.3;
const BRIM = 0.75;
export const SHEET = { wide: 2 * HALF, high: 2 * (HALF + BRIM) };
/** When each step happens, in seconds. The boat is on the water at the end. */
const STEPS = { lift: [0, 0.8], halve: [0.5, 1.1], corners: [1.0, 1.55], brims: [1.5, 2.0], open: [1.95, 2.75], glide: [2.5, 3.8] } as const;
export const FOLDING = STEPS.glide[1];

type Spot = readonly [x: number, y: number, z: number];
interface Corner {
  /** On the sheet folded in half, with the crease of the brim at 0. */
  flat: readonly [x: number, y: number];
  /** On the finished boat. */
  boat: Spot;
  /** 1 for the half that faces you, -1 for the one behind. */
  layer: 1 | -1;
  /** A loose corner of the sheet, or part of a brim. */
  moves: 'corner' | 'brim' | '';
}

/** Three of these to a triangle. The places on the boat are those of `foldBoat()`. */
export const CORNERS: readonly Corner[] = ([1, -1] as const).flatMap((layer) => {
  const at = (flat: readonly [number, number], boat: readonly [number, number, number], moves: Corner['moves'] = ''): Corner => ({ flat, boat: [boat[0], boat[1], boat[2] * layer], layer, moves });
  const brim = {
    bow: at([HALF, -BRIM], [2.6, 1.3, 0], 'brim'),
    rim: at([0, -BRIM], [0, 0.55, 0.95], 'brim'),
    stern: at([-HALF, -BRIM], [-2.6, 1.3, 0], 'brim'),
    fore: at([HALF, 0], [1.4, -0.35, 0], 'brim'),
    chine: at([0, 0], [0, -0.35, 0.5], 'brim'),
    aft: at([-HALF, 0], [-1.4, -0.35, 0], 'brim'),
    well: at([0, -BRIM], [0, 0.35, 0], 'brim'),
  };
  const peak = at([0, HALF], [0, 2.15, 0]);
  const foot = at([0, 0], [0, 0.4, 0.62]);
  return [
    [brim.bow, brim.rim, brim.fore],
    [brim.fore, brim.rim, brim.chine],
    [brim.chine, brim.rim, brim.aft],
    [brim.aft, brim.rim, brim.stern],
    [brim.fore, brim.chine, brim.aft],
    [brim.bow, brim.well, brim.rim],
    [brim.stern, brim.rim, brim.well],
    ...([1, -1] as const).flatMap((side) => {
      const end = at([HALF * side, 0], [1.15 * side, 0.6, 0]);
      return [
        [peak, end, foot],
        [peak, at([HALF * side, HALF], [0, 0.4, 0.62], 'corner'), end],
      ];
    }),
  ].flat();
});

const smooth = (k: number) => {
  const u = Math.min(1, Math.max(0, k));
  return u * u * (3 - 2 * u);
};
const within = (t: number, [from, to]: readonly [number, number]) => smooth((t - from) / (to - from));
const { PI, SQRT1_2, abs, cos, sin } = Math;

/** The paper, `t` seconds after it was sent. Three numbers to a corner, with the middle of it at 0 until it's a boat. */
export function foldedAt(t: number, out = new Float32Array(CORNERS.length * 3)) {
  const [halved, turned, raised, opened] = [within(t, STEPS.halve), within(t, STEPS.corners), within(t, STEPS.brims), within(t, STEPS.open)];
  let [low, high] = [9, -9];
  CORNERS.forEach(({ flat: [fx, fy], boat, layer, moves }, i) => {
    let [x, y, z] = [fx, fy, 0];
    if (moves === 'corner') {
      // It swings over the slanting line from the top of the sheet to its side, and lands in the middle.
      const [off, a] = [HALF * SQRT1_2, PI * turned];
      const side = Math.sign(fx);
      const reach = off * (1 - cos(a)) * SQRT1_2;
      x -= side * reach;
      y -= reach;
      z += off * sin(a);
    }
    if (moves === 'brim') {
      const a = PI * raised;
      z += layer * -y * sin(a);
      y *= cos(a);
    }
    if (layer < 0) {
      // The half behind starts above the other, and comes down at the back.
      const [off, a] = [HALF - y, PI * (1 - halved)];
      y = HALF - off * cos(a);
      z -= off * sin(a);
    }
    // Paper has a thickness, and a little air in its folds.
    z += (moves === 'corner' ? 0.012 * turned : layer * (moves === 'brim' ? 0.03 * raised : 0.006) * halved) * (1 - opened);
    x += (boat[0] - x) * opened;
    y += (boat[1] - y) * opened;
    z += (boat[2] - z) * opened + layer * 0.5 * sin(PI * opened) * (abs(fx) < 0.1 && moves === 'brim' ? 1 : 0);
    out.set([x, y, z], i * 3);
    low = Math.min(low, y);
    high = Math.max(high, y);
  });
  const middle = ((low + high) / 2) * (1 - opened);
  for (let i = 1; i < out.length; i += 3) out[i] -= middle;
  return out;
}

/** Where the letter is on the page, in pixels from the top left corner of the screen. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Takes the letter off the page, folds it in front of you and sets it on the water. */
export function createFolding(scene: Scene, camera: PerspectiveCamera, shared: Shared, now: Moment, landed: (at: Vector3, turn: Quaternion) => void) {
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(foldedAt(0), 3).setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', position);
  geometry.setAttribute('bary', barycentric(CORNERS.length));
  // It shares its shader with the boats, which can also come apart. This one never does.
  geometry.setAttribute('middle', new BufferAttribute(new Float32Array(CORNERS.length * 3), 3));
  geometry.setAttribute('fling', new BufferAttribute(new Float32Array(CORNERS.length * 4), 4));
  const uniforms = { ...shared, uPaper: { value: new Color('#ffffff') }, uApart: { value: 0 }, uFresh: { value: 1 } };
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: boatVertex, fragmentShader: boatFragment, uniforms, side: DoubleSide }));
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);

  let time = -1;
  let page: Rect = { x: 0, y: 0, width: 1, height: 1 };
  const goal = { at: new Vector3(), yaw: 0, scale: 1 };
  const [from, held, size, flat] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const [facing, tilted, afloat] = [new Quaternion(), new Quaternion(), new Quaternion()];
  const lean = new Euler();
  /** The place behind this pixel, so many metres straight ahead. */
  const behind = (x: number, y: number, away: number, out: Vector3) => {
    const unit = (2 * away * Math.tan((camera.fov * PI) / 360)) / now.height;
    return out.set((x - now.width / 2) * unit, (now.height / 2 - y) * unit, -away).applyMatrix4(camera.matrixWorld);
  };
  const NEAR = 8;

  return {
    mesh,
    get busy() {
      return time >= 0;
    },
    start(rect: Rect, at: { x: number; y: number; z: number }, yaw: number, scale: number) {
      time = 0;
      page = rect;
      goal.at.copy(at);
      Object.assign(goal, { yaw, scale });
    },
    step(dt: number) {
      mesh.visible = time >= 0;
      if (!mesh.visible) return;
      time += dt;
      const { portrait, width: w, height: h } = now;
      foldedAt(time, position.array as Float32Array<ArrayBuffer>);
      position.needsUpdate = true;
      const unit = (2 * NEAR * Math.tan((camera.fov * PI) / 360)) / h;
      const [lifted, gliding] = [within(time, STEPS.lift), within(time, STEPS.glide)];
      // A letter wider than it's high is the same sheet, turned on its side.
      const lying = page.width > page.height;
      facing.copy(camera.quaternion);
      if (lying) facing.multiply(afloat.setFromEuler(lean.set(0, 0, PI / 2)));
      tilted.copy(camera.quaternion).multiply(afloat.setFromEuler(lean.set(0.16 + 0.1 * sin(time * 2.1), -0.42 + 0.5 * within(time, STEPS.halve), 0.05 * sin(time * 1.7))));
      behind(page.x + page.width / 2, page.y + page.height / 2, NEAR, from);
      behind(w * (portrait ? 0.5 : 0.66), h * (portrait ? 0.6 : 0.42), NEAR, held);
      const [across, along] = lying ? [page.height, page.width] : [page.width, page.height];
      const rest = (portrait ? 0.3 * w : 0.3 * h) * unit / SHEET.wide;
      // Out to the side first and up after, clear of the words above it.
      mesh.position.copy(from).lerp(held, lifted);
      mesh.position.addScaledVector(flat.subVectors(held, from).setX(0).setZ(0), lifted ** 3 - lifted);
      mesh.position.y -= portrait ? 0 : 0.3 * sin(PI * lifted);
      mesh.quaternion.copy(facing).slerp(tilted, lifted);
      size.setScalar(rest);
      flat.set((across * unit) / SHEET.wide, (along * unit) / SHEET.high, 1);
      mesh.scale.copy(flat).lerp(size, within(time, [0, 0.5]));
      if (gliding > 0) {
        mesh.position.lerp(goal.at, gliding);
        // It's set down from above, and not pushed along.
        mesh.position.y += 0.9 * sin(PI * gliding) * (1 - gliding);
        mesh.quaternion.slerp(afloat.setFromEuler(lean.set(0, goal.yaw, 0)), smooth(gliding * 1.15));
        mesh.scale.lerp(size.setScalar(goal.scale), gliding);
      }
      // On the page it's as white as the page. In the night it's lit by what's inside it.
      uniforms.uFresh.value = 1 - within(time, [0.1, 1.3]);
      if (time < FOLDING) return;
      time = -1;
      mesh.visible = false;
      landed(mesh.position, mesh.quaternion);
    },
    stop() {
      time = -1;
      mesh.visible = false;
    },
    dispose() {
      geometry.dispose();
      mesh.material.dispose();
    },
  };
}
