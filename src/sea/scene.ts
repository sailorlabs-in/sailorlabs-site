import { Color, Mesh, PerspectiveCamera, Points, Scene, Vector2, Vector3, WebGLRenderer } from 'three';
import type { Charm } from './charms';
import { createClouds } from './clouds';
import { createCity, type Look } from './city';
import { createFinish } from './finish';
import { createHeld, type Print, type Spaces } from './held';
import { type Pose, poseAt } from './journey';
import { setDetail } from './kit';
import { createGarden, createShade, HOST } from './garden';
import { createLife } from './life';
import { createModels, type Model, type Reading, UNREAD } from './models';
import { createShared, type Moment } from './moment';
import { submarineRoom, surfacedAt } from './mooring';
import { createOctopus } from './octopus';
import { BACK, DIVE, LOST, NOWHERE, type PlaceId, spotsOf, WRECK } from './places';
import { createSunk } from './sunk';
import { chipOf, createSharpness, qualityFor } from './quality';
import { BED, DEN, seabed } from './sand';
import { createShore } from './shore';
import type { Ball, Wall } from './shy';
import { createSpecks } from './specks';
import { createGlass } from './glass';
import { DEEPEST, glanceAt, NEARBY, posesFor, type Seat, seatAt, type StopName, STOPS } from './stops';
import { createSubmarine } from './submarine';
import { createSurface } from './surface';
import { pace, secondsFor, type Trip, tripAt, type View3 } from './trip';
import { waveAt } from './waves';

/** What fills the screen: daylight, open water, or the night sky. */
export type Water = 'day' | 'under' | 'night';
/** How the warm-up is going. */
export type Report = (step: 'shaders' | 'prints' | 'dive', done: number, of: number) => void;
type Box = { left: number; right: number; top: number; bottom: number };

/** What the long page tells the scene every frame. */
export interface DiveView extends Spaces {
  /** Position on the route, see journey.ts. */
  route: number;
  /** Where the words at the nearest stop are, in pixels. */
  words: { left: number; right: number; top: number; bottom: number };
  /** Where the page has room for the submarine, at the stops that keep some. */
  seats: Partial<Record<StopName, Seat>>;
  /** Whether there's room for the names of the boats. */
  names: boolean;
}

/** The page in front of the sea, and what it can be asked. */
export interface Front {
  place: PlaceId;
  dive?(): DiveView;
  /** What the page shows over the open sea by day or by night, in pixels, for the dolphins and the whale to keep clear of. */
  covers?(stop: 'top' | 'contact'): Box[];
  study?(): Reading;
}

export interface Label {
  text: string;
  x: number;
  y: number;
  /** Farther is larger. */
  away: number;
  show: number;
}

interface Options {
  still: boolean;
  start: PlaceId;
  /** The theme the city wears, except while another is picked and its section is in view. */
  look: Look;
  prints: Print[];
  charms: Charm[];
  models: Model[];
  onLabels: (labels: Label[]) => void;
  onWater: (water: Water) => void;
  /** How much of a trip is done, from 0 to 1. */
  onTrip: (done: number) => void;
  /** The graphics card let go of everything, or has it back. */
  onLost: (lost: boolean) => void;
}

/** The water by depth, in metres: looking up, straight ahead and down. Turquoise, then blue, then near-black with violet in it. */
const WATER: readonly (readonly [deep: number, top: string, mid: string, low: string])[] = [
  [0, '#9be6e6', '#3fabc0', '#1a6488'],
  [5, '#80d9d8', '#2c93ac', '#185576'],
  [8, '#62c5cc', '#257f9f', '#15496a'],
  [14, '#45a3bd', '#1b6a92', '#113c60'],
  [20, '#3282a4', '#17557c', '#0f3151'],
  [27, '#296586', '#164160', '#0d233c'],
  [34, '#1f4b6e', '#12304d', '#10182f'],
  [42, '#17385a', '#0d233f', '#081226'],
];
/** The same by moonlight. */
const MOONLIT: typeof WATER = [
  [0, '#35618c', '#153a61', '#0b2240'],
  [17, '#315a84', '#143557', '#0b1e39'],
  [42, '#17385a', '#0d233f', '#081226'],
];
/** How far the city is from the way down, and where the middle of its glow is. */
const CITY = { x: 0, y: -40, z: -30 };
const at = (name: StopName) => STOPS.indexOf(name);
const [FIRST, THEMES, PROJECTS, QUESTIONS, NIGHT] = [at('blogforge'), at('cybercitylight'), at('projects'), at('questions'), at('contact')];
/** Just off the seabed on the way up, the sky above changes from day to night. */
const DUSK = QUESTIONS + 0.12;
/** What the lamp looks over at the two stops by the reef: the nearest coral, and then the octopus, its neighbours and what grows behind it. */
const ROUNDS: readonly (readonly (readonly [x: number, y: number, z: number])[])[] = [
  [[5.2, BED + 1.9, 0.2], [2.4, BED + 1.6, -2.6], [6.8, BED + 1, 2.4]],
  [[DEN.x + 0.1, BED + 1, DEN.z + 0.3], [DEN.x + 2.6, BED + 1.6, 0.6], [DEN.x - 0.4, BED + 1.5, -2.2], [HOST.x + 0.5, BED + 0.9, HOST.z - 0.2]],
];
const LINGER = 6;
/** Metres the blueprint has to reach to cover everything, the farthest hills included. */
const PLAN_REACH = 232;
const SURFACED: Box[] = [];
const smooth = (x: number) => Math.min(1, Math.max(0, x)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, x)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const STILL: View3 = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, right: 0, up: 0 };
const KEYS = Object.keys(STILL) as (keyof View3)[];

