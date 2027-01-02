import type { Pose } from './journey';
import { BED } from './sand';
import { type StopName, STOPS } from './stops';

/** The long dive, a project's own page, or an address that leads nowhere. */
export type PlaceId = string;
export const DIVE = 'dive';
export const LOST = 'lost';

/** How far past its sheet a product's model waits, in metres from where the camera stands for the sheet. */
const BEYOND = 34;
/** Where the smaller works have cleared a patch of sand, turn about on either side of the reef. */
const PATCHES = [-26, 26, -40, 40];

/** The middle of a model, and which way it faces. */
export interface Spot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** Standing on the sand, and not hanging in open water. */
  landed: boolean;
}

/** Where each project's model waits: near the stop that leads to it, so the way there is short. */
export function spotsOf(models: readonly { id: string; stop: StopName }[], poses: readonly Pose[]): Map<string, Spot> {
  let patch = 0;
  return new Map(
    models.map(({ id, stop }): [string, Spot] => {
      if (stop === 'projects') return [id, { x: PATCHES[patch++ % PATCHES.length], y: BED + 4.5, z: 3, yaw: 0, landed: true }];
      const { x, y, z, yaw } = poses[STOPS.indexOf(stop)];
      return [id, { x: x - Math.sin(yaw) * BEYOND, y, z: z - Math.cos(yaw) * BEYOND, yaw, landed: false }];
    }),
  );
}

/** Nowhere in particular: a bare patch of sand a long way from everything, where a paper boat went down. */
export const WRECK = { x: -57, z: 1 };
export const NOWHERE: Pose = { x: WRECK.x, y: BED + 3.1, z: WRECK.z + 10.5, yaw: 0, pitch: -0.12 };
/** How much further back a tall, narrow screen stands, so that all of the boat is in it. */
export const BACK = 5;
