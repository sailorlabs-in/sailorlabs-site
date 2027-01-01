import { noise, plan, quiet, water } from './shaders';
import { skins } from './skins';

/** One shader for everything that swims, flies or leaps. MOVE picks how. */
export const FISH = 0;
export const WHALE = 1;
export const FLAP = 2;
export const LEAP = 3;

export const animalVertex = /* glsl */ `
attribute vec3 bary;
attribute vec4 seed; // place in the circle, then offset
attribute vec3 tint;
uniform float uTime;
uniform vec3 uCentre;
uniform vec3 uCircle; // how far across, speed, how far back. For a leap: across, seconds between two, towards you
uniform vec3 uSwim; // size, beat, sweep
#if MOVE == ${LEAP}
  uniform float uHigh; // how far out of the water
#else
  attribute vec3 strayed; // how far it has been driven from its place
  attribute vec3 rush; // and how fast it's moving there
#endif
varying vec3 vWorld;
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vBody;
varying vec3 vNormal;
void main() {
  vec3 p = position;
  vec3 round_ = normal;
  float own = seed.x * 40.0;
  #if MOVE == ${LEAP}
    float round = fract(uTime / uCircle.y + seed.x);
    float k = round / 0.17;
    vec3 ahead = normalize(vec3(-uCircle.x, cos(3.1416 * k) * 2.9 * (uHigh + 0.9), uCircle.z));
    vec3 at = uCentre + seed.yzw + vec3(uCircle.x * (0.5 - k), sin(3.1416 * k) * (uHigh + 0.9) - 0.9, uCircle.z * (k - 0.5));
    if (k > 1.0) at.y = -30.0;
    p.y += sin(uTime * uSwim.y + own + p.x * 1.4) * uSwim.z * (1.0 - smoothstep(-1.2, 0.4, p.x));
  #else
    float a = seed.x + uTime * uCircle.y;
    vec3 ahead = normalize(vec3(-sin(a) * uCircle.x, 0.2 * uCircle.x * cos(a * 2.0 + seed.y), cos(a) * uCircle.z) * vec3(sign(uCircle.y), 1.0, sign(uCircle.y)));
    vec3 at = uCentre + vec3(cos(a) * uCircle.x, 0.0, sin(a) * uCircle.z) + seed.yzw;
    at.y += sin(a * 2.0 + seed.y) * 0.5;
    #if MOVE == ${FLAP}
      // Beat for a while, then glide.
      float effort = 0.3 + 0.7 * smoothstep(-0.4, 0.4, sin(uTime * 0.45 + own));
      float out_ = max(abs(p.z) - 0.12, 0.0);
      float beat = sin(uTime * uSwim.y + own - out_ * 1.1) * uSwim.z * effort;
      p.y += out_ * (beat + 0.08) + out_ * out_ * beat * 0.25;
      p.z *= 1.0 - abs(beat) * 0.12;
      round_.z -= round_.y * sign(p.z) * step(0.001, out_) * (beat + 0.08 + out_ * beat * 0.5);
    #elif MOVE == ${WHALE}
      p.y += sin(uTime * uSwim.y + own + p.x * 1.1) * uSwim.z * (1.0 - smoothstep(-2.4, 1.2, p.x));
    #else
      p.z += sin(uTime * uSwim.y + own + p.x * 1.8) * uSwim.z * (1.0 - smoothstep(-1.2, 0.9, p.x));
    #endif
    at += strayed;
    // Turn the way it's going, but never on its nose.
    ahead = normalize(ahead * 1.6 + rush * vec3(1.0, 0.45, 1.0) / max(1.0, uSwim.x * 1.6));
  #endif
  vec3 side = normalize(cross(ahead, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(side, ahead);
  #if MOVE == ${FLAP}
    // Lean into the turn.
    up = normalize(up - side * 0.35 * sign(uCircle.y));
    side = normalize(cross(ahead, up));
  #endif
  vec3 world = at + (ahead * p.x + up * p.y + side * p.z) * uSwim.x * (0.8 + 0.4 * fract(own));
  vWorld = world;
  vBary = bary;
  vTint = tint;
  vBody = position;
  vNormal = ahead * round_.x + up * round_.y + side * round_.z;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`;

