import { Color, Vector2, Vector3, Vector4, type IUniform, type PerspectiveCamera } from 'three';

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
    uHaze: colour(),
    uWaterTop: colour(),
    uWaterMid: colour(),
    uWaterLow: colour(),
    uRays: { value: 0 },
    uPlan: { value: 0 },
    uQuiet: { value: new Vector4() },
    uEye: { value: camera.position },
    /** Height of the picture, for anything drawn as points. */
    uPixels: { value: 1 },
  } satisfies Record<string, IUniform>;
}
export type Shared = ReturnType<typeof createShared>;
