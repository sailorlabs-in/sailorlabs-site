import { Color, type IUniform, Vector3, Vector4 } from 'three';
import { type Coat, COAT } from './coats';
import * as shapes from './creatures';
import { FISH, FLAP, WHALE } from './life-shaders';
import { HIDE, type Hide } from './skins';

/** One kind of animal: its shape, how it moves, and what it wears. */
export interface Species {
  /** What the sonar calls it. */
  name: string;
  shape: () => Float32Array;
  move: number;
  swim: [size: number, beat: number, sweep: number];
  /** See coats.ts. */
  coat: Coat;
  /** How each one's colours differ a little from the next. */
  skin?: readonly string[];
  /** How far a school rolls over to flash its silver. */
  flash?: number;
  /** Where the eye is, and its size. */
  gaze?: [x: number, y: number, size: number];
  /** What its skin is like. Fish have scales unless it says otherwise. */
  hide?: Hide;
}
const ALIKE = ['#ffffff', '#f1f6f7', '#f7f2ea'];

/** Everybody in the sea. All of them live in the Indo-Pacific, each at about the depth where you meet it here. */
export const SPECIES = {
  gull: { name: 'Gulls', shape: shapes.gull, move: FLAP, swim: [0.62, 7, 0.75], coat: 'gull', gaze: [0.47, 0.03, 0.018], hide: [HIDE.smooth, 9, 0.25, 0] },
  dolphin: { name: 'Dolphins', shape: shapes.dolphin, move: WHALE, swim: [0.8, 3.2, 0.16], coat: 'spinner', gaze: [1.0, 0.02, 0.03], hide: [HIDE.smooth, 4, 0.4, 0.8] },
  fusilier: { name: 'Fusiliers', shape: shapes.mackerel, move: FISH, swim: [0.34, 10, 0.16], coat: 'fusilier', flash: 0.7, gaze: [1.02, 0.03, 0.04], hide: [HIDE.scales, 26, 0.28, 0.9] },
  sergeant: { name: 'Sergeant fish', shape: shapes.reefFish, move: FISH, swim: [0.32, 8, 0.2], coat: 'sergeant', gaze: [0.72, 0.08, 0.045] },
  turtle: { name: 'Sea turtle', shape: shapes.turtle, move: FLAP, swim: [1.05, 1.7, 0.6], coat: 'turtle', skin: ['#ffffff'], gaze: [1.15, 0.08, 0.028], hide: [HIDE.plates, 3.6, 0.7, 0.5] },
  bannerfish: { name: 'Bannerfish', shape: shapes.angelFish, move: FISH, swim: [0.42, 5, 0.15], coat: 'banner', gaze: [0.6, 0.1, 0.05], hide: [HIDE.scales, 24, 0.26, 0.7] },
  manta: { name: 'Manta rays', shape: shapes.manta, move: FLAP, swim: [1.45, 1.4, 0.55], coat: 'manta', gaze: [0.62, 0, 0.03], hide: [HIDE.smooth, 5, 0.4, 0.6] },
  mackerel: { name: 'Mackerel', shape: shapes.mackerel, move: FISH, swim: [0.3, 11, 0.16], coat: 'mackerel', flash: 1, gaze: [1.02, 0.03, 0.035], hide: [HIDE.scales, 30, 0.22, 1.2] },
  shark: { name: 'Reef shark', shape: shapes.shark, move: FISH, swim: [1.15, 2.6, 0.3], coat: 'shark', skin: ['#ffffff'], gaze: [1.78, 0.08, 0.035], hide: [HIDE.smooth, 6, 0.4, 0.55] },
  trevally: { name: 'Trevally', shape: shapes.reefFish, move: FISH, swim: [0.4, 7, 0.14], coat: 'trevally', flash: 0.8, gaze: [0.72, 0.08, 0.058], hide: [HIDE.scales, 30, 0.2, 1.2] },
  // They carry lamps of their own, for a place where daylight has given up.
  lanternfish: { name: 'Lanternfish', shape: shapes.mackerel, move: FISH, swim: [0.34, 9, 0.17], coat: 'lantern', skin: ['#ffffff', '#e4f2ff', '#f2ece0', '#d8e6f4'], gaze: [1.0, 0.04, 0.06], hide: [HIDE.scales, 20, 0.35, 1] },
  humpback: { name: 'Humpback whale', shape: shapes.whale, move: WHALE, swim: [1.35, 1.2, 0.3], coat: 'humpback', skin: ['#ffffff'], gaze: [1.85, -0.12, 0.045], hide: [HIDE.grooved, 3.4, 0.6, 0.5] },
  // Most are females, and orange. The few males are magenta.
  anthias: { name: 'Anthias', shape: shapes.reefFish, move: FISH, swim: [0.2, 9, 0.2], coat: 'anthias', skin: ['#ff8a2a', '#ff7a24', '#ff9a3c', '#d8408c', '#ff8a2a'], gaze: [0.72, 0.08, 0.045] },
  cleaner: { name: 'Cleaner wrasse', shape: shapes.mackerel, move: FISH, swim: [0.13, 13, 0.2], coat: 'cleaner', gaze: [1.02, 0.03, 0.035], hide: [HIDE.scales, 34, 0.1, 0.8] },
  clownfish: { name: 'Clownfish', shape: shapes.reefFish, move: FISH, swim: [0.125, 9, 0.2], coat: 'clown', skin: ['#ff6a1f', '#ff7a2f'], gaze: [0.72, 0.08, 0.045] },
} as const satisfies Record<string, Species>;
export type SpeciesName = keyof typeof SPECIES;

/** What the shader needs to know about a kind. */
export const dressed = ({ swim, coat, flash, gaze, hide }: Species): Record<string, IUniform> => ({
  uSwim: { value: new Vector3(...swim) },
  uCoat: { value: COAT[coat] },
  uFlash: { value: flash ?? 0 },
  uGaze: { value: new Vector3(...(gaze ?? [0, 0, 0])) },
  uThin: { value: 0 },
  uHide: { value: new Vector4(...(hide ?? [HIDE.scales, 21, 0.32, 0.8])) },
});
export const tintsOf = (kind: Species) => (kind.skin ?? ALIKE).map((c) => new Color(c));