/** One sea for the whole visit. Pages come and go in front of it, and the camera travels between their places. */
export function createSea(canvas: HTMLCanvasElement, options: Options) {
  performance.mark('sea:begin');
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.info.autoReset = false;
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 220);
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const now: Moment = { time: 4, dt: 0, still: options.still, portrait: false, aspect: 1.6, width: 1, height: 1, route: -1, night: false, look: new Vector2(), rehearsing: false };
  const shared = createShared(camera);
  const quality = qualityFor(chipOf(renderer.getContext()), { small, asked: new URLSearchParams(window.location.search).get('detail') });
  setDetail(quality === 'plain');
  const finish = quality === 'rich' ? createFinish(shared, renderer) : null;
  const redraw = () => void (now.still && running && draw(0));

  const clouds = createClouds(renderer, shared, small || quality === 'plain');
  const surface = createSurface(scene, camera, shared, now, options.prints.length, small, quality === 'plain', clouds.texture);
  const shore = createShore(scene, shared);
  for (const m of shore.mirrored) m.layers.enable(1);
  const specks = createSpecks(scene, shared, small);
  const glass = createGlass(scene, now, surface.uniforms);
  const garden = createGarden(shared, quality === 'rich' ? [1, 0.45] : [0.45, 0.25], small ? 0.55 : quality === 'rich' ? 1 : 0.75);
  const shade = createShade();
  const life = createLife(scene, shared, small, garden, shade);
  const city = createCity(scene, shared, BED, options.look, small);
  const submarine = createSubmarine(scene, shared);
  const octopus = createOctopus(scene, shared, DEN, 0.95, seabed);
  const held = createHeld(scene, camera, renderer, shared, now, options.prints, options.charms, small, redraw);
  const models = createModels(scene, camera, shared, now, options.models, small, { garden, shade }, held.print, redraw);
  const sunk = createSunk(scene, shared, shade, models.garden);
  scene.add(camera);

  // ---- where we are ----
  let poses: Pose[] = [];
  /** The page in front, if there is one yet, and the place the camera is at or heading for. */
  let front: Front | null = null;
  let place: PlaceId = options.start;
  /** Which stop to head for before the long page is there to say. */
  let aim = 0;
  /** `old` is what the long page showed when a trip from one of its sections to another set off, and `met` says that the page has followed. */
  let trip: (Trip & { leaving: PlaceId; time: number; route: number; old: DiveView | null; met: boolean }) | null = null;
  const view: View3 = { ...STILL };
  const speed: View3 = { ...STILL };
  let fresh = true;
  let last: DiveView | null = null;

  const pointer = new Vector2();
  let pointing = false;
  const scare = shared.uScare.value;
  /** When the pointer last moved, and where the lamp looks. */
  let beckoned = -99;
  const target = new Vector3();
  const [spot, shown] = [new Vector3(), new Vector3()];
  let water: Water | '' = '';
  let disposed = false;
  /** Whether the clouds have been painted yet. */
  let painted = false;
  let running = false;
  let planned = false;
  let picked = options.look;
  /** For the browser checks: whose portrait is being taken, and from where beside it. */
  let posing: { name: string; x: number; y: number; z: number } | null = null;

  const done = () => (trip ? trip.time / trip.seconds : 1);
  const stopOf = (id: PlaceId) => at(models.stopOf(id) ?? 'projects');
  const reading = () => (front?.place === place && front.study ? front.study() : UNREAD);

  /** Where the camera should be standing by now, if it weren't on its way. */
  function standing(route: number): View3 {
    if (place === DIVE) {
      const pose = poseAt(route, poses);
      const freedom = Math.min(1, Math.max(0, route)) * 0.07;
      return { ...pose, yaw: pose.yaw - now.look.x * freedom, pitch: pose.pitch + glanceAt(route) + now.look.y * freedom * 0.6, right: 0, up: 0 };
    }
    if (models.has(place)) return models.view(place, reading(), done());
    return { ...NOWHERE, z: NOWHERE.z + (now.portrait ? BACK : 0), yaw: NOWHERE.yaw - now.look.x * 0.07, pitch: NOWHERE.pitch + now.look.y * 0.04, right: now.portrait ? 0 : 0.17, up: now.portrait ? -0.16 : -0.06 };
  }

  function travel(dive: DiveView | null) {
    const { dt, still } = now;
    now.look.lerp(pointer, still ? 0 : 1 - Math.exp(-2.5 * dt));
    if (trip?.old && dive && (Math.abs(dive.route - aim) < 0.5 || trip.time > 0.6)) trip.met = true;
    const wanted = place === DIVE ? (dive && (!trip?.old || trip.met) ? (still ? Math.round(dive.route) : dive.route) : aim) : stopOf(place);
    if (trip) {
      trip.time += dt;
      // In step with the camera, so that it's deep down when day turns to night.
      now.route = mix(trip.route, wanted, pace(done()));
    } else if (still || now.route < 0 || dt === 0 || place !== DIVE) now.route = wanted;
    // Follow the page closely, but never in a jerk.
    else now.route += (wanted - now.route) * (1 - Math.exp(-9 * dt));

    const goal = standing(trip ? wanted : now.route);
    const next = trip ? tripAt(trip, goal, trip.time) : { ...goal, roll: 0 };
    for (const key of KEYS) {
      speed[key] = dt && !fresh ? (next[key] - view[key]) / dt : 0;
      view[key] = next[key];
    }
    fresh = false;
    camera.position.set(view.x, view.y, view.z);
    if (view.y < 0 && !still) camera.position.y += Math.sin(now.time * 0.5) * 0.12;
    camera.rotation.set(view.pitch, view.yaw, next.roll, 'YXZ');
    camera.setViewOffset(now.width, now.height, -view.right * now.width, view.up * now.height, now.width, now.height);
    if (posing) {
      const at = life.schools(now.time).find((s) => s.name === posing!.name);
      if (at) {
        camera.position.set(at.x + posing.x, at.y + posing.y, at.z + posing.z);
        camera.lookAt(at.x, at.y, at.z);
        camera.clearViewOffset();
      }
    }
    camera.updateMatrixWorld();
    if (trip) {
      options.onTrip(done());
      if (done() >= 1) trip = null;
    }

    spot.set(now.look.x, now.look.y, 0.5).unproject(camera).sub(camera.position).normalize();
    scare.set(spot.x, spot.y, spot.z, scare.w + ((still || !pointing ? 0 : 1) - scare.w) * (1 - Math.exp(-3 * dt)));
  }

  const [tint, moonlit] = [new Color(), new Color()];
  /** How far the water has turned from its colours by day to those by night. */
  let dark = 0;
  function light() {
    const night = now.route > DUSK;
    if (night !== now.night) {
      now.night = night;
      surface.light();
      surface.ground(shore.ground(night));
    }
    const deep = Math.max(0, -view.y);
    dark = now.dt && !now.rehearsing ? dark + ((night ? 1 : 0) - dark) * (1 - Math.exp(-5 * now.dt)) : night ? 1 : 0;
    const from = (scale: typeof WATER, i: number, into: Color) => {
      const next = Math.max(1, scale.findIndex(([at]) => at >= Math.min(deep, DEEPEST)));
      const [upper, lower] = [scale[next - 1], scale[next]];
      return into.set(upper[i] as string).lerp(tint.set(lower[i] as string), Math.min(1, (deep - upper[0]) / (lower[0] - upper[0])));
    };
    (['uWaterTop', 'uWaterMid', 'uWaterLow'] as const).forEach((key, i) => from(WATER, i + 1, shared[key].value).lerp(from(MOONLIT, i + 1, moonlit), dark));
    shared.uRays.value = mix(0.78, 0.16, dark) * Math.exp(-deep * 0.052);
    shared.uMurk.value = 0.025 + 0.006 * smooth(deep / 36);
    spot.set(CITY.x - view.x, CITY.y - view.y, CITY.z - view.z);
    const off = spot.length();
    shared.uCityWay.value.copy(spot.divideScalar(off));
    city.shine(shared.uCityShine.value).multiplyScalar(0.22 * Math.exp(-off * 0.045) * smooth((deep - 12) / 16));
    // The blueprint runs outwards, faster the further it gets.
    if (planned || shared.uPlan.value > 0) {
      const reach = shared.uPlan.value;
      const pace = now.dt * (7 + reach * 1.7);
      shared.uPlan.value = now.still || now.dt === 0 ? (planned ? PLAN_REACH : 0) : Math.min(PLAN_REACH, Math.max(0, reach + (planned ? pace : -pace * 1.4)));
    }
    const high = view.y - waveAt(view.x, view.z, now.time).y;
    // Between two sections of the long page, air streams past, and by the time it clears you're there.
    glass.step(high, shared.uPlan.value > 0, trip?.old ? smooth(done() / 0.3) * (1 - smooth((done() - 0.36) / 0.32)) : 0);
    const here: Water = high < 0 ? 'under' : night ? 'night' : 'day';
    if (here !== water && !now.rehearsing) options.onWater((water = here));
  }

  /** The sheets and models the long page keeps room for. They fold away as the camera leaves, and come in as it gets back. */
  function spaces(dive: DiveView | null): Spaces | null {
    const k = done();
    if (trip?.old && !now.still && (!trip.met || k < 0.28)) return shifted(trip.old, -Math.min(1, k * 4));
    const from = dive ?? (trip?.leaving === DIVE ? last : null);
    if (!from) return last && held.boat ? { sheets: last.sheets.map(gone), charms: last.charms.map(gone), letter: gone(last.letter) } : null;
    if (!trip || now.still) return from;
    const move = place === DIVE ? 1 - smooth((k - 0.3) / 0.7) : -Math.min(1, k * 2.4);
    return shifted(from, move);
  }
  function shifted(from: Spaces, move: number): Spaces {
    const shift = <T extends { approach: number }>(s: T): T => ({ ...s, approach: Math.max(-1, Math.min(1, s.approach + move)) });
    return { sheets: from.sheets.map(shift), charms: from.charms.map(shift), letter: shift(from.letter) };
  }
  const gone = <T extends { approach: number }>(s: T): T => ({ ...s, approach: 1 });

  /** The camera without its bobbing, for the submarine to keep up with. */
  const helm = new PerspectiveCamera();
  /** Where the submarine keeps while you read about one project, and when you're lost. */
  const READING: Seat = { x: 0.02, y: -0.84, size: 0.22, bow: 1.7 };
  const LOOKING: Seat = { x: 0.74, y: 0.3, size: 0.3 };
  const AWAY: Seat = { x: 2.7, y: 0.4, size: 0.34 };
  /** Where the whale is, while it goes by. */
  let passing: Vector3 | null = null;
  /** What the lamp falls on. By the reef it goes from one thing to the next by itself, and follows the pointer as long as that's moving. */
  function aimed(): Vector3 | null {
    if (!trip && !models.has(place) && place !== DIVE) return target.set(WRECK.x + (now.still ? 0 : 0.8 * Math.sin(now.time * 0.3)), BED + 0.9, WRECK.z);
    const patch = trip ? null : models.landed(place);
    // On a smaller work's page, the garden behind the model.
    if (patch) return target.set(patch.x + 2.6 + (now.still ? 0 : 4.6 * Math.sin(now.time * 0.24)), BED + 1.4, patch.z - 5.5);
    // It runs along the whale's side, from its tail to its eye.
    if (passing && !now.still && now.route < QUESTIONS + 0.85) return target.copy(passing).add(spot.set(-4 + 9 * smooth((now.route - QUESTIONS - 0.2) / 0.5), -0.6, 1.2));
    if (place !== DIVE || trip || now.route < PROJECTS - 0.5 || now.route > QUESTIONS + 0.5) return null;
    const round = ROUNDS[now.route < PROJECTS + 0.5 ? 0 : 1];
    if (now.still) return target.set(...round[0]);
    const { time } = now;
    if (time - beckoned < 5) {
      // As far off as the sand is, or the coral in front of it.
      const down = scare.y < -0.02 ? (BED + 0.8 - camera.position.y) / scare.y : 99;
      return target.set(scare.x, scare.y, scare.z).multiplyScalar(Math.min(13, down)).add(camera.position);
    }
    // A few seconds with each, then across to the next.
    const [step, k] = [Math.floor(time / LINGER), smooth(((time / LINGER) % 1) * 3.4 - 2.4)];
    const [one, two] = [round[step % round.length], round[(step + 1) % round.length]];
    return target.set(mix(one[0], two[0], k), mix(one[1], two[1], k), mix(one[2], two[2], k));
  }
  const surfaced = () => now.route > NIGHT - 0.3 && view.y > 0.4 && place === DIVE;

  /** Keeps the submarine with you: close by on the way, and out among the boats at night. On a trip it goes ahead. */
  function escort() {
    const above = surfaced();
    submarine.show(view.y < -0.6 || above);
    held.boat.w = 0;
    if (!submarine.parts[0].visible) return;
    helm.position.set(view.x, view.y, view.z);
    helm.rotation.set(view.pitch, view.yaw, 0, 'YXZ');
    helm.fov = camera.fov;
    helm.aspect = now.aspect;
    helm.updateMatrixWorld();
    const near: Seat = place === DIVE ? seatAt(trip ? Math.round(now.route) : now.route, now.portrait, last?.seats) : models.has(place) ? (now.portrait ? AWAY : READING) : now.portrait ? { x: 0.46, y: -0.1, size: 0.25, away: 9, bow: 2.2 } : LOOKING;
    // It sets off first, and is waiting to one side by the time you arrive.
    const ahead = trip && !now.still ? smooth(done() / 0.22) * (1 - smooth((done() - 0.5) / 0.4)) : 0;
    const off = near.away ?? NEARBY;
    const seat = above
      ? surfacedAt(now.portrait)
      : { x: mix(near.x, 0.06, ahead) - 2 * view.right, y: mix(near.y, -0.52, ahead) - 2 * view.up, size: (near.size * off) / 5 + 0.1 * ahead, away: off + 7 * ahead, bow: near.bow, heads: near.heads };
    const wave = above ? waveAt(submarine.at.x, submarine.at.z, now.time).y + 0.12 : null;
    const stop = Math.round(now.route);
    const parked = trip ? -1 : place !== DIVE ? 100 + stop : above || Math.abs(now.route - stop) < 0.04 ? stop : -1;
    submarine.step(now.still ? 0 : now.dt, now.time, helm, seat, parked, -camera.position.y, wave, now.look, aimed());
    shown.copy(submarine.at).applyMatrix4(camera.matrixWorldInverse);
    held.boat.set(shown.x, shown.y, shown.z, above ? 0 : 0.62);
  }

  const hull: Ball = { x: 0, y: 0, z: 0, r: 0 };
  const den: Ball = { ...octopus.centre, r: 1.7 };
  /** What's in the water for the animals to go round, and what they go behind. */
  function obstacles() {
    const balls: Ball[] = [];
    const walls: Wall[] = [];
    if (submarine.parts[0].visible) balls.push(Object.assign(hull, { x: submarine.at.x, y: submarine.at.y, z: submarine.at.z, r: submarine.reach() }));
    if (octopus.mesh.visible) balls.push(den);
    held.obstacles(balls, walls);
    return { balls, walls };
  }

  /** Keeps things quiet beside the words while a stop holds still, and lets go on the way to the next. */
  function hush(dive: DiveView | null) {
    const px = surface.uniforms.uScreen.value.y / now.height;
    shared.uTall.value = surface.uniforms.uScreen.value.y;
    const box = (left: number, right: number, top: number, bottom: number, calm: number) => {
      shared.uCalm.value = calm;
      shared.uQuiet.value.set(((left + right) / 2) * px, (now.height - (top + bottom) / 2) * px, (Math.max(0, right - left) / 2) * px, (Math.max(0, bottom - top) / 2) * px);
    };
    if (place !== DIVE) {
      const calm = smooth(done());
      if (now.portrait) return models.has(place) ? box(0, now.width, now.height * 0.58, now.height, calm) : box(0, now.width, now.height * 0.15, now.height * 0.36, calm);
      return box(0, now.width * (models.has(place) ? 0.42 : 0.36), now.height * 0.12, now.height * 0.9, calm);
    }
    const stop = Math.round(now.route);
    const off = Math.abs(now.route - stop);
    if (!dive || stop < 1 || stop >= NIGHT) return void (shared.uCalm.value = 0);
    const { left, right, top, bottom } = dive.words;
    box(left, right, Math.max(0, top), Math.min(now.height, bottom), (1 - smooth((off - 0.12) / 0.3)) * smooth(done()));
  }

  function draw(dt: number) {
    now.dt = dt;
    renderer.info.reset();
    shared.uTime.value = now.time;
    const dive = place === DIVE && front?.place === DIVE ? front.dive!() : null;
    if (dive) last = dive;
    const leaving = trip?.leaving;
    travel(dive);
    light();
    const room = spaces(dive);
    if (room) held.step(room, FIRST);
    escort();
    specks.step(dt);
    octopus.mesh.visible = view.y < -30 && Math.abs(view.x) < 50;
    if (octopus.mesh.visible) octopus.step(now.still ? 0 : dt, now.look, scare.w * smooth(1.6 - Math.hypot(octopus.centre.x - view.x - scare.x * 8.4, octopus.centre.y - view.y - scare.y * 8.4)));
    city.dress(Math.abs(now.route - THEMES) < 0.35 ? picked : options.look);
    city.step(dt, now.still, 1 - smooth((Math.abs(now.route - THEMES) - 0.2) / 0.55));
    city.show(view.y);
    hush(dive);
    if (posing) shared.uCalm.value = 0;

    const near = camera.position.y > -9;
    const called = now.route > NIGHT - 0.25 && place === DIVE;
    shore.show(camera.position.y > -0.4, now.night);
    const stirred = near ? shore.step(now.time, dt, now.still) : null;
    if (stirred && dt) surface.ripple(stirred.x, stirred.z, 0.8);
    surface.step(near, called, shore.shoals, surfaced() && submarine.parts[0].visible ? [submarineRoom(submarine.at.x, submarine.at.z, surfacedAt(now.portrait).size)] : []);
    if (!now.night && near) life.roam(now.time, now.portrait, now.aspect, poses[0], [surface.hero], greeting);
    const gone = place === DIVE ? 1 - smooth((done() - 0.55) / 0.35) : smooth((done() - 0.3) / 0.4);
    life.show(camera.position.y, now.night, now.route, 1 - gone);
    passing = life.pass(now.still ? 0 : dt, trip || place !== DIVE ? null : now.route, camera.position, now.still, now.rehearsing && now.route === QUESTIONS);
    const { balls, walls } = obstacles();
    life.flee(now.still ? 0 : dt, now.time, camera.position, scare, balls, walls);
    if (dt && !now.night && near) for (const [x, z] of life.splashes(now.time - dt, now.time)) surface.ripple(x, z, 0.3);

    sunk.show([place, leaving ?? place].some((id) => id !== DIVE && !models.has(id)));
    const names = models.step([place, leaving ?? place], models.has(place) ? place : null, reading(), smooth((done() - 0.25) / 0.6));
    const close = trip ? smooth((done() - 0.6) / 0.3) : 1;
    for (const name of names) name.show *= close;
    if (near) surface.reflect(renderer, shore);
    if (finish) finish.draw(scene, camera, now.rehearsing ? 0 : dt || 1, Math.min(1, shared.uPlan.value / 40));
    else renderer.render(scene, camera);
    if (now.rehearsing) return;
    options.onLabels([...names, ...(now.night && view.y > 0.6 && dive?.names ? surface.names().map((n, i) => ({ ...n, text: options.prints[i].name, show: 1 })) : [])]);
  }

  /** Where the page has words over the open sea, from -1 to 1. */
  const words = (stop: 'top' | 'contact') => () =>
    (front?.covers?.(stop) ?? SURFACED).map(({ left, right, top, bottom }) => ({ left: (left / now.width) * 2 - 1, right: (right / now.width) * 2 - 1, high: 1 - (top / now.height) * 2, low: 1 - (bottom / now.height) * 2 }));
  const [greeting, letter] = [words('top'), words('contact')];

  function settle() {
    poses = posesFor(now.portrait, now.aspect);
    surface.settle(now.route >= NIGHT - 0.25);
    const spots = spotsOf(options.models, poses);
    models.settle(spots);
    city.clear([...life.settle(poses, now.portrait), ...models.ranges(new Map(options.models.map(({ id, stop }) => [id, poses[at(stop)]])))]);
    shore.settle(now.portrait, now.aspect, poses[NIGHT], letter);
    surface.ground(shore.ground(now.night));
  }

  const sharpness = createSharpness(small, () => resize(), () => {
    if (!finish?.at) return false;
    finish.level(finish.at - 1);
    return true;
  });
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const turned = w !== now.width || h !== now.height;
    renderer.setPixelRatio(sharpness.density);
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(surface.uniforms.uScreen.value);
    const { x, y } = surface.uniforms.uScreen.value;
    surface.resize(x, y);
    shared.uPixels.value = y;
    if (turned) {
      Object.assign(now, { width: w, height: h, aspect: w / h, portrait: w / h < 0.9 });
      camera.aspect = now.aspect;
      camera.updateProjectionMatrix();
      settle();
      surface.light();
      if (!now.night && painted) clouds.paint(shared.uLightDir.value);
    }
    redraw();
  }

  let frame = 0;
  let before = 0;
  function loop(moment: number) {
    frame = requestAnimationFrame(loop);
    sharpness.tick(moment, camera.position.y > -1, `${place} ${Math.round(now.route)}`);
    const dt = Math.min(0.05, before ? (moment - before) / 1000 : 0.016);
    before = moment;
    now.time += dt;
    draw(dt);
  }
  function start() {
    running = true;
    cancelAnimationFrame(frame);
    if (now.still || document.hidden) return draw(0);
    before = 0;
    sharpness.reset();
    frame = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(frame);
  }

  const onVisibility = () => running && start();
  const onLost = (e: Event) => {
    // Without this, the browser never gives it back.
    e.preventDefault();
    cancelAnimationFrame(frame);
    options.onLost(true);
  };
  const onFound = () => {
    options.onLost(false);
    // The card forgot what was painted on it.
    clouds.paint(shared.uLightDir.value, true);
    if (running) start();
  };
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onFound);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  surface.moor();

  const rest = () => new Promise<void>((ok) => setTimeout(ok, 8));
  /** Waits for the graphics card to finish what it has been given, without holding up the page. */
  async function settled() {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    for (let waited = 0; fence && waited < 300; waited++) {
      await rest();
      if (disposed || gl.isContextLost()) return;
      const state = gl.clientWaitSync(fence, 0, 0);
      if (state === gl.ALREADY_SIGNALED || state === gl.CONDITION_SATISFIED) break;
    }
    gl.deleteSync(fence);
  }

  /**
   * Does the slow things before anyone is looking: compiles every shader, fetches the pictures,
   * then draws each place once so nothing is left to stutter on the way.
   */
  async function warm(report: Report) {
    performance.mark('sea:built');
    const example = options.models[0].id;
    if (place === LOST) sunk.ready();
    models.ready(models.has(place) ? place : example);
    const grown = garden.start();
    const parts: (Mesh | Points)[] = [];
    scene.traverse((part) => void ((part instanceof Mesh || part instanceof Points) && parts.push(part)));
    const pictures = held.fetch((got, of) => report('prints', got, of));
    // Boats and land are drawn twice, once for their reflection, and that takes a program of its own.
    renderer.setRenderTarget(surface.mirror);
    for (const mesh of [surface.hero.mesh, shore.mirrored[0]]) renderer.compile(mesh, camera, scene);
    renderer.setRenderTarget(null);
    for (const mesh of [clouds.mesh, ...(finish?.meshes() ?? [])]) renderer.compile(mesh, camera, scene);
    renderer.setRenderTarget(finish?.picture ?? null);
    // Many things share a material, and one of them is enough. A short rest now and then keeps the page moving.
    const asked = new Set<unknown>();
    let worked = performance.now();
    for (const part of parts) {
      if (asked.has(part.material)) continue;
      asked.add(part.material);
      renderer.compile(part, camera, scene);
      if (performance.now() - worked < 12) continue;
      await rest();
      if (disposed) return;
      worked = performance.now();
    }
    renderer.setRenderTarget(null);
    performance.mark('sea:asked');
    const programs = (renderer.info.programs ?? []) as unknown as { isReady(): boolean }[];
    for (let ready = -1; ready < programs.length; ) {
      ready = programs.filter((p) => p.isReady()).length;
      report('shaders', ready, programs.length);
      await rest();
      if (disposed) return;
    }
    performance.mark('sea:compiled');
    // Pictures can also arrive late, so they don't hold the door for long.
    await Promise.race([Promise.all([pictures, grown]), new Promise((ok) => setTimeout(ok, 5000))]);
    if (disposed) return;
    performance.mark('sea:grown');
    painted = true;
    clouds.paint(shared.uLightDir.value);
    const [home, page] = [place, front];
    const slot = { x: now.width * 0.7, y: now.height / 2, width: now.width * 0.4, approach: 1 };
    now.rehearsing = true;
    // Every program and picture gets used, but there's no need to fill the screen. Built-in graphics would take a second over that.
    renderer.setScissor(0, 0, Math.ceil(now.width / 6), Math.ceil(now.height / 6));
    renderer.setScissorTest(!finish);
    const rounds = NIGHT + 2;
    for (let round = 0; round < rounds; round++) {
      const stop = NIGHT - round;
      place = stop < 0 ? (models.has(home) ? home : example) : DIVE;
      front = {
        place: DIVE,
        dive: () => ({
          route: stop,
          words: { left: 0, right: 1, top: 0, bottom: 1 },
          seats: {},
          names: false,
          sheets: options.prints.map((_, i) => ({ ...slot, approach: i + FIRST === stop ? 0 : 1 })),
          charms: options.charms.map(() => ({ ...slot, width: 90, approach: stop === 1 ? 0 : 1, hover: false })),
          letter: { ...slot, approach: stop === at('message') ? 0 : 1, progress: 0, steps: 5 },
        }),
      };
      now.route = -1;
      draw(0);
      await settled();
      if (disposed) return;
      report('dive', round + 1, rounds);
    }
    performance.mark('sea:rehearsed');
    now.rehearsing = false;
    renderer.setScissorTest(false);
    // Whoever came in meanwhile is who it starts with.
    front = latest ?? page;
    place = front?.place ?? home;
    now.route = -1;
    last = null;
    water = '';
    fresh = true;
    draw(0);
  }
  /** The newest page, even while rehearsing. */
  let latest: Front | null = null;

  return {
    warm,
    start,
    stop,
    /** A page is in front now. */
    enter(next: Front) {
      latest = next;
      if (!now.rehearsing) front = next;
    },
    leave(old: Front) {
      if (latest === old) latest = null;
      if (front === old && !now.rehearsing) front = null;
    },
    /** Sets off for another place. `stop` is which stop of the dive, when it's that. */
    fly(to: PlaceId, stop = 0) {
      if (now.still) return this.put(to, stop);
      if (models.has(to)) models.ready(to);
      else if (to !== DIVE) sunk.ready();
      const leaving = place;
      aim = stop;
      place = to;
      const goal = standing(to === DIVE ? stop : stopOf(to));
      const route = to === DIVE ? stop : stopOf(to);
      const under = (now.route > DUSK) !== (route > DUSK) && Math.max(view.y, goal.y) > -24;
      trip = { from: { ...view }, speed: { ...speed }, seconds: under ? 2.5 : secondsFor(view, goal), under, leaving, time: 0, route: now.route, old: leaving === DIVE && to === DIVE ? last : null, met: false };
      if (!running) trip = null;
    },
    /** There at once. */
    put(to: PlaceId, stop = 0) {
      trip = null;
      aim = stop;
      place = to;
      if (to !== DIVE && !models.has(to)) sunk.ready();
      fresh = true;
      if (to === DIVE) now.route = -1;
      redraw();
    },
    ready: (id: PlaceId) => void (models.has(id) && models.ready(id)),
    get place() {
      return place;
    },
    get flying() {
      return trip !== null;
    },
    get progress() {
      return done();
    },
    berth: () => ({ ...surface.berth(), afloat: place === DIVE && now.route < 0.5 }),
    land: surface.land,
    reprint: held.reprint,
    /** Lights the city in another theme, for as long as the section about themes is in view. */
    dress(look: Look) {
      picked = look;
      redraw();
    },
    /** A question has been opened, or closed with -1. */
    answer(question: number) {
      octopus.answer(question);
      redraw();
    },
    /** Shows the scene as the drawing it was built from. */
    blueprint(on: boolean) {
      planned = on;
      redraw();
    },
    send: surface.send,
    hold: models.hold,
    turn(yaw: number, pitch: number) {
      models.turn(yaw, pitch);
      redraw();
    },
    pick: (x: number, y: number) => models.pick(place, x, y),
    /** What the instruments show. All of it is measured, none of it is made up. */
    readings() {
      const { x, y, z } = camera.position;
      const yaw = camera.rotation.y;
      const found = life.schools(now.time);
      if (octopus.mesh.visible) found.push({ name: octopus.mesh.name, ...octopus.centre });
      const near = found.map((s) => {
        const [dx, dy, dz] = [s.x - x, s.y - y, s.z - z];
        // Turned so that straight ahead is up on the scope.
        return { name: s.name, across: dx * Math.cos(yaw) - dz * Math.sin(yaw), ahead: -dx * Math.sin(yaw) - dz * Math.cos(yaw), distance: Math.hypot(dx, dy, dz) };
      });
      near.sort((a, b) => a.distance - b.distance);
      return { depth: Math.max(0, -y), near, under: water === 'under' };
    },
    /** What there is to hear from here. */
    heard() {
      const near = submarine.parts[0].visible ? 1 / (1 + (submarine.at.distanceTo(camera.position) / 9) ** 2) : 0;
      return { high: view.y, night: now.night, working: submarine.work(), near, whale: passing ? Math.max(0, 1 - passing.distanceTo(camera.position) / 22) : 0 };
    },
    stats() {
      const { render, programs, memory } = renderer.info;
      return { triangles: render.triangles, calls: render.calls, programs: programs?.length ?? 0, geometries: memory.geometries, textures: memory.textures, fps: now.still ? 0 : sharpness.fps, density: sharpness.density, width: canvas.width, height: canvas.height, animals: life.heads + shore.heads + 1, towers: city.towers };
    },
    /** For the browser checks: every mesh in the picture, and a way to leave one out. */
    meshes() {
      const found: { name: string; calls: number; hide(on: boolean): void }[] = [];
      scene.traverseVisible((o) => {
        if (o instanceof Mesh || o instanceof Points) found.push({ name: o.name || o.geometry.type, calls: o.renderOrder, hide: (on) => (on ? o.layers.disableAll() : o.layers.enable(0)) });
      });
      return found;
    },
    /** For the browser checks: stand beside an animal, this far off. */
    pose(name: string, x: number, y: number, z: number) {
      posing = name ? { name, x, y, z } : null;
    },
    /** For the browser checks: where the camera is. */
    report: () => ({ quality, finish: finish?.at ?? 0, place, route: now.route, flying: trip !== null, x: view.x, y: view.y, z: view.z }),
    /** Runs ahead by some seconds at once, so the checks don't have to wait for everything to settle. */
    skip(seconds: number) {
      for (let left = now.still ? 0 : seconds; left > 0; left -= 0.05) {
        now.time += 0.05;
        draw(0.05);
      }
    },
    /** The submarine's outline on screen, in pixels, for the checks. */
    outline() {
      if (!submarine.parts[0].visible) return null;
      spot.copy(submarine.at).project(camera);
      const unit = (submarine.parts[0].scale.x * now.height) / (2 * Math.tan((camera.fov * Math.PI) / 360)) / camera.position.distanceTo(submarine.at);
      const [x, y] = [((spot.x + 1) / 2) * now.width, ((1 - spot.y) / 2) * now.height];
      return { left: x - 1.25 * unit, right: x + 1.25 * unit, top: y - 1.45 * unit, bottom: y + 0.65 * unit };
    },
    /** The page moved. While animating, the loop picks that up by itself. */
    moved: redraw,
    /** Pointer position on the canvas, from -1 to 1 on both axes. */
    steer(x: number, y: number, splash: boolean) {
      if (now.still) return;
      pointer.set(x, y);
      pointing = true;
      beckoned = now.time;
      spot.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
      const off = (point: Vector3) => {
        shown.copy(point).project(camera);
        return shown.z > 1 ? 9 : Math.hypot((shown.x - x) * now.aspect, shown.y - y);
      };
      if (place !== DIVE || now.route > 0.5) {
        const sub = splash && submarine.parts[0].visible && off(submarine.at) < 0.2;
        if (sub) submarine.tumble();
        if (water === 'night') surface.lead(spot, splash && !sub);
        if (!splash) return;
        if (water !== 'under') return;
        if (octopus.mesh.visible && off(octopus.centre) < 0.3) octopus.startle();
        scare.w = 2.6;
        spot.multiplyScalar(5).add(camera.position);
        specks.puff(spot.x, spot.y, spot.z);
        return;
      }
      if (splash && shore.seal.mesh.visible && off(shore.seal.middle()) < 0.16) shore.seal.greet();
      surface.lead(spot, splash);
    },
    release() {
      pointing = false;
      pointer.set(0, 0);
      surface.release();
    },
    setStill(next: boolean) {
      now.still = next;
      if (next) trip = null;
      if (running) start();
      else draw(0);
    },
    dispose() {
      disposed = true;
      stop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onFound);
      for (const part of [surface, glass, specks, life, city, submarine, octopus, held, models, shore, garden, shade, clouds]) part.dispose();
      finish?.dispose();
      renderer.dispose();
    },
  };
}

export type Sea = ReturnType<typeof createSea>;
