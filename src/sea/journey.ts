/** Where each stop on the page holds still, in pixels of scroll. */
export interface Stop {
  from: number;
  to: number;
}

/** Position on the route: 2 means parked at the third stop, 2.5 means halfway to the next. */
export function routeAt(scroll: number, stops: readonly Stop[]): number {
  for (let i = 0; i < stops.length; i++) {
    if (scroll <= stops[i].to) {
      if (i === 0 || scroll >= stops[i].from) return i;
      const left = stops[i - 1].to;
      return i - 1 + (scroll - left) / (stops[i].from - left);
    }
  }
  return stops.length - 1;
}

/** How far a stop is from being in place: 1 is a screen away below, 0 is here, -1 is a screen past. */
export function approach(scroll: number, stop: Stop, screen: number): number {
  // Browsers round scroll positions, so being a pixel off still counts as here.
  if (scroll > stop.from - 1.5 && scroll < stop.to + 1.5) return 0;
  if (scroll < stop.from) return Math.min(1, (stop.from - scroll) / screen);
  return Math.max(-1, (stop.to - scroll) / screen);
}

export interface Pose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
}

const ease = (s: number) => s * s * (3 - 2 * s);

/** Camera pose along the route. It looks down as it dives and up as it comes back. */
export function poseAt(t: number, poses: readonly Pose[]): Pose {
  const i = Math.min(poses.length - 2, Math.max(0, Math.floor(t)));
  const a = poses[i];
  const b = poses[i + 1];
  const s = Math.min(1, Math.max(0, t - i));
  const k = ease(s);
  const mix = (key: keyof Pose) => a[key] + (b[key] - a[key]) * k;
  const steep = Math.max(-0.5, Math.min(0.55, (b.y - a.y) * 0.045));
  return { x: mix('x'), y: mix('y'), z: mix('z'), yaw: mix('yaw'), pitch: mix('pitch') + steep * Math.sin(Math.PI * s) };
}
