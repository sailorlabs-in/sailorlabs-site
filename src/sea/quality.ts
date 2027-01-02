import { createFrameMeter } from './frame-meter';

/** Draws fewer pixels on a slow machine before it drops frames, and goes back up as soon as there's room. */
export function createSharpness(small: boolean, changed: () => void, spare: () => boolean) {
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
    // The finishing pass can spare a part before anything is drawn with fewer pixels.
    if (fps < 50 && spare()) return;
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

/** How much there is to see. `plain` is for built-in graphics and phones, and `rich` for a graphics card of its own. */
export type Quality = 'plain' | 'rich';

/** Cards that draw many times faster than the chip in an ordinary laptop. Whatever isn't known here is treated as ordinary. */
const STRONG = [/\bRTX\b/i, /\bGTX (9[6-9]|1[06-9])\d/i, /\bRadeon\b.*\b(RX|Pro W?[5-9])/i, /\bArc\b.*\b[AB][5-9]\d\d\b/i, /\bApple M\d+ (Pro|Max|Ultra)\b/i];
/** Chips with a strong name that are made for thin laptops, and drawing without a card at all. */
const WEAK = [/\bMX\d/i, /\bRadeon\(?T?M?\)? Graphics\b/i, /\bSwiftShader\b/i, /\bllvmpipe\b/i, /\bMicrosoft Basic\b/i];

/** `chip` is what the browser calls the graphics chip. Plain is always safe, so it's the answer whenever there's a doubt. */
export function qualityFor(chip: string, { small, asked }: { small: boolean; asked?: string | null }): Quality {
  if (asked === 'rich' || asked === 'plain') return asked;
  if (small || WEAK.some((name) => name.test(chip))) return 'plain';
  return STRONG.some((name) => name.test(chip)) ? 'rich' : 'plain';
}

export function chipOf(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  const names = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
}
