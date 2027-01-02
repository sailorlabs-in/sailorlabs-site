/**
 * What the sea itself sounds like: waves and gulls at the surface, and below it the weight of the water, bubbles, the submarine, the
 * crackle of a reef and a whale far off. Nothing is recorded. It's made here, like the music, and turned up and down as you go.
 */

/** Where the listener is, as the scene tells it. */
export interface Heard {
  /** Metres above the surface. Below it, less than nothing. */
  high: number;
  night: boolean;
  /** How hard the submarine's propeller is turning, and how near it is, from 0 to 1. */
  working: number;
  near: number;
  /** How close the whale is, from 0 to 1. */
  whale: number;
}

/** A sound that slides from one pitch to the next, in hertz. */
export interface Glide {
  at: number;
  lasts: number;
  pitch: readonly number[];
  force: number;
}

type Dice = () => number;

/** What a gull calls: a few long cries, or a quick run of short ones that sinks as it goes. */
export function cryOf(random: Dice = Math.random): Glide[] {
  const laughing = random() > 0.5;
  const top = 1250 + random() * 260;
  const cries = laughing ? 5 + Math.floor(random() * 4) : 1 + Math.floor(random() * 2);
  const every = laughing ? 0.27 : 0.85;
  return Array.from({ length: cries }, (_, i) => {
    const pitch = top * (1 - (laughing ? 0.035 * i : 0.06 * i));
    return { at: i * every * (0.94 + random() * 0.12), lasts: laughing ? 0.19 : 0.55, pitch: [pitch * 0.72, pitch, pitch * 0.94, pitch * 0.66], force: (0.7 + random() * 0.3) * (1 - (i / cries) * 0.4) };
  });
}

/** A humpback's song: one short figure of moans and rising calls, sung two or three times over, as they do. */
export function songOf(random: Dice = Math.random): Glide[] {
  const figure = Array.from({ length: 3 }, (): Omit<Glide, 'at'> => {
    const low = 95 + random() * 120;
    const kind = random();
    const pitch = kind < 0.45 ? [low, low * 1.12, low * 0.82] : kind < 0.8 ? [low * 1.3, low * 2.5, low * 3.1] : [low * 2.6, low * 2.2, low * 1.1];
    return { lasts: 1.7 + random() * 1.9, pitch, force: 0.6 + random() * 0.4 };
  });
  const song: Glide[] = [];
  let at = 0;
  for (let round = 0; round < 2 + Math.floor(random() * 2); round++)
    for (const call of figure) {
      song.push({ ...call, at });
      at += call.lasts + 0.5 + random() * 0.5;
    }
  return song;
}

/** A few seconds of noise, with its tail blended into its head so that it goes round without a click. `dull` is how much of the hiss is gone. */
function noise(ctx: BaseAudioContext, seconds: number, dull: number, of: () => number = () => Math.random() * 2 - 1) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let level = 0;
  for (let i = 0; i < length; i++) data[i] = level += (of() - level) * (1 - dull);
  const fade = ctx.sampleRate / 2;
  for (let i = 0; i < fade; i++) data[length - fade + i] = data[length - fade + i] * (1 - i / fade) + data[i] * (i / fade);
  const loop = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: 0.5 });
  loop.start();
  return loop;
}

