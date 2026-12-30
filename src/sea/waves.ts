/**
 * The swell, defined once. The graphics card gets it as GLSL and the boats read it in
 * JavaScript, so a hull always sits on the water you can see.
 */

export interface Wave {
  height: number;
  kx: number;
  kz: number;
  speed: number;
}

export const WAVES: readonly Wave[] = [
  { height: 0.3, kx: 0.15, kz: 0.12, speed: 0.9 },
  { height: 0.16, kx: -0.32, kz: 0.24, speed: 1.2 },
  { height: 0.1, kx: 0.62, kz: -0.45, speed: 1.7 },
  { height: 0.05, kx: -1.1, kz: 0.9, speed: 2.3 },
];

/** Height and slope of the sea at a point. */
export function waveAt(x: number, z: number, time: number, waves = WAVES) {
  let y = 0;
  let slopeX = 0;
  let slopeZ = 0;
  for (const w of waves) {
    const phase = w.kx * x + w.kz * z - w.speed * time;
    y += w.height * Math.sin(phase);
    slopeX += w.height * w.kx * Math.cos(phase);
    slopeZ += w.height * w.kz * Math.cos(phase);
  }
  return { y, slopeX, slopeZ };
}

/** The same sea in GLSL: seaHeight(p, t) and its slope, seaSlope(p, t). */
export function wavesToGLSL(waves = WAVES): string {
  const f = (n: number) => n.toFixed(4);
  const phase = (w: Wave) => `${f(w.kx)} * p.x + ${f(w.kz)} * p.y - ${f(w.speed)} * t`;
  const height = waves.map((w) => `${f(w.height)} * sin(${phase(w)})`);
  const slope = waves.map((w) => `vec2(${f(w.height * w.kx)}, ${f(w.height * w.kz)}) * cos(${phase(w)})`);
  return `float seaHeight(vec2 p, float t) {
  return ${height.join('\n    + ')};
}
vec2 seaSlope(vec2 p, float t) {
  return ${slope.join('\n    + ')};
}`;
}
