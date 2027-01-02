import { coats } from './coats';
import { LIGHT } from './kit';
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
uniform float uFlash; // how far a school rolls, one after another, to flash its silver sides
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
  #if MOVE == ${FISH}
    float turn = sin(uTime * 0.7 - dot(seed.yzw, vec3(0.9, 0.4, 0.5)));
    up = normalize(up + side * uFlash * turn * turn * turn * turn * turn);
    side = normalize(cross(ahead, up));
  #elif MOVE == ${FLAP}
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
uniform vec3 uGaze; // where the eye is, and its size
uniform float uThin; // how much light comes through it
varying vec3 vWorld;
varying vec3 vBary;
varying vec3 vTint;
varying vec3 vBody;
varying vec3 vNormal;
${LIGHT}
${skins}
${coats}
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  look /= dist;
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(n, look) > 0.0) n = -n;
  // Round where the body is round. The flat side only says which way is out.
  vec3 soft = normalize(vNormal);
  n = normalize(dot(soft, n) < 0.0 ? -soft : soft);

  vec3 own;
  vec3 skin = coat(vBody, vTint, own);

  // Detail goes before it gets smaller than a pixel, so nothing shimmers in the distance.
  float detail = uHide.z * (1.0 - smoothstep(0.22, 0.75, length(fwidth(vBody)) * uHide.y * (uHide.x < 0.5 ? 1.0 : 1.6)));
  // Faces are bare: scales start behind the gills.
  float gill = uGaze.x - 0.26 - vBody.y * vBody.y * 0.9;
  float isFish = step(uHide.x, 0.5) * step(0.001, uGaze.z);
  detail *= 1.0 - isFish * 0.85 * smoothstep(gill - 0.04, gill + 0.05, vBody.x);
  float high = detail > 0.01 ? relief(vBody) : 0.6;
  skin *= mix(1.0, 0.62 + 0.62 * high, detail);
  skin *= 1.0 - isFish * 0.45 * smoothstep(0.035, 0.0, abs(vBody.x - gill)) * step(abs(vBody.y - uGaze.y), 0.24) * step(0.02, abs(vBody.z));
  skin = gouache(skin, vBody + vTint * 7.0, 2.4);
  n = embossed(n, vWorld, high * 0.03, detail);

  float fin = isFish * (1.0 - smoothstep(0.006, 0.03, abs(vBody.z)));
  // Animals get a little more light than the water has left, or they would be nothing but shapes in it.
  float down = max(0.0, -vWorld.y * uFlip);
  vec3 c = lightOn(skin, n, mix(0.72, 1.0, high), max(uThin, fin * 0.8), vWorld, daylight(down) * 1.25 + mix(vec3(0.07, 0.06, 0.05), vec3(0.1, 0.12, 0.13), uNight) * smoothstep(0.0, 8.0, down));
  c += wet(n, look, uHide.w, vWorld);
  float eye = distance(vBody.xy, uGaze.xy) / max(uGaze.z, 0.001);
  float hasEye = step(0.001, uGaze.z);
  vec3 day = daylight(max(0.0, -vWorld.y)) + lampAt(vWorld, n, 0.0);
  // A dark rim, a ring of gold that catches the light from above, and a wide black pupil.
  c = mix(c, vec3(0.05, 0.05, 0.055) * day, (1.0 - smoothstep(1.55, 1.8, eye)) * hasEye * 0.7);
  c = mix(c, mix(vec3(0.44, 0.30, 0.10), vec3(0.94, 0.86, 0.60), smoothstep(-1.0, 1.2, (vBody.y - uGaze.y) / max(uGaze.z, 0.001))) * day * 0.95, (1.0 - smoothstep(1.35, 1.5, eye)) * hasEye);
  c = mix(c, vec3(0.012, 0.016, 0.03) * day, (1.0 - smoothstep(0.85, 1.05, eye)) * hasEye);
  c += day * (1.0 - smoothstep(0.16, 0.34, distance(vBody.xy, uGaze.xy + uGaze.z * vec2(0.28, 0.36)) / max(uGaze.z, 0.001))) * hasEye;

  gl_FragColor = sea(c, own, vWorld, edges(vBary) * exp(-dist * 0.05));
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
varying vec3 vWorld;
varying vec3 vTint;
varying float vTrail;
${LIGHT}
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  float rim = 1.0 - abs(dot(n, look / dist));
  float glow = mix(0.1 + 0.6 * rim * rim, 0.26 * exp(-vTrail * 0.9), step(0.03, vTrail));
  // Daylight shows in them as much as their own light does.
  vec3 c = vTint * glow * (0.5 + 0.9 * daylight(max(0.0, -vWorld.y)));
  // And a lamp that comes near fills them with light, the way fog is filled.
  c += vTint * lampAt(vWorld, n, 1.0) * (0.22 + 0.5 * rim) * exp(-vTrail * 0.5);
  // One that drifts past the glass is too close to see, rather than all there is to see.
  gl_FragColor = vec4(c * exp(-dist * uMurk * 1.1) * smoothstep(1.2, 4.5, dist) * (1.0 - 0.95 * calmHere()), 1.0);
  #include <colorspace_fragment>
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
varying vec3 vWorld;
varying vec3 vNormal;
uniform sampler2D uFeet; // how much light gets down between what stands on the sand
uniform vec4 uFeetAt;
${LIGHT}
${skins}
void main() {
  vec3 look = vWorld - uEye;
  float dist = length(look);
  vec2 p = vWorld.xz;
  float open = texture2D(uFeet, (p - uFeetAt.xy) * uFeetAt.zw).r;
  float pixel = length(fwidth(p));
  // Ripples the current has laid down, in bands that fork and join.
  float bend = noise(p * 0.32) * 5.0 + noise(p * 1.1 + 9.0) * 1.3;
  float ridge = 0.5 + 0.5 * sin(p.y * 4.6 + p.x * 0.9 + bend);
  ridge = pow(ridge, 1.5) * (0.45 + 0.55 * smoothstep(0.25, 0.6, noise(p * 0.17 + 40.0)));
  float near = 1.0 - smoothstep(0.012, 0.07, pixel);
  float far = 1.0 - smoothstep(0.1, 0.5, pixel);
  float grain = noise(p * 26.0) * 0.6 + noise(p * 61.0) * 0.4;
  float drift = noise(p * 0.45 + 3.0) * 0.6 + grain * 0.4;
  vec3 sand = mix(vec3(0.5, 0.40, 0.27), vec3(0.86, 0.75, 0.55), smoothstep(0.15, 0.85, drift * 0.55 + ridge * 0.45));
  #ifndef PLAIN
  // Broken shell, darker grit that gathers in the troughs, and a film of algae here and there.
  sand = mix(sand, vec3(0.30, 0.25, 0.20), smoothstep(0.62, 0.86, noise(p * 7.0 + 31.0)) * (1.0 - ridge) * 0.55 * far);
  sand = mix(sand, vec3(0.93, 0.89, 0.8), smoothstep(0.84, 0.9, noise(p * 19.0 + 77.0)) * near * 0.8);
  sand = mix(sand, vec3(0.44, 0.45, 0.24), smoothstep(0.55, 0.85, noise(p * 0.6 + 90.0)) * 0.35);
  sand = gouache(sand, vec3(p.x, 0.0, p.y), 1.3);
  #endif
  sand *= 1.0 + (grain - 0.5) * 0.34 * near;
  vec3 n = embossed(normalize(vNormal), vWorld, ridge * 0.1 * far + grain * 0.014 * near, 1.0);
  vec3 c = lit(sand * (0.35 + 0.65 * open), n, (0.55 + 0.45 * ridge) * open, 0.0, vWorld);
  gl_FragColor = sea(c, vWorld, max(ruled(vWorld.y, 0.12), 0.3 * max(ruled(p.x, 2.0), ruled(p.y, 2.0))));
  #include <colorspace_fragment>
}`;
