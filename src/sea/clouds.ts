import { type IUniform, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial, Vector2, type WebGLRenderer, WebGLRenderTarget } from 'three';

/**
 * The morning's clouds, painted once into a picture while the page loads and only looked up after that. So they can be as rich as
 * they like, and a frame pays for two lookups. Each of two layers keeps how thick it is and how much sun it has.
 */

/** How much of the sky the picture covers: radians round, after which it repeats, and radians up. */
export const CLOUDS = { round: 2.4, up: 0.6 };
/** The size of one unit in the painting, in radians. */
const UNIT = 0.2;

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D uGrain;
uniform vec2 uSun; // where it is, in the same units
varying vec2 vAt;
const float WIDE = ${(CLOUDS.round / UNIT).toFixed(1)};
vec2 dice(vec2 cell, float wide) {
  cell.x = mod(cell.x, wide);
  return texelFetch(uGrain, ivec2(mod(cell * vec2(1.0, 7.0) + wide * 3.0, 256.0)), 0).xy;
}
float soft(vec2 p, float wide) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(dice(i, wide).x, dice(i + vec2(1, 0), wide).x, f.x), mix(dice(i + vec2(0, 1), wide).x, dice(i + vec2(1, 1), wide).x, f.x), f.y);
}
/** Round heads, packed together like those of a cauliflower. */
float heads(vec2 p, float wide) {
  vec2 i = floor(p), f = fract(p);
  float high = 0.0;
  for (int y = -1; y <= 1; y++)
    for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(x, y), r = dice(i + o, wide);
      vec2 d = o + r - f;
      high = max(high, sqrt(max(0.0, 0.86 - dot(d, d))) * (0.72 + 0.28 * r.y));
    }
  return high;
}
float heaped(vec2 p, float scale) {
  // Each size of head sits on the one before, and is pushed about by it.
  float sum = 0.0, size = 0.56;
  for (int i = 0; i < 6; i++) {
    sum += size * heads(p * scale + float(i) * 5.0, WIDE * scale);
    scale *= 2.0;
    size *= 0.5;
  }
  return sum;
}
/** A bank along the horizon, in towers, level underneath. */
float bank(vec2 p) {
  // The tallest stand under the sun, over the islands. Behind the words they stay low.
  float side = p.x - uSun.x;
  float towers = soft(p * vec2(1.0, 0.0) + vec2(0.0, 3.0), WIDE);
  float top = 0.34 + (0.35 + 1.5 * exp(-side * side * 0.42)) * towers * (0.5 + soft(p * vec2(1.5, 0.0) + vec2(0.0, 9.0), WIDE * 1.5));
  float foot = 0.1 + 0.1 * soft(p * vec2(2.0, 0.0) + vec2(0.0, 5.0), WIDE * 2.0);
  return min(min((p.y - foot) * 4.0, (top - p.y) * 1.15), 0.5) + heaped(p, 1.5) - 0.92;
}
/** Small ones on their own, higher up. */
float fair(vec2 p) {
  vec2 q = p * vec2(0.5, 1.7);
  float here = soft(q + vec2(0.0, 21.0), WIDE * 0.5) * 0.7 + soft(q * 2.0 + vec2(0.0, 31.0), WIDE) * 0.3;
  float high = smoothstep(0.7, 1.15, p.y) * (1.0 - smoothstep(2.3, 3.0, p.y));
  return min((here * high - 0.55) * 2.4, 0.4) + heaped(p + 2.0, 2.0) - 0.96;
}
vec2 painted(float mid, float near_, float far, float edge) {
  // A place with less cloud between it and the sun is bright.
  return vec2(smoothstep(0.0, edge, mid), clamp(0.4 + (mid - near_) * 1.5 + (mid - far) * 1.7, 0.0, 1.0));
}
void main() {
  vec2 p = vec2(vAt.x * WIDE, vAt.y * ${(CLOUDS.up / UNIT).toFixed(1)});
  vec2 way = normalize(normalize(uSun - p + 0.001) + vec2(0.0, 0.9));
  vec2 one = painted(bank(p), bank(p + way * 0.06), bank(p + way * 0.34), 0.11);
  vec2 two = painted(fair(p), fair(p + way * 0.05), fair(p + way * 0.24), 0.2);
  gl_FragColor = vec4(one, two);
}`;

export function createClouds(renderer: WebGLRenderer, shared: Record<string, IUniform>, small: boolean) {
  const picture = new WebGLRenderTarget(small ? 2048 : 3072, small ? 512 : 768, { depthBuffer: false });
  picture.texture.wrapS = RepeatWrapping;
  picture.texture.minFilter = picture.texture.magFilter = LinearFilter;
  const sun = new Vector2();
  const scene = new Scene();
  const mesh = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({ vertexShader: 'varying vec2 vAt; void main() { vAt = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: fragment, uniforms: { uGrain: shared.uGrain, uSun: { value: sun } }, depthTest: false, depthWrite: false }),
  );
  mesh.frustumCulled = false;
  scene.add(mesh);
  const camera = new OrthographicCamera();
  const put = new Vector2(NaN, 0);
  return {
    texture: picture.texture,
    mesh,
    /** Paints them for a sun in this direction, if they aren't already. */
    paint(light: { x: number; y: number; z: number }, again = false) {
      sun.set(((Math.atan2(light.x, -light.z) / CLOUDS.round + 0.5) * CLOUDS.round) / UNIT, Math.asin(light.y) / UNIT);
      if (!again && put.equals(sun)) return;
      put.copy(sun);
      const before = renderer.getRenderTarget();
      renderer.setRenderTarget(picture);
      renderer.render(scene, camera);
      renderer.setRenderTarget(before);
    },
    dispose() {
      picture.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
    },
  };
}
export type Clouds = ReturnType<typeof createClouds>;
