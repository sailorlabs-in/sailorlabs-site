import type { Pose } from './journey';
import { DEN } from './sand';

/** How far down the deepest stop is, in metres. */
export const DEEPEST = 42;

/** Every stop on the way, in the order of the page. */
export const STOPS = ['top', 'provide', 'blogforge', 'ejsviewer', 'vibemessage', 'relayflow', 'cybercitylight', 'projects', 'questions', 'message', 'contact'] as const;
export type StopName = (typeof STOPS)[number];

/** Where the camera holds still at each of them. */
export function posesFor(portrait: boolean, aspect: number): Pose[] {
  const poses: Record<StopName, Pose> = {
    top: { x: 0, y: portrait ? 2.6 : 1.9, z: portrait ? 17 : 11, yaw: 0, pitch: portrait ? 0.115 : 0.085 },
    provide: { x: 0.5, y: -4.6, z: 9, yaw: -0.12, pitch: -0.02 },
    blogforge: { x: 0, y: -8.4, z: 7, yaw: 0.28, pitch: 0.05 },
    ejsviewer: { x: 1, y: -14, z: 5, yaw: -0.32, pitch: 0 },
    vibemessage: { x: -1, y: -20, z: 3, yaw: 0.32, pitch: 0 },
    relayflow: { x: 1, y: -27, z: 2, yaw: -0.28, pitch: 0 },
    cybercitylight: { x: -1, y: -34, z: 2, yaw: 0.26, pitch: 0.03 },
    // Well back, so the way up ends behind the boats and not under them.
    projects: { x: 0, y: -DEEPEST, z: portrait ? 19 : 14, yaw: 0, pitch: 0.02 },
    questions: portrait ? { x: DEN.x, y: -44.2, z: 15.5, yaw: 0, pitch: -0.27 } : { x: DEN.x - Math.min(2.7, aspect * 1.45), y: -44.3, z: 11.6, yaw: 0, pitch: -0.04 },
    message: { x: 2, y: -17, z: 13, yaw: 0.2, pitch: 0 },
    contact: { x: 0, y: portrait ? 4.2 : 3.4, z: portrait ? 19 : 14, yaw: 0, pitch: portrait ? 0 : 0.09 },
  };
  return STOPS.map((name) => poses[name]);
}

/** How far up you look on the way under, in radians: just below the surface, back at the bright window of sky. */
export function glanceAt(route: number): number {
  const ease = (from: number, to: number) => {
    const k = Math.min(1, Math.max(0, (route - from) / (to - from)));
    return k * k * (3 - 2 * k);
  };
  return 0.86 * ease(0.36, 0.64) * (1 - ease(0.62, 1));
}

/** A place on screen, from -1 to 1 across and up, and how big something looks there from five metres. */
export interface Seat {
  x: number;
  y: number;
  size: number;
  /** How many metres off. */
  away?: number;
  /** How far its bow is turned out of the picture: 0 is straight at you, and past 1.57 it looks away. */
  bow?: number;
  /** Which side of the picture its bow points to. Towards the middle, unless it says otherwise. */
  heads?: 1 | -1;
}

/**
 * Where the submarine rests at each stop on a wide screen: beside the picture and clear of the words.
 * It comes in from the right, just under the surface.
 */
const SEATS: Record<StopName, Seat> = {
  top: { x: 1.4, y: -0.4, size: 0.33 },
  provide: { x: 0.62, y: -0.87, size: 0.33 },
  blogforge: { x: 0.05, y: -0.62, size: 0.46 },
  ejsviewer: { x: -0.2, y: -0.62, size: 0.46 },
  vibemessage: { x: 0.05, y: -0.62, size: 0.46 },
  relayflow: { x: -0.2, y: -0.62, size: 0.46 },
  cybercitylight: { x: 0.05, y: -0.62, size: 0.46 },
  projects: { x: 0.4, y: 0.3, size: 0.46 },
  questions: { x: 0.6, y: 0.34, size: 0.46 },
  message: { x: 0.02, y: -0.74, size: 0.4 },
  contact: { x: 0.1, y: -0.2, size: 0.46 },
};

/** How many of its own units the submarine is wide and high, with its periscopes and a little air round it. */
const [LONG, TALL] = [2.7, 2.6];
/** How near the submarine keeps. The sheets hang six metres off, and swing out nearly two as they turn, so this is clear of them. */
export const NEARBY = 3.1;
/** Its usual three-quarter view. */
const BOW = 1.04;
/** Where nothing hangs in the way it goes right up to the coral and looks it over. */
const STATION: Partial<Record<StopName, Pick<Seat, 'away' | 'bow' | 'heads'>>> = { projects: { away: 5.6, bow: 1.7, heads: 1 }, questions: { away: 6.4, bow: 1.5 } };

