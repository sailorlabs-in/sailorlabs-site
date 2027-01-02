import { createFrameMeter } from './frame-meter';

/** Draws fewer pixels on a slow machine before it drops frames, and goes back up as soon as there's room. */
export function createSharpness(small: boolean, changed: () => void) {
  /** As sharp as it gets, and the least it goes down to. */
  const SHARP = Math.min(window.devicePixelRatio, small ? 1.75 : 1.5);
  const COARSE = Math.min(SHARP, 0.9);
  // The open sea is by far the most work. What it costs up there says nothing about down here, so each has its own.
  const sharp = { above: SHARP, under: SHARP };
  /** The most each can manage, once it has turned out that more is too much. */
  const most = { above: SHARP, under: SHARP };
  let zone: keyof typeof sharp = 'above';
  let judged = '';
  let density = SHARP;
  let fps = 0;
  const meter = createFrameMeter((now) => {
    fps = now;
    if (fps < 42 && sharp[zone] > COARSE) sharp[zone] = most[zone] = Math.max(COARSE, sharp[zone] * 0.86);
    else if (fps > 57 && sharp[zone] < most[zone]) sharp[zone] = Math.min(most[zone], sharp[zone] * 1.15);
  });
  return {
    get density() {
      return density;
    },
    get fps() {
      return fps;
    },
    reset: () => meter.reset(),
    /** `where` names the stop or page, since one busy stop shouldn't leave the rest of them blurred. */
    tick(now: number, above: boolean, where: string) {
      meter.tick(now);
      const here = above ? 'above' : 'under';
      if (here !== zone) {
        zone = here;
        meter.reset();
      }
      if (where !== judged) {
        judged = where;
        most[zone] = SHARP;
        meter.reset();
      }
      if (Math.abs(density - sharp[zone]) > 0.01) {
        density = sharp[zone];
        changed();
      }
    },
  };
}
