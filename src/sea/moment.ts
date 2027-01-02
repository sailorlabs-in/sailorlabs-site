import { Color, Vector2, Vector3, Vector4, type IUniform, type PerspectiveCamera } from 'three';
import { createGrain } from './kit';

/** What every part of the scene needs to know about the frame being drawn. One object, changed in place. */
export interface Moment {
  time: number;
  /** Seconds since the last frame. Zero when nothing should move by itself. */
  dt: number;
  still: boolean;
  portrait: boolean;
  aspect: number;
  /** Size of the canvas on the page, in pixels. */
  width: number;
  height: number;
  /** Position on the dive, see journey.ts. On a project's page, the stop that leads there. */
  route: number;
  night: boolean;
  /** Where the pointer is, smoothed, from -1 to 1. */
  look: Vector2;
  /** Everything is being drawn once out of sight, to get it ready. */
  rehearsing: boolean;
}

export const colour = () => ({ value: new Color() });

/** The uniforms every material shares, so changing one changes the whole sea. */
export function createShared(camera: PerspectiveCamera) {
  return {
    uTime: { value: 0 },
    uNight: { value: 0 },
    uLightDir: { value: new Vector3() },
    uLightColor: colour(),
    /** The colour of the air far off, and of shade in the open. */
    uHaze: colour(),
    uShade: colour(),
    uWaterTop: colour(),
    uWaterMid: colour(),
    uWaterLow: colour(),
    uRays: { value: 0 },
    /** How soon things are lost in the water, per metre. */
    uMurk: { value: 0.05 },
    uGrain: { value: createGrain() },
    /** The submarine's searchlight and the light that carries a message: where each is, and how bright. */
    uLamp: { value: new Vector4(0, 0, 0, 0) },
    uLampWay: { value: new Vector3(0, 0, -1) },
    uSpark: { value: new Vector4(0, 0, 0, 0) },
    /** Which way the pointer looks, and how much that matters to whoever is shy. */
    uScare: { value: new Vector4(0, 0, -1, 0) },
    /** Which way the city is, and what of its light gets this far. */
    uCityWay: { value: new Vector3(0, 0, -1) },
    uCityShine: colour(),
    uPlan: { value: 0 },
    /** -1 while a reflection is being drawn. */
    uFlip: { value: 1 },
    /** The box the words are in, how calm the water is there, and how high the picture is. */
    uQuiet: { value: new Vector4() },
    uCalm: { value: 0 },
    /** The box a screenshot is in, the same way. Nothing small may drift in front of it. */
    uPrintAt: { value: new Vector4(0, 0, 0, 0) },
    uTall: { value: 1 },
    /** What the finishing pass takes over, see finish.ts. */
    uBare: { value: 1 },
    uStanding: { value: 0 },
    uEye: { value: camera.position },
    uFrame: { value: camera.matrixWorld },
    /** Height of the picture, for anything drawn as points. */
    uPixels: { value: 1 },
  } satisfies Record<string, IUniform>;
}
export type Shared = ReturnType<typeof createShared>;