export const animalFragment = /* glsl */ `
uniform vec3 uEye;
uniform vec3 uInk;
uniform vec4 uMark; // stripes: how many, how strong; pale belly; dark wing tips
uniform vec3 uGaze; // where the eye is, and its size
uniform float uAir; // 1 above water
uniform float uHush; // how far it fades beside the words
uniform float uTime;
varying vec3 vWorld;
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vBody;
varying vec3 vNormal;
${noise}
${skins}
${water}
${quiet}
${plan}
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(n, look) > 0.0) n = -n;
  // Round where the body is round. The flat side only says which way is out.
  vec3 soft = normalize(vNormal);
  n = normalize(dot(soft, n) < 0.0 ? -soft : soft);

  vec3 skin = vTint;
  float stripe = smoothstep(0.05, 0.4, sin(vBody.x * uMark.x + vBody.y * 1.6 + 0.6));
  skin = mix(skin, uInk, stripe * uMark.y);
  skin = mix(skin, vec3(0.96), smoothstep(0.02, -0.2, vBody.y) * uMark.z);
  skin = mix(skin, uInk, smoothstep(0.95, 1.2, abs(vBody.z)) * uMark.w);

  // Detail goes before it gets smaller than a pixel, so nothing shimmers in the distance.
  float detail = uHide.z * (1.0 - smoothstep(0.22, 0.75, length(fwidth(vBody)) * uHide.y * (uHide.x < 0.5 ? 1.0 : 1.6)));
  // Faces are bare: scales start behind the gills.
  float gill = uGaze.x - 0.26 - vBody.y * vBody.y * 0.9;
  float isFish = step(uHide.x, 0.5) * step(0.001, uGaze.z);
  detail *= 1.0 - isFish * 0.85 * smoothstep(gill - 0.04, gill + 0.05, vBody.x);
  float high = detail > 0.01 ? relief(vBody) : 0.6;
  skin *= mix(1.0, 0.62 + 0.62 * high, detail);
  skin *= 1.0 - isFish * 0.45 * smoothstep(0.035, 0.0, abs(vBody.x - gill)) * step(abs(vBody.y - uGaze.y), 0.24) * step(0.02, abs(vBody.z));
  n = embossed(n, vWorld, high * 0.03, detail);

  float lit = smoothstep(-0.7, 0.9, n.y + 0.25 * n.x);
  vec3 shade = mix(uWaterTop * 0.9 + 0.14, vec3(0.6, 0.72, 0.9), uAir);
  vec3 c = skin * mix(shade, vec3(1.0), lit);
  float sunk = 1.0 - uAir;
  if (sunk > 0.5 && n.y > -0.15 && dist < 24.0) c += (skin * 0.75 + 0.06) * vec3(0.62, 0.85, 1.0) * caustics(vWorld, uTime) * (n.y + 0.15) * 0.8;
  c += shine(n, look / dist, uHide.w) * mix(1.0, 0.5, uAir);
  // Light coming through the water behind, round the edge.
  c += (uWaterTop + 0.06) * pow(1.0 - max(dot(n, -look / dist), 0.0), 3.0) * 0.4 * sunk;

  float eye = distance(vBody.xy, uGaze.xy) / max(uGaze.z, 0.001);
  c = mix(c, vec3(0.95), (1.0 - smoothstep(1.35, 1.6, eye)) * step(0.001, uGaze.z));
  c = mix(c, vec3(0.02, 0.03, 0.08), (1.0 - smoothstep(0.85, 1.05, eye)) * step(0.001, uGaze.z));

  c = mix(waterAt(look / dist), c, mix(clarity(dist) * (1.0 - uHush * hushed()), 1.0, uAir));
  gl_FragColor = vec4(planned(c, edges(vBary) * (1.0 - 0.6 * hushed()) * exp(-dist * 0.05), dist), 1.0);
  #include <colorspace_fragment>
}`;

