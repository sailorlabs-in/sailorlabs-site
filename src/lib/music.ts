/**
 * The music under the site. There is no recording: it's written here and played live by the
 * browser, a little different every time, so nobody else owns any of it.
 */

export interface Note {
  /** Seconds from the start of the phrase. */
  at: number;
  /** MIDI note number: 60 is middle C. */
  pitch: number;
  /** How hard, from 0 to 1. */
  force: number;
}

/** One chord every phrase, and round again. Each is a root, then the notes held above it. */
const CHORDS = [
  { root: 38, held: [57, 61, 64, 66] }, // D major 9
  { root: 35, held: [57, 61, 62, 66] }, // B minor 9
  { root: 43, held: [57, 59, 62, 66] }, // G major 9
  { root: 40, held: [55, 59, 62, 66] }, // E minor 9
  { root: 38, held: [57, 62, 64, 69] }, // D with an added 9
  { root: 45, held: [57, 59, 64, 66] }, // A 6/9
] as const;
/** Five notes that sit well over all of them. */
export const SCALE = [66, 69, 71, 74, 76, 78, 81, 83, 86];
export const PHRASE = 14;
const BEATS = 16;

/** A short tune that wanders up and down the scale, and mostly rests. */
export function writePhrase(number: number, random: () => number = Math.random): Note[] {
  const notes: Note[] = [];
  let step = 2 + Math.floor(random() * 4);
  for (let beat = 0; beat < BEATS; beat++) {
    const strong = beat % 4 === 0;
    if (random() > (strong ? 0.62 : 0.24)) continue;
    step = Math.min(SCALE.length - 1, Math.max(0, step + Math.round((random() - 0.5) * 4)));
    // A hand never lands exactly on the beat.
    notes.push({ at: ((beat + 0.04 + random() * 0.06) / BEATS) * PHRASE, pitch: SCALE[step], force: (strong ? 0.6 : 0.4) + random() * 0.3 });
  }
  // Every fourth phrase leaves room for the chord alone.
  return number % 4 === 3 ? notes.slice(0, 1) : notes;
}

const hertz = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12);

/**
 * A large soft room. A short burst blurs each sound, then four echoes of different lengths keep
 * feeding each other as they fade. One long recorded echo would sound the same for five times the work.
 */
function room(ctx: BaseAudioContext, from: AudioNode, to: AudioNode) {
  const length = Math.floor(ctx.sampleRate * 0.3);
  const burst = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = burst.getChannelData(side);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2 * Math.min(1, i / 400);
  }
  const blur = new ConvolverNode(ctx, { buffer: burst });
  from.connect(blur);
  const echoes = [0.0973, 0.1187, 0.1411, 0.1663].map((delayTime, i) => {
    const delay = new DelayNode(ctx, { delayTime, maxDelayTime: 0.2 });
    // Each time round, it comes back a little duller.
    const dull = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 2400, Q: -6 });
    blur.connect(delay).connect(dull);
    dull.connect(new StereoPannerNode(ctx, { pan: i % 2 ? 0.7 : -0.7 })).connect(to);
    return { delay, dull };
  });
  // This mix neither adds nor loses energy by itself, so only the fade decides how long it rings.
  const fade = 0.85;
  const shared = new GainNode(ctx, { gain: -fade / 2 });
  for (const { delay, dull } of echoes) {
    dull.connect(shared);
    shared.connect(delay);
    dull.connect(new GainNode(ctx, { gain: fade })).connect(delay);
  }
}

/** Waves, from filtered noise that swells and falls back. */
function waves(ctx: BaseAudioContext, out: AudioNode) {
  const length = ctx.sampleRate * 7;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let level = 0;
  for (let i = 0; i < length; i++) data[i] = (level = (level + 0.02 * (Math.random() * 2 - 1)) / 1.02) * 3.5;
  // Blend the tail into the head so the loop has no click.
  const fade = ctx.sampleRate / 2;
  for (let i = 0; i < fade; i++) data[length - fade + i] = data[length - fade + i] * (1 - i / fade) + data[i] * (i / fade);
  const noise = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: 0.5 });
  const swell = new GainNode(ctx, { gain: 0.09 });
  const tide = new OscillatorNode(ctx, { frequency: 0.09 });
  noise.connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 480 })).connect(swell).connect(out);
  tide.connect(new GainNode(ctx, { gain: 0.055 })).connect(swell.gain);
  noise.start();
  tide.start();
}

