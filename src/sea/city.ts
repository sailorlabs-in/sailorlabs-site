import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  Points,
  ShaderMaterial,
  type IUniform,
  type Scene,
} from 'three';
import type { Range } from './life';
import { LIGHT } from './kit';

/** The colours a theme lends the city: its editor background, then three of its bracket colours. */
export type Look = readonly [body: string, a: string, b: string, c: string];

const STREETS = { x: 4.4, z: 5.2 };

const towerVertex = /* glsl */ `
attribute vec4 plot; // where it stands and how wide and deep it is
attribute vec3 rise; // foot, height, and its own number
varying vec3 vWorld;
varying vec3 vFace;
varying vec3 vSpot; // metres from the foot of the wall
varying vec2 vWall; // how wide and high this wall is
varying float vOwn;
void main() {
  vec3 size = vec3(plot.z, rise.y, plot.w);
  vec3 p = position * size;
  vWorld = vec3(plot.x, rise.x, plot.y) + p;
  vFace = normal;
  bool front = abs(normal.z) > 0.5;
  vSpot = vec3(front ? p.x : p.z, p.y, 0.0);
  vWall = vec2(front ? size.x : size.z, size.y);
  vOwn = rise.z;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;

const towerFragment = /* glsl */ `
uniform vec3 uBody;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uHere; // 1 at the city's own stop. From anywhere else it's only a glow in the murk
varying vec3 vWorld;
varying vec3 vFace;
varying vec3 vSpot;
varying vec2 vWall;
varying float vOwn;
${LIGHT}
vec3 lamp(float n) { return n < 0.4 ? uA : n < 0.75 ? uB : uC; }
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  vec2 wall = vec2(vSpot.x + vWall.x * 0.5, vSpot.y);
  vec2 edge = min(wall, vWall - wall);
  float blur = max(length(fwidth(wall)), 0.001);
  bool roof = abs(vFace.y) > 0.5;

  // Weed and lime have got into the walls.
  vec3 stone = gouache(uBody * 1.6 + 0.02, vec3(wall + vOwn * 40.0, 0.0), 0.7);
  vec3 c = lit(stone, vFace, 1.0, 0.0, vWorld);
  vec3 glow = vec3(0.0);
  float mine = fract(vOwn * 7.31);

  if (!roof) {
    // Windows. Too far off to tell apart, they melt into an even shine.
    vec2 pane = vec2(0.36, 0.46);
    vec2 cell = floor(wall / pane);
    vec2 at = fract(wall / pane);
    float on = step(0.52, hash(cell + vOwn * 91.0));
    on *= 0.75 + 0.25 * sin(uTime * (0.5 + 3.0 * hash(cell.yx + vOwn)) + 40.0 * hash(cell));
    float shape = smoothstep(0.16, 0.24, at.x) * smoothstep(0.16, 0.24, 1.0 - at.x) * smoothstep(0.2, 0.3, at.y) * smoothstep(0.2, 0.3, 1.0 - at.y);
    // Gone well before a window is as small as a pixel, or they'd break into noise.
    float seen = 1.0 - smoothstep(0.05, 0.15, blur);
    glow += lamp(hash(vec2(floor(cell.y / 3.0), vOwn * 13.0))) * mix(0.15, on * shape * 0.85, seen);

    // Some walls carry a screen, with lines of code running up it.
    if (mine > 0.52 && vFace.z > 0.5) {
      vec2 board = vec2(vWall.x * 0.78, min(vWall.y * 0.5, 3.6));
      vec2 q = wall - vec2(vWall.x * 0.11, vWall.y - board.y - 0.5);
      if (q.x > 0.0 && q.y > 0.0 && q.x < board.x && q.y < board.y) {
        float line = q.y / 0.2 - uTime * 0.6;
        float row = floor(line);
        float indent = floor(hash(vec2(row, vOwn)) * 4.0) * 0.16;
        float word = floor((q.x - indent) / 0.34);
        float inWord = fract((q.x - indent) / 0.34);
        float ends = indent + 0.5 + hash(vec2(row, vOwn + 3.0)) * board.x * 0.7;
        float dash = step(indent, q.x) * step(q.x, ends) * step(inWord, 0.45 + 0.45 * hash(vec2(word, row))) * smoothstep(0.2, 0.35, fract(line)) * smoothstep(0.2, 0.35, 1.0 - fract(line));
        c *= 0.75;
        glow = lamp(hash(vec2(word, row + vOwn))) * mix(0.3, dash, 1.0 - smoothstep(0.05, 0.16, blur)) * 1.35;
      }
    }
    // Neon down the corners.
    float strip = 1.0 - smoothstep(0.03, 0.03 + max(blur * 1.2, 0.03), edge.x);
    glow += lamp(mine) * strip * 1.1;
  }
  // And round the roof line.
  float rim = roof ? 1.0 : 1.0 - smoothstep(0.05, 0.05 + max(blur * 1.2, 0.04), vWall.y - wall.y);
  glow += lamp(mine) * rim * (roof ? 0.16 : 1.0);

  vec2 line = smoothstep(vec2(0.0), vec2(blur * 1.5), edge);
  float drawn = 1.0 - min(line.x, line.y);
  if (!roof) drawn = max(drawn, 0.4 * (1.0 - smoothstep(0.0, blur * 1.4, abs(fract(wall.y / 0.92) - 0.5) * 0.92)) * (1.0 - smoothstep(0.1, 0.4, blur)));
  gl_FragColor = sea(c, glow * exp(-max(dist - 16.0, 0.0) * 0.03), vWorld, drawn);
  look /= dist;
  if (uPlan <= 0.0) gl_FragColor.rgb = mix(calmed(waterAt(look), look), gl_FragColor.rgb, uHere);
  #include <colorspace_fragment>
}`;

const trafficVertex = /* glsl */ `
attribute vec4 lane; // across, height, start, speed
attribute float along; // 0 runs away from you, 1 runs side to side
uniform float uTime;
uniform float uPixels;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uEye;
uniform float uHere;
varying vec3 vGlow;
void main() {
  float run = mod(lane.z + uTime * lane.w, 76.0) - 38.0;
  vec3 at = along > 0.5 ? vec3(run, lane.y, lane.x) : vec3(lane.x, lane.y, run * 0.6 - 30.0);
  at.y += sin(uTime * 0.8 + lane.z) * 0.12;
  float dist = distance(at, uEye);
  vGlow = (lane.w > 0.0 ? uA : uB) * exp(-dist * 0.03) * (1.0 - smoothstep(30.0, 38.0, abs(run))) * uHere;
  vec4 view = viewMatrix * vec4(at, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uPixels * 0.32 / max(-view.z, 1.0);
}`;

const trafficFragment = /* glsl */ `
varying vec3 vGlow;
${LIGHT}
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float core = 1.0 - smoothstep(0.0, 0.35, r);
  gl_FragColor = vec4(vGlow * (core * 1.6 + pow(max(1.0 - r, 0.0), 2.0) * 0.6) * (1.0 - 0.95 * calmHere()), 1.0);
  #include <colorspace_fragment>
}`;

/** A city standing on the seabed, lit in whichever theme is picked on the page. */
export function createCity(scene: Scene, shared: Record<string, IUniform>, floor: number, look: Look, small: boolean) {
  const colours = { uBody: { value: new Color(look[0]) }, uA: { value: new Color(look[1]) }, uB: { value: new Color(look[2]) }, uC: { value: new Color(look[3]) }, uHere: { value: 1 } };
  const wanted = look.map((hex) => new Color(hex));
  let worn = look;

  const plots: number[] = [];
  const rises: number[] = [];
  /** Which blocks make up each tower, and how high it is in all. */
  const built: { from: number; to: number; high: number; x: number; z: number; wide: number }[] = [];
  let towers = 0;
  for (let col = -8; col <= 8; col++) {
    for (let row = 0; row < 8; row++) {
      // An avenue runs through the middle, and a few plots are empty.
      if (Math.abs(col) < 1 || Math.random() < (small ? 0.4 : 0.16)) continue;
      towers++;
      const x = col * STREETS.x + (Math.random() - 0.5) * 0.9;
      const z = -15 - row * STREETS.z + (Math.random() - 0.5) * 0.9;
      let [wide, deep] = [2 + Math.random() * 1.5, 2 + Math.random() * 1.5];
      let high = (5 + Math.random() * 8 + row * 0.75) * (Math.random() < 0.14 ? 1.45 : 1);
      let foot = floor - 0.8;
      const [from, broad] = [rises.length / 3, Math.max(wide, deep)];
      const own = Math.random();
      // Each tier stands on the one below, a little narrower.
      for (let tier = 0; tier < 1 + Math.floor(Math.random() * 3); tier++) {
        plots.push(x, z, wide, deep);
        rises.push(foot, high, own + tier * 0.01);
        foot += high;
        high *= 0.32;
        wide *= 0.66;
        deep *= 0.66;
      }
      if (own > 0.6) {
        plots.push(x, z, 0.09, 0.09);
        rises.push(foot, 1.6 + own, own);
        foot += 1.6 + own;
      }
      built.push({ from, to: rises.length / 3, high: foot - floor + 0.8, x, z, wide: broad / 2 });
    }
  }
  const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(box.index);
  geometry.setAttribute('position', box.getAttribute('position'));
  geometry.setAttribute('normal', box.getAttribute('normal'));
  geometry.setAttribute('plot', new InstancedBufferAttribute(new Float32Array(plots), 4));
  const rise = new InstancedBufferAttribute(new Float32Array(rises), 3);
  geometry.setAttribute('rise', rise);
  geometry.instanceCount = plots.length / 4;
  const blocks = new Mesh(geometry, new ShaderMaterial({ vertexShader: towerVertex, fragmentShader: towerFragment, uniforms: { ...shared, ...colours } }));

  const cars = small ? 90 : 220;
  const lanes = new Float32Array(cars * 4);
  const ways = new Float32Array(cars);
  for (let i = 0; i < cars; i++) {
    const side = i % 2 ? 1 : -1;
    const across = i % 3 === 0;
    const street = across ? -12.4 - Math.floor(Math.random() * 6) * STREETS.z : side * (Math.random() < 0.6 ? 0.8 : STREETS.x * 1.5);
    lanes.set([street, floor + 2 + Math.floor(Math.random() * 5) * 2.6 + side * 0.25, Math.random() * 76, side * (1.6 + Math.random() * 1.6)], i * 4);
    ways[i] = across ? 1 : 0;
  }
  const flow = new BufferGeometry();
  flow.setAttribute('position', new BufferAttribute(new Float32Array(cars * 3), 3));
  flow.setAttribute('lane', new BufferAttribute(lanes, 4));
  flow.setAttribute('along', new BufferAttribute(ways, 1));
  const traffic = new Points(
    flow,
    new ShaderMaterial({ vertexShader: trafficVertex, fragmentShader: trafficFragment, uniforms: { ...shared, ...colours }, transparent: true, depthWrite: false, blending: AdditiveBlending }),
  );
  traffic.renderOrder = 3;

  const all = [blocks, traffic];
  for (const part of all) {
    part.frustumCulled = false;
    if (part !== traffic) part.renderOrder = 0.4;
    scene.add(part);
  }

  return {
    all,
    towers,
    /** The colour of its glow from far off. */
    shine: (into: Color) => into.copy(colours.uA.value).lerp(colours.uB.value, 0.5),
    /** Lowers any tower that would stand in the water somebody swims in. */
    clear(ranges: readonly Range[]) {
      const base = floor - 0.8;
      for (const t of built) {
        let most = t.high;
        for (const r of ranges) {
          const inside = ((t.x - r.x) / (r.wide + t.wide)) ** 2 + ((t.z - r.z) / (r.deep + t.wide)) ** 2 < 1;
          if (inside && r.high > base) most = Math.min(most, Math.max(1.5, r.low - base));
        }
        for (let i = t.from; i < t.to; i++) {
          rise.setX(i, base + ((rises[i * 3] - base) * most) / t.high);
          rise.setY(i, (rises[i * 3 + 1] * most) / t.high);
        }
      }
      rise.needsUpdate = true;
    },
    show(eyeY: number) {
      blocks.visible = traffic.visible = eyeY < -21;
    },
    dress(next: Look) {
      if (next === worn) return;
      worn = next;
      next.forEach((hex, i) => wanted[i].set(hex));
    },
    /** Lets the lights change over rather than switch. */
    step(dt: number, still: boolean, here: number) {
      const k = still ? 1 : 1 - Math.exp(-3.2 * dt);
      colours.uHere.value = 0.13 + 0.87 * here;
      [colours.uBody, colours.uA, colours.uB, colours.uC].forEach((u, i) => u.value.lerp(wanted[i], k));
    },
    dispose() {
      box.dispose();
      for (const part of all) {
        part.geometry.dispose();
        part.material.dispose();
      }
    },
  };
}