/** `far` is a way into the big soft room the music plays in, for what comes from a distance. */
export function createSurroundings(ctx: BaseAudioContext, out: AudioNode, far: AudioNode, random: Dice = Math.random) {
  const level = (gain: number, to: AudioNode) => {
    const node = new GainNode(ctx, { gain });
    node.connect(to);
    return node;
  };
  const filter = (type: BiquadFilterType, frequency: number, Q: number, to: AudioNode) => {
    const node = new BiquadFilterNode(ctx, { type, frequency, Q });
    node.connect(to);
    return node;
  };
  /** Something that rises and falls by itself. */
  const tide = (frequency: number, depth: number, what: AudioParam) => {
    const slow = new OscillatorNode(ctx, { frequency });
    slow.connect(new GainNode(ctx, { gain: depth })).connect(what);
    slow.start();
  };

  const brown = noise(ctx, 7, 0.98);
  const white = noise(ctx, 5, 0);

  // At the surface: each wave gathers, and hisses a little later as its foam runs out.
  const above = level(0, out);
  const swell = level(0.3, above);
  brown.connect(filter('lowpass', 480, 0.7, swell));
  tide(0.09, 0.18, swell.gain);
  const foam = level(0.006, above);
  white.connect(filter('bandpass', 2600, 0.5, foam));
  tide(0.09, 0.005, foam.gain);
  tide(0.053, 0.003, foam.gain);

  // Below it: a low, slow weight, more felt than heard.
  const below = level(0, out);
  const weight = level(0.5, below);
  brown.connect(filter('lowpass', 150, 0.5, weight));
  tide(0.06, 0.16, weight.gain);

  // A warm reef is never silent. Shrimps the length of a finger snap their claws, and it sounds like a fire far away.
  const reef = level(0, out);
  noise(ctx, 6, 0, () => (Math.random() < 0.00045 ? (Math.random() * 2 - 1) * (0.3 + Math.random() * 0.7) : 0)).connect(filter('bandpass', 3400, 1.1, reef));

  // The submarine: two low notes that beat against each other, and the propeller chopping them up.
  const engine = level(0, out);
  const chop = level(0.75, filter('lowpass', 210, 0.6, engine));
  for (const [frequency, gain] of [[55, 0.5], [55.7, 0.4], [110.4, 0.22], [164.6, 0.1]]) {
    const turning = new OscillatorNode(ctx, { type: 'triangle', frequency });
    turning.connect(new GainNode(ctx, { gain })).connect(chop);
    turning.start();
  }
  const blades = new OscillatorNode(ctx, { frequency: 3.1 });
  blades.connect(new GainNode(ctx, { gain: 0.22 })).connect(chop.gain);
  blades.start();

  // Nobody hears a whale from a boat, so a song stops where the water does.
  const choir = level(0, far);

  /** One sliding sound. */
  function slide({ at, lasts, pitch, force }: Glide, from: number, loud: number, type: OscillatorType, rise: number, to: AudioNode) {
    const start = from + at;
    const shape = new GainNode(ctx, { gain: 0 });
    shape.gain.setValueAtTime(0, start);
    shape.gain.linearRampToValueAtTime(loud * force, start + rise * lasts);
    shape.gain.setValueAtTime(loud * force, start + lasts * 0.6);
    shape.gain.linearRampToValueAtTime(0, start + lasts);
    const voice = new OscillatorNode(ctx, { type, frequency: pitch[0] });
    voice.frequency.setValueAtTime(pitch[0], start);
    pitch.slice(1).forEach((f, i) => voice.frequency.exponentialRampToValueAtTime(f, start + (lasts * (i + 1)) / (pitch.length - 1)));
    voice.connect(shape).connect(to);
    voice.start(start);
    voice.stop(start + lasts + 0.05);
  }

  function gull(from: number, loud: number) {
    const side = new StereoPannerNode(ctx, { pan: random() * 1.5 - 0.75 });
    side.connect(out);
    side.connect(new GainNode(ctx, { gain: 0.5 })).connect(far);
    // A throat: two narrow bands, which make a harsh tone into a voice.
    const throat = filter('lowpass', 4200, 0.4, side);
    const [low, high] = [filter('bandpass', 1500, 2.4, throat), filter('bandpass', 2900, 3, throat)];
    for (const cry of cryOf(random)) for (const band of [low, high]) slide(cry, from, loud * (band === low ? 1 : 0.55), 'sawtooth', 0.16, band);
  }

  function whale(from: number, loud: number) {
    const side = new StereoPannerNode(ctx, { pan: random() * 1.2 - 0.6 });
    side.connect(choir);
    for (const call of songOf(random)) {
      slide(call, from, loud, 'sine', 0.3, side);
      slide({ ...call, pitch: call.pitch.map((f) => f * 2.01) }, from, loud * 0.3, 'sine', 0.35, side);
      slide({ ...call, pitch: call.pitch.map((f) => f * 3.02) }, from, loud * 0.1, 'sine', 0.4, side);
    }
  }

  /** A bubble rings as it lets go, higher the smaller it is, and bends upwards. */
  function bubbles(from: number, count: number, loud: number) {
    const side = new StereoPannerNode(ctx, { pan: random() - 0.5 });
    side.connect(out);
    for (let i = 0; i < count; i++) {
      const pitch = 320 + random() ** 2 * 900;
      slide({ at: i * 0.07 + random() * 0.09, lasts: 0.05 + random() * 0.06, pitch: [pitch, pitch * 1.5], force: 0.4 + random() * 0.6 }, from, loud, 'sine', 0.08, side);
    }
  }

  /** The glass going through the surface: a rush that shuts as you go under, or opens as you come out. */
  function splash(from: number, under: boolean) {
    const loud = new GainNode(ctx, { gain: 0 });
    loud.connect(out);
    loud.gain.setValueAtTime(0, from);
    loud.gain.linearRampToValueAtTime(under ? 0.24 : 0.12, from + 0.09);
    loud.gain.setTargetAtTime(0, from + 0.16, under ? 0.34 : 0.55);
    const rush = filter('lowpass', 900, 0.6, loud);
    rush.frequency.setValueAtTime(under ? 2600 : 500, from);
    rush.frequency.exponentialRampToValueAtTime(under ? 170 : 3800, from + (under ? 0.9 : 0.7));
    const burst = noise(ctx, 2.2, 0.55);
    burst.connect(rush);
    burst.stop(from + 2.6);
    if (under) bubbles(from + 0.35, 14, 0.05);
  }

  let under: boolean | null = null;
  let [cry, song, rising] = [2, 6, 3];
  let sung = false;
  return {
    /** Called a few times a second, with the time and where you are by now. */
    step(now: number, { high, night, working, near, whale: close }: Heard) {
      const ease = (what: AudioParam, to: number, over: number) => what.setTargetAtTime(to, now, over);
      const wet = high < 0;
      const deep = Math.max(0, -high);
      if (under !== null && wet !== under) splash(now, wet);
      under = wet;
      // The waves are still there from just below, and fade as the surface does.
      ease(above.gain, wet ? 0.3 * Math.exp(-deep / 2.5) : night ? 0.5 : 0.8, wet ? 0.12 : 0.5);
      ease(below.gain, wet ? 0.45 + 0.55 * Math.min(1, deep / 30) : 0, 0.5);
      ease(reef.gain, wet ? 0.34 * Math.min(1, Math.max(0, (deep - 30) / 12)) : 0, 1);
      ease(choir.gain, wet ? 1 : 0, 0.25);
      ease(engine.gain, near * (wet ? 1 : 0.35) * (0.035 + 0.085 * working), 0.35);
      blades.frequency.setTargetAtTime(3.1 + 5 * working, now, 0.5);

      if (!wet && !night && now > cry) {
        gull(now + 0.05, 0.03 + random() * 0.045);
        cry = now + 5 + random() * 11;
      }
      if (wet && now > rising) {
        bubbles(now + 0.05, 2 + Math.floor(random() * 5), 0.016);
        rising = now + 2.5 + random() * 6;
      }
      // Far below, now and then. When one passes right by, it sings then and there.
      const meets = close > 0.45;
      if (wet && (deep > 16 && now > song || (meets && !sung))) {
        whale(now + 0.1, meets ? 0.11 : 0.07);
        song = now + 34 + random() * 30;
      }
      sung = meets;
    },
  };
}