/** Jellyfish hang in the water, squeeze and drift. They're lit from inside. */
export const jellyVertex = /* glsl */ `
attribute vec4 seed;
attribute vec3 strayed;
attribute vec3 tint;
uniform float uTime;
uniform vec3 uCentre;
uniform float uSize;
varying vec3 vWorld;
varying vec3 vTint;
varying float vTrail;
void main() {
  float own = seed.x * 30.0;
  float squeeze = sin(uTime * 1.7 + own);
  vec3 p = position;
  vTrail = max(-p.y, 0.0);
  p.xz *= 1.0 + squeeze * 0.15 * smoothstep(0.5, 0.0, p.y) * (1.0 - smoothstep(0.0, 1.6, vTrail));
  p.y *= p.y > 0.0 ? 1.0 - squeeze * 0.12 : 1.0;
  p.x += sin(p.y * 2.6 + uTime * 1.3 + own) * 0.13 * vTrail;
  p.z += cos(p.y * 2.1 + uTime * 1.1 + own * 2.0) * 0.13 * vTrail;
  float lean = sin(uTime * 0.3 + own) * 0.35;
  p.xy = mat2(cos(lean), sin(lean), -sin(lean), cos(lean)) * p.xy;
  vec3 at = uCentre + strayed + seed.yzw + vec3(sin(uTime * 0.12 + own) * 1.4, sin(uTime * 0.2 + own) * 1.3 + sin(uTime * 1.7 + own - 1.2) * 0.1, 0.0);
  vWorld = at + p * uSize * (0.6 + 0.8 * fract(own));
  vTint = tint;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;

export const jellyFragment = /* glsl */ `
uniform vec3 uEye;
varying vec3 vWorld;
varying vec3 vTint;
varying float vTrail;
${water}
${quiet}
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  float rim = 1.0 - abs(dot(n, look / dist));
  float glow = mix(0.22 + 0.75 * rim * rim, 0.4 * exp(-vTrail * 0.9), step(0.03, vTrail));
  gl_FragColor = vec4(vTint * glow * clarity(dist) * 1.25 * (1.0 - 0.95 * hushed()), 1.0);
  #include <colorspace_fragment>
}`;

/** Anything rooted to the seabed. Tips sway, feet don't. */
export const plantVertex = /* glsl */ `
attribute vec3 bary;
attribute vec4 root; // where it stands, and its size
attribute vec3 tint;
uniform float uTime;
uniform vec2 uSway; // how far, how fast
varying vec3 vWorld;
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vBody;
varying vec3 vNormal;
void main() {
  float turn = root.x * 7.3 + root.z * 3.1;
  vec3 p = position;
  mat2 spin = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
  p.xz = spin * p.xz;
  p *= root.w;
  vNormal = normal;
  vNormal.xz = spin * vNormal.xz;
  float high = max(position.y, 0.0);
  float push = sin(uTime * uSway.y + root.x + root.z * 0.6 - high * 3.5) * 0.7 + sin(uTime * uSway.y * 0.43 + root.z) * 0.6;
  p.x += push * high * high * uSway.x * root.w;
  p.z += push * high * uSway.x * root.w * 0.3;
  vWorld = root.xyz + p;
  vBary = bary;
  vTint = tint * (0.55 + 0.45 * smoothstep(-0.1, 0.8, position.y));
  vBody = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;

export const bedVertex = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  vWorld = position;
  vNormal = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`;

export const bedFragment = /* glsl */ `
uniform vec3 uEye;
uniform float uTime;
varying vec3 vWorld;
varying vec3 vNormal;
${noise}
${water}
${quiet}
${plan}
${skins}
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  vec2 p = vWorld.xz;
  float ripple = sin(p.y * 5.0 + noise(p * 0.7) * 7.0) * 0.5 + 0.5;
  // Ridges near by, and grains up close.
  float near = 1.0 - smoothstep(9.0, 24.0, dist);
  float grain = near > 0.01 ? noise(p * 26.0) * 0.6 + noise(p * 61.0) * 0.4 : 0.5;
  vec3 n = embossed(normalize(vNormal), vWorld, ripple * 0.05 + grain * 0.012, near);
  vec3 sand = mix(vec3(0.30, 0.44, 0.66), vec3(0.50, 0.63, 0.80), 0.35 * ripple + 0.65 * noise(p * 1.7));
  sand *= 1.0 + (grain - 0.5) * 0.3 * near;
  if (near > 0.01) sand *= 1.0 - 0.35 * smoothstep(0.8, 0.86, noise(p * 7.0 + 31.0)) * near;
  // Light from the surface, bent into a moving net.
  float a = abs(noise(p * 0.9 + uTime * 0.16) - 0.5);
  float b = abs(noise(p * 1.1 - uTime * 0.13 + 7.0) - 0.5);
  float net = smoothstep(0.09, 0.0, a) + smoothstep(0.09, 0.0, b);
  vec3 c = sand * (0.28 + 0.54 * n.y + 0.16 * n.x) + vec3(0.2, 0.42, 0.62) * net * 0.45;
  c = mix(waterAt(look / dist), c, clarity(dist) * (1.0 - smoothstep(26.0, 40.0, dist)) * (1.0 - 0.72 * hushed()));
  gl_FragColor = vec4(planned(c, max(ruled(vWorld.y, 0.12), 0.3 * max(ruled(p.x, 2.0), ruled(p.y, 2.0))), dist), 1.0);
  #include <colorspace_fragment>
}`;