/** The seat that fills a space on the page, given in pixels. Without a space worth having, it waits out of sight. */
export function seatIn(room: { left: number; top: number; width: number; height: number } | null, width: number, height: number, side: number): Seat {
  if (!room || room.width < 120 || room.height < 84) return { x: side * 1.5, y: -0.3, size: 0.33 };
  const metre = height / (2 * 5 * Math.tan(Math.PI / 9));
  const size = Math.min(0.5, room.width / LONG / metre, room.height / TALL / metre);
  return {
    x: ((room.left + room.width / 2) / width) * 2 - 1,
    // Its periscopes stand well above its middle.
    y: 1 - ((room.top + room.height / 2 + 0.52 * size * metre) / height) * 2,
    size,
  };
}

/** Where it is along the route: one unbroken curve, so it leaves and arrives as gently as the camera does. */
export function seatAt(route: number, portrait: boolean, seats: Partial<Record<StopName, Seat>> = {}): Seat & { away: number; bow: number } {
  const from = Math.min(STOPS.length - 2, Math.max(0, Math.floor(route)));
  const s = Math.min(1, Math.max(0, route - from));
  // A phone has no room for it beside the words, so it only passes by on the way.
  if (portrait) {
    const by = Math.sin(Math.PI * s) ** 2;
    // By the octopus it waits just out of the picture, high up, and only its light comes in.
    const reef = Math.cos(Math.PI * Math.min(0.5, Math.abs(route - STOPS.indexOf('questions')))) ** 2;
    return { x: 2.7 - 2.28 * by - 0.9 * reef, y: 0.4 - 0.45 * by + 0.8 * reef, size: 0.34, away: NEARBY + 5 * reef, bow: BOW };
  }
  const seat = (i: number) => ({ away: NEARBY, bow: BOW, ...(seats[STOPS[i]] ?? SEATS[STOPS[i]]), ...STATION[STOPS[i]] });
  const [a, b] = [seat(from), seat(from + 1)];
  const k = s * s * (3 - 2 * s);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, size: a.size + (b.size - a.size) * k, away: a.away + (b.away - a.away) * k, bow: a.bow + (b.bow - a.bow) * k, heads: (k < 0.5 ? a : b).heads };
}

export interface Home {
  /** The stop it belongs to. */
  by: StopName;
  /** The middle of its circle as seen from there: metres to the right, up, and away. */
  seen: [right: number, up: number, away: number];
}

/**
 * Who lives by which stop. Places are measured from the stop, so moving or adding one takes its
 * animals along. They keep to the side without the words: right, then left, turn about.
 */
export const HOMES = {
  turtle: { by: 'provide', seen: [2.6, 0.9, 13.5] },
  damselfish: { by: 'provide', seen: [1.6, -2.2, 14] },
  clownfish: { by: 'blogforge', seen: [2.8, -1.9, 12.6] },
  mantas: { by: 'ejsviewer', seen: [-2.4, 1.9, 17.4] },
  angelfish: { by: 'ejsviewer', seen: [-2.8, -2.3, 12.2] },
  jellies: { by: 'vibemessage', seen: [3.4, 0.6, 12] },
  mackerel: { by: 'vibemessage', seen: [2.4, -2.3, 13.6] },
  shark: { by: 'relayflow', seen: [-2.6, -0.4, 17] },
  coralAngelfish: { by: 'relayflow', seen: [-2.8, -2.4, 12] },
  lanternfish: { by: 'cybercitylight', seen: [2.8, -1.9, 12.2] },
  whale: { by: 'projects', seen: [4.4, 1.2, 17] },
  deepJellies: { by: 'projects', seen: [6.4, 3.4, 21] },
  grazers: { by: 'projects', seen: [4, -0.7, 9.6] },
  reefFish: { by: 'questions', seen: [3.4, 2.2, 11.5] },
  dolphins: { by: 'message', seen: [3, 1.9, 16.4] },
  risingJellies: { by: 'message', seen: [4.4, -1.8, 13.8] },
} satisfies Record<string, Home>;

/** Where that is in the sea. On a phone the words are below, so there they live higher up and further off. */
export function placeOf({ by, seen: [right, up, away] }: Home, poses: readonly Pose[], portrait: boolean) {
  const { x, y, z, yaw, pitch } = poses[STOPS.indexOf(by)];
  const [across, ahead] = portrait ? [right * 0.2, away + 9] : [right, away];
  return {
    x: x + Math.cos(yaw) * across - Math.sin(yaw) * ahead,
    y: y + (portrait ? 2.4 + up * 0.5 : up) + Math.tan(pitch) * ahead,
    z: z - Math.sin(yaw) * across - Math.cos(yaw) * ahead,
  };
}
