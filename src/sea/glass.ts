import { Mesh, PlaneGeometry, type Scene, ShaderMaterial, Vector2, type IUniform } from 'three';
import { LIGHT } from './kit';
import type { Moment } from './moment';
import { morning, skyVertex } from './shaders';

/** Seconds after which nothing is left on the glass, out of the water and in it. */
const DRY = 4;
const CLEAR = 2.8;

const fragment = /* glsl */ `
${LIGHT}
uniform vec2 uSince; // seconds since the glass came out of the water, and since it went in
uniform vec2 uAir; // how much air is about: the veil, and the bubbles
uniform vec3 uDeep, uScatter;
uniform mat4 uCamera;
varying vec3 vDir;
${morning}
vec3 over(vec4 top, vec3 c) { return mix(c, top.rgb, top.a); }
/** What a drop shows: the whole view behind it, bent so far that it stands on its head. */
vec3 through(vec3 d, vec2 lean) {
  vec3 to = normalize(d - (uCamera[0].xyz * lean.x + uCamera[1].xyz * lean.y));
  vec3 above = uNight > 0.5 ? mix(uHaze, uZenith, smoothstep(0.0, 0.5, to.y)) : morning(vec3(to.x, max(to.y, 0.0), to.z), 0.0);
  return mix(mix(uScatter, uDeep, smoothstep(0.0, -0.5, to.y)), above, smoothstep(-0.02, 0.02, to.y));
}
/** One round drop on the glass. from is the way out from its middle, 1 at its edge. */
vec4 drop(vec3 d, vec2 from) {
  float r = length(from);
  vec3 c = through(d, from * (0.35 + 0.5 * r * r)) * (1.0 - 0.5 * smoothstep(0.55, 1.0, r) * (0.6 + 0.4 * from.y));
  c += uLightColor * (1.0 - smoothstep(0.08, 0.24, length(from - vec2(0.3, 0.42)))) * 0.9;
  return vec4(c, 1.0 - smoothstep(0.86, 1.0, r));
}
void main() {
  vec3 d = normalize(vDir);
  float under = wetness(uEye, d, uTime);
  vec2 at = gl_FragCoord.xy / uTall;
  vec3 c = vec3(0.0);
  float a = 0.0;
  if (under > 0.0) {
    float age = uSince.y;
    // Air that was pulled under with you, rising and thinning out.
    float veil = noise(at * vec2(5.0, 3.5) + vec2(0.0, -age * 2.6)) * 0.6 + noise(at * vec2(13.0, 9.0) + vec2(4.0, -age * 4.4)) * 0.4;
    a = smoothstep(0.34, 0.8, veil + 0.34 * exp(-under * 3.0)) * uAir.x * 0.7;
    c = mix(uWaterTop, vec3(1.0), 0.6) * mix(1.0, 0.35, uNight);
    for (int i = 0; i < 3; i++) {
      float scale = i == 0 ? 4.2 : i == 1 ? 8.5 : 17.0;
      // Big ones rise faster.
      vec2 q = at * scale + vec2(float(i) * 3.7, -age * (i == 0 ? 3.4 : i == 1 ? 4.6 : 6.0) + age * age * 0.2);
      vec2 cell = floor(q);
      float chance = hash(cell + 3.0), left = (0.16 + 0.1 * float(i) + 0.45 * smoothstep(0.35, 0.7, noise(at * 2.6 + vec2(3.0, -age * 1.5)))) * uAir.y;
      float size = (0.07 + 0.36 * pow(hash(cell + 11.0), 2.0)) * smoothstep(0.0, 0.1, left - chance);
      if (size < 0.02) continue;
      vec2 middle = 0.5 + (vec2(hash(cell + 5.0), hash(cell + 7.0)) - 0.5) * max(0.0, 0.92 - 2.0 * size) + vec2(0.03 * sin(age * 6.0 + chance * 40.0), 0.0);
      vec2 from = (fract(q) - middle) / size;
      from.y *= 1.12;
      float r = length(from), inside = 1.0 - smoothstep(0.9, 1.0, r);
      if (inside <= 0.0) continue;
      // Silver where its skin turns away from you, clear in the middle, and a spark of the sky near the top.
      float rim = smoothstep(0.5, 0.97, r);
      vec3 silver = mix(uWaterMid * 0.55, mix(uWaterTop, vec3(1.0), 0.6), smoothstep(-0.7, 0.9, from.y)) + vec3(1.0) * (1.0 - smoothstep(0.1, 0.28, length(from - vec2(-0.3, 0.46))));
      float solid = inside * clamp(rim * 0.9 + 0.1 + 1.0 - smoothstep(0.1, 0.28, length(from - vec2(-0.3, 0.46))), 0.0, 1.0);
      c = mix(c, silver * mix(1.0, 0.4, uNight), solid);
      a = max(a, solid);
    }
    a *= 1.0 - 0.92 * calmHere();
  } else {
    float age = uSince.x;
    // First a sheet of water slides off, in tongues. The view swims in it.
    float tongues = noise(vec2(at.x * 7.0, 1.0)) * 0.7 + noise(vec2(at.x * 19.0, 8.0)) * 0.3;
    float edge = 1.3 - age * (0.5 + 1.1 * tongues) * (1.0 + age * 0.4);
    float film = 1.0 - smoothstep(-0.05, 0.02, at.y - edge);
    if (film > 0.0) {
      vec2 p = vec2(at.x * 11.0, at.y * 1.7 + age * 2.2);
      float h = noise(p) * 0.65 + noise(p * 2.3 + 9.0) * 0.35;
      float hx = noise(p + vec2(0.12, 0.0)) * 0.65 + noise((p + vec2(0.12, 0.0)) * 2.3 + 9.0) * 0.35;
      float slope = (hx - h) / 0.12;
      c = through(d, vec2(slope * 0.2, 0.16 * (h - 0.5)));
      c += uLightColor * smoothstep(0.7, 1.5, slope) * 0.35;
      a = film * (0.2 + 0.34 * smoothstep(0.1, 1.3, abs(slope))) * (1.0 - smoothstep(0.5, 1.5, age));
      // It gathers at its lower edge before it lets go.
      a = max(a, (1.0 - smoothstep(0.0, 0.022, abs(at.y - edge))) * 0.5 * (1.0 - smoothstep(0.8, 1.6, age)));
    }
    float left = pow(smoothstep(${DRY.toFixed(1)}, 0.5, age), 1.6);
    // Then drops: small ones that stay and dry, and heavy ones that run, stop and run again.
    for (int i = 0; i < 2; i++) {
      vec2 q = at * (i == 0 ? 11.0 : 24.0) + float(i) * 9.0;
      vec2 cell = floor(q);
      float chance = hash(cell + 21.0);
      float size = (0.1 + 0.32 * pow(hash(cell + 2.0), 1.6)) * smoothstep(0.0, 0.16, left * (0.1 + 0.4 * smoothstep(0.35, 0.65, noise(at * 3.0 + 50.0))) - chance);
      if (size < 0.03 || at.y < edge) continue;
      vec2 from = (fract(q) - 0.5 - (vec2(hash(cell + 31.0), hash(cell + 37.0)) - 0.5) * (1.0 - 2.0 * size)) / size;
      from *= vec2(1.0 + 0.16 * sin(chance * 90.0), 0.9 + 0.12 * from.y);
      vec4 one = drop(d, from);
      c = mix(c, one.rgb, one.a);
      a = max(a, one.a);
    }
    float column = floor(at.x * 6.5), luck = hash(vec2(column, 3.0));
    if (luck < 0.5) {
      float fall = age * (0.16 + 0.22 * luck) + 0.05 * sin(age * 3.0 + luck * 30.0);
      float size = 0.011 + 0.008 * luck;
      vec2 middle = vec2((column + 0.25 + 0.5 * hash(vec2(column, 9.0))) / 6.5 + 0.004 * sin(at.y * 30.0 + luck * 50.0), 1.02 + 0.3 * luck - fall * 1.4);
      vec2 off = at - middle;
      vec4 one = drop(d, off / vec2(size, size * (off.y > 0.0 ? 1.7 : 1.05)));
      float trail = (1.0 - smoothstep(0.1, 0.42, abs(off.x) / size)) * step(0.0, off.y) * (1.0 - smoothstep(0.02, 0.26, off.y)) * 0.5 * left;
      c = mix(c, through(d, vec2(off.x / size * 0.6, 0.0)) * 1.06, trail);
      a = max(a, trail);
      c = mix(c, one.rgb, one.a * left);
      a = max(a, one.a * left);
    }
  }
  // The waterline itself. Water climbs the glass a little: bright along its lip, and dark just above, where it bends the light away.
  float wide = 0.016 + 0.012 * noise(vec2(at.x * 9.0, uTime * 1.5));
  float lip = exp(-pow((under - wide * 0.5) / wide, 2.0)), dark = exp(-pow((under + wide * 1.3) / wide, 2.0));
  c = mix(c, mix(uScatter, uDeep, 0.6), dark * 0.55);
  c = mix(c, mix(uWaterTop, vec3(1.0), 0.65) * mix(1.0, 0.45, uNight), lip * 0.9);
  a = max(a, max(lip * 0.9, dark * 0.55));
  if (a < 0.004) discard;
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;

/** The glass you look through: the waterline on it, the bubbles that clear as it goes under, and the water that runs off as it comes up. */
export function createGlass(scene: Scene, now: Moment, uniforms: Record<string, IUniform>) {
  const uSince = { value: new Vector2(99, 99) };
  const uAir = { value: new Vector2(0, 0) };
  const mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: skyVertex, fragmentShader: fragment, uniforms: { ...uniforms, uSince, uAir }, transparent: true, depthTest: false, depthWrite: false }));
  mesh.name = 'Glass';
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  scene.add(mesh);
  let sunk: boolean | null = null;
  return {
    /** `high` is how far the eye is above the water there. `lines` is whether the blueprint is out, which has no weather. `rush` is how hard you're being carried through the water, from 0 to 1. */
    step(high: number, lines: boolean, rush: number) {
      const since = uSince.value;
      since.addScalar(now.dt);
      const under = high < 0;
      if (now.rehearsing) since.set(1, 1);
      else if (sunk !== null && sunk !== under && now.dt) {
        if (under) since.y = 0;
        else since.x = 0;
      } else if (now.still || sunk === null) since.set(99, 99);
      if (!now.rehearsing) sunk = under;
      if (rush > 0 && under && since.y > CLEAR) since.y = 0;
      uAir.value.set(Math.max(Math.exp(-since.y * 1.9), 0.26 * rush), Math.max(Math.exp(-since.y * 1.35), rush));
      // The glass is a dome, so parts of it are still wet when its middle is not.
      mesh.visible = now.rehearsing ? Math.abs(high) < 6 : !now.still && !lines && (Math.abs(high) < 1.25 || (under ? since.y < CLEAR || rush > 0.02 : since.x < DRY));
    },
    dispose() {
      mesh.geometry.dispose();
      mesh.material.dispose();
    },
  };
}
