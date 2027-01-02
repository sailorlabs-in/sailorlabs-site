import type { Pose } from './journey';

/** A pose, and how far the picture is pushed off the middle of the screen to leave room for words. */
export interface View3 extends Pose {
  right: number;
  up: number;
}

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** The short way round from one heading to another. */
export const turnTo = (from: number, to: number) => atan2(sin(to - from), cos(to - from));

/** Seconds from one place to another: long enough to feel the distance, short enough that nobody waits. */
export function secondsFor(a: Pose, b: Pose) {
  const far = hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  return min(2.5, max(1.2, 1.12 + far * 0.026 + abs(turnTo(a.yaw, b.yaw)) * 0.14));
}

/** Gets going quickly and comes in softly. Still at both ends. */
export function pace(k: number) {
  const u = 1 - (1 - min(1, max(0, k))) ** 1.45;
  return u * u * u * (u * (6 * u - 15) + 10);
}

export interface Trip {
  from: View3;
  /** How fast each part of the view was changing when it set off, per second. */
  speed: View3;
  seconds: number;
  /** From the open air by day to the open air by night, or nearly. It goes down and comes up again, for the sky to change while nobody sees it. */
  under?: boolean;
}

/** A long way near the bottom goes over the roofs of the city. */
const OVER = -14;
/** And one from day to night goes at least this deep. */
const UNDER = -17;

/**
 * Where the camera is, `time` seconds into a trip that ends at `to`, which may move while it's under way.
 * Whatever speed it had at the start is carried along and dies away, so a change of mind is a turn and not a jolt.
 */
export function tripAt({ from, speed, seconds, under }: Trip, to: View3, time: number): View3 & { roll: number } {
  const t = min(seconds, max(0, time));
  const s = pace(t / seconds);
  const [dx, dy, dz] = [to.x - from.x, to.y - from.y, to.z - from.z];
  const far = hypot(dx, dy, dz);
  // Straight there, unless it's a long way and low. Then it climbs first and comes down at the end.
  const aside = min(1, max(0, (hypot(dx, dz) - 36) / 20));
  const lift = (y: number) => (under ? min(y, UNDER) : mix(y, max(y, OVER), aside));
  const r = 1 - s;
  const along = (a: number, b: number, c: number, d: number) => r * r * r * a + 3 * r * r * s * b + 3 * r * s * s * c + s * s * s * d;
  const line = (a: number, b: number) => along(a, mix(a, b, 1 / 3), mix(a, b, 2 / 3), b);

  const short = min(seconds, 0.9);
  const carry = t < short ? t * (1 - t / short) ** 2 : 0;
  const arch = sin(PI * s) ** 2;
  const round = turnTo(from.yaw, to.yaw);
  const dive = max(-0.5, min(0.4, (dy / max(6, far)) * min(1, far / 26) * 0.55));
  return {
    x: line(from.x, to.x) + speed.x * carry,
    y: along(from.y, lift(mix(from.y, to.y, 1 / 3)), lift(mix(from.y, to.y, 2 / 3)), to.y) + speed.y * carry,
    z: line(from.z, to.z) + speed.z * carry,
    yaw: from.yaw + round * s + speed.yaw * carry,
    pitch: mix(from.pitch, to.pitch, s) + dive * arch - (under ? 0.4 * sin(2 * PI * s) : 0) + speed.pitch * carry,
    right: mix(from.right, to.right, s) + speed.right * carry,
    up: mix(from.up, to.up, s) + speed.up * carry,
    roll: -round * arch * 0.05,
  };
}
