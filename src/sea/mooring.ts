import type { Ball } from './shy';

/** Which way the boats lie at night. */
export const RIDING = Math.PI / 2 + 0.75;
const { sin, cos, tan, hypot, PI } = Math;

type Round = Pick<Ball, 'x' | 'z' | 'r'>;

/** The room a paper boat takes on the water: three circles in a row, since it's much longer than it's wide. */
export const boatRoom = (x: number, z: number, yaw: number, scale: number): Round[] =>
  [-1.65, 0, 1.65].map((k) => ({ x: x + cos(yaw) * k * scale, z: z - sin(yaw) * k * scale, r: 1.05 * scale }));

/** The same for the submarine on the surface, its bow turned a little towards you. */
export const submarineRoom = (x: number, z: number, scale: number): Round[] =>
  [-1, -0.1, 0.8].map((k) => ({ x: x + 0.86 * k * scale, z: z + 0.51 * k * scale, r: 0.68 * scale }));

/** The deepest any two circles are into each other, and the way out for the first. */
export function crowding(a: readonly Round[], b: readonly Round[]) {
  const worst = { gap: 0, x: 0, z: 0 };
  for (const p of a) {
    for (const q of b) {
      const [dx, dz] = [p.x - q.x, p.z - q.z];
      const far = hypot(dx, dz) || 0.01;
      const gap = p.r + q.r - far;
      if (gap > worst.gap) Object.assign(worst, { gap, x: dx / far, z: dz / far });
    }
  }
  return worst;
}

/** Where the boat for each product lies at night. On a wide screen they keep to the right, clear of the letter you're writing. */
export function berthAt(i: number, portrait: boolean, aspect: number) {
  if (portrait) return { x: [0.65, -2.3, 2.85, -0.4, -3.4][i % 5], z: -i * 3.2 };
  const [x, z] = [[3.2, -1.2], [7.1, -4.7], [7.4, -12.4], [13.6, -13.4], [1.6, -17.5]][i % 5];
  return { x: x * Math.min(1, aspect / 1.78), z };
}

/** Where a letter that was sent lies among them, and where it's set down on the water, close to you. */
export const COURIER = (portrait: boolean, aspect: number) => (portrait ? { x: -2.4, z: 1.6 } : { x: -5.6 * Math.min(1, aspect / 1.78), z: -13.5 });
export const LANDING = { yaw: 1.1, at: (portrait: boolean, aspect: number) => (portrait ? { x: 0.4, z: 6.4 } : { x: -8.6 * Math.min(1, aspect / 1.78), z: -4.6 }) };

/** Where the submarine comes up among them: across the screen, how far away, and how big. */
export const surfacedAt = (portrait: boolean) => ({ x: portrait ? -0.64 : -0.08, y: 0, size: portrait ? 0.9 : 1.5, away: portrait ? 19.5 : 20 });

/** The same place on the water, from where the camera stands. */
export function surfacedOn(portrait: boolean, aspect: number, camera: { x: number; z: number }) {
  const seat = surfacedAt(portrait);
  return { x: camera.x + seat.x * seat.away * tan(PI / 9) * aspect, z: camera.z - seat.away, size: seat.size };
}