/** Sets up the instruments and returns a way to play one phrase at a time. */
export function createEnsemble(ctx: BaseAudioContext, out: AudioNode) {
  const dry = new GainNode(ctx, { gain: 0.75 });
  const wet = new GainNode(ctx, { gain: 1.15 });
  const muffle = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 5200, Q: 0.3 });
  muffle.frequency.automationRate = 'k-rate';
  const calm = new DynamicsCompressorNode(ctx, { threshold: -16, ratio: 3, attack: 0.05, release: 0.6 });
  const echo = new DelayNode(ctx, { delayTime: (PHRASE / BEATS) * 0.75, maxDelayTime: 2 });
  const again = new GainNode(ctx, { gain: 0.34 });
  dry.connect(muffle);
  room(ctx, dry, wet);
  wet.connect(muffle);
  echo.connect(again).connect(echo);
  echo.connect(dry);
  muffle.connect(calm).connect(out);
  waves(ctx, out);

  function pad(pitch: number, from: number, side: number) {
    const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 420, Q: 0.4 });
    const swell = new GainNode(ctx, { gain: 0 });
    // A slow sweep needn't be worked out for every single sample.
    tone.frequency.automationRate = 'k-rate';
    tone.frequency.setValueAtTime(480, from);
    tone.frequency.linearRampToValueAtTime(1700, from + PHRASE * 0.55);
    tone.frequency.linearRampToValueAtTime(420, from + PHRASE + 5);
    swell.gain.setValueAtTime(0, from);
    swell.gain.linearRampToValueAtTime(0.034, from + 5);
    swell.gain.setValueAtTime(0.034, from + PHRASE - 2);
    swell.gain.linearRampToValueAtTime(0, from + PHRASE + 5);
    // Two strings, slightly apart, so it shimmers instead of buzzing.
    for (const detune of [-6, 5]) {
      const string = new OscillatorNode(ctx, { type: 'sawtooth', frequency: hertz(pitch), detune });
      string.connect(tone);
      string.start(from);
      string.stop(from + PHRASE + 5.1);
    }
    tone.connect(swell).connect(new StereoPannerNode(ctx, { pan: side })).connect(dry);
  }

  function low(pitch: number, from: number) {
    const swell = new GainNode(ctx, { gain: 0 });
    swell.gain.setValueAtTime(0, from);
    swell.gain.linearRampToValueAtTime(0.05, from + 4);
    swell.gain.setValueAtTime(0.05, from + PHRASE - 3);
    swell.gain.linearRampToValueAtTime(0, from + PHRASE + 3);
    const hum = new OscillatorNode(ctx, { type: 'triangle', frequency: hertz(pitch) });
    hum.connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 180 })).connect(swell).connect(dry);
    hum.start(from);
    hum.stop(from + PHRASE + 3.1);
  }

  /** A soft struck note, somewhere between a felt piano and a glass bell. */
  function strike({ at, pitch, force }: Note, from: number) {
    const start = from + at;
    const to = new StereoPannerNode(ctx, { pan: (pitch - 76) / 22 });
    to.connect(dry);
    to.connect(echo);
    for (const [ratio, share, lasts] of [[1, 1, 3.6], [2, 0.22, 1.7], [3.01, 0.07, 0.8]]) {
      const ring = new GainNode(ctx, { gain: 0 });
      ring.gain.setValueAtTime(0, start);
      ring.gain.linearRampToValueAtTime(0.15 * force * share, start + 0.018);
      ring.gain.exponentialRampToValueAtTime(0.0001, start + lasts);
      ring.gain.linearRampToValueAtTime(0, start + lasts + 0.05);
      const voice = new OscillatorNode(ctx, { type: 'sine', frequency: hertz(pitch) * ratio });
      voice.connect(ring).connect(to);
      voice.start(start);
      voice.stop(start + lasts + 0.1);
    }
  }

  return {
    play(number: number, from: number, random?: () => number) {
      const chord = CHORDS[number % CHORDS.length];
      low(chord.root, from);
      chord.held.forEach((pitch, i) => pad(pitch, from + i * 0.35, (i - 1.5) * 0.4));
      for (const note of writePhrase(number, random)) strike(note, from);
    },
    /** Water takes the brightness off. 0 is the surface, 1 the seabed. */
    sink(depth: number) {
      muffle.frequency.setTargetAtTime(5200 - 3900 * Math.min(1, Math.max(0, depth)) ** 0.6, ctx.currentTime, 0.8);
    },
  };
}

const LOUD = 1.5;

/**
 * The player behind the Music switch. Browsers keep it silent until the visitor's first click, tap
 * or key, so it says when it can really be heard.
 */
export function createMusic(heardNow: (heard: boolean) => void) {
  let ctx: AudioContext | null = null;
  let volume: GainNode | null = null;
  let ensemble: ReturnType<typeof createEnsemble> | null = null;
  let on = false;
  let number = 0;
  let next = 0;
  let timer: ReturnType<typeof setInterval> | undefined;
  let quiet: ReturnType<typeof setTimeout> | undefined;

  /** Phrases are queued a little ahead, so a busy page can't make them late. */
  const queue = () => {
    if (!ctx || !ensemble || ctx.state !== 'running') return;
    next = Math.max(next, ctx.currentTime + 0.1);
    while (next < ctx.currentTime + 4) {
      ensemble.play(number++, next);
      next += PHRASE;
    }
  };

  function follow() {
    clearTimeout(quiet);
    if (!ctx || !volume) return;
    const heard = on && !document.hidden;
    volume.gain.cancelScheduledValues(ctx.currentTime);
    volume.gain.setTargetAtTime(heard ? LOUD : 0, ctx.currentTime, heard ? 0.9 : 0.35);
    if (heard)
      void ctx.resume().then(() => {
        queue();
        if (on) heardNow(true);
      });
    // Faded out, it stops working altogether.
    else quiet = setTimeout(() => void ctx?.suspend(), 1800);
  }

  return {
    set(wanted: boolean) {
      on = wanted;
      if (on && !ctx) {
        ctx = new AudioContext({ latencyHint: 'playback' });
        volume = new GainNode(ctx, { gain: 0 });
        volume.connect(ctx.destination);
        ensemble = createEnsemble(ctx, volume);
        timer = setInterval(queue, 1000);
        document.addEventListener('visibilitychange', follow);
      }
      if (!on) heardNow(false);
      follow();
    },
    sink: (depth: number) => ensemble?.sink(depth),
    dispose() {
      clearInterval(timer);
      clearTimeout(quiet);
      document.removeEventListener('visibilitychange', follow);
      void ctx?.close();
      ctx = null;
    },
  };
}
