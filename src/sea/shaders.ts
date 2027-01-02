import { CLOUDS } from './clouds';
import { COMMON, LIGHT } from './kit';
import { PLEATS } from './paper';

export const RIPPLES = 10;
/** How many places the plankton remembers being stirred. */
export const STIRS = 26;
export const MAX_BOATS = 6;
/** Land the water knows about: two islands, two stacks and the rocks close by. */
export const MAX_SHOALS = 9;

/** Rings that spread from the wake and from taps. Returns height, then slope. */
const ripples = /* glsl */ `
uniform vec4 uRipples[${RIPPLES}]; // x, z, start time, strength
vec3 rippleAt(vec2 p) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < ${RIPPLES}; i++) {
    float age = uTime - uRipples[i].z;
    if (uRipples[i].w <= 0.0 || age < 0.0 || age > 6.0) continue;
    vec2 away = p - uRipples[i].xy;
    float r = max(length(away), 0.001);
    float d = r - age * 1.7;
    float fade = exp(-d * d * 0.55) * exp(-age * 0.8) * uRipples[i].w;
    sum.x += sin(d * 3.2) * fade;
    sum.yz += (away / r) * (3.2 * cos(d * 3.2) - 1.1 * d * sin(d * 3.2)) * fade;
  }
  return sum;
}`;

/** The morning sky in any direction. The sea mirrors the same one, with less of the sun in it. */
export const morning = /* glsl */ `
uniform vec3 uSkyTop, uZenith;
uniform sampler2D uClouds;
vec3 morning(vec3 d, float sun) {
  float up = max(d.y, 0.0), near = max(dot(d, uLightDir), 0.0);
  // Cream at the horizon, then sea green, then blue, each washed into the next.
  float wash = (noise(d.xy * vec2(3.0, 9.0) + 31.0) - 0.5) * 0.07;
  vec3 c = mix(uHaze, uSkyTop, smoothstep(-0.02, 0.2, up + wash));
  c = mix(c, uZenith, smoothstep(0.1, 0.55, up + wash * 2.0));
  c = mix(c, vec3(1.0, 0.80, 0.52), exp(-up * 9.0) * (0.2 + 0.55 * pow(near, 5.0)) * 0.6);
  // The sun: a small disc, and light that thins out a long way round it.
  c += uLightColor * (pow(near, 420.0) * 0.5 + pow(near, 70.0) * 0.16 + pow(near, 11.0) * 0.09) * sun;
  float away = acos(min(near, 1.0));
  c = mix(c, vec3(1.9, 1.62, 1.12), (1.0 - smoothstep(0.019, 0.0225, away)) * sun);
  // Two layers of cloud. The nearer one drifts faster.
  vec2 at = vec2(atan(d.x, -d.z) / ${CLOUDS.round.toFixed(2)} + 0.5, asin(min(up, 1.0)) / ${CLOUDS.up.toFixed(2)});
  vec4 one = textureLod(uClouds, at + vec2(uTime * 0.00022, 0.0), 0.0), two = textureLod(uClouds, at + vec2(uTime * 0.0005, 0.0), 0.0);
  float fade = 1.0 - smoothstep(0.85, 1.0, at.y);
  vec3 dark = mix(uShade, uSkyTop, 0.4), lightest = vec3(1.02, 0.97, 0.88);
  vec3 puff = mix(dark, lightest, smoothstep(0.1, 0.85, two.w)) + uLightColor * pow(near, 14.0) * 0.16;
  c = mix(c, puff, two.z * 0.82 * fade);
  // The bank stands further off, so more of the air is in front of it, most of all at its foot.
  puff = mix(dark * 0.96, lightest, smoothstep(0.12, 0.8, one.y)) + uLightColor * pow(near, 10.0) * 0.22 * (1.0 - one.x * 0.6);
  puff = mix(puff, c, 0.16 + 0.62 * exp(-up * 15.0));
  return mix(c, puff, one.x);
}`;

export const seaVertex = /* glsl */ `
${COMMON}
varying vec3 vWorld;
${ripples}
void main() {
  vec3 p = position;
  p.y = seaHeight(p.xz, uTime) + rippleAt(p.xz).x * 0.6;
  vWorld = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

export const seaFragment = /* glsl */ `
${LIGHT}
uniform vec3 uDeep;
uniform vec3 uScatter;
uniform vec4 uShoals[${MAX_SHOALS}]; // x, z, how wide, and how far out the bottom shows
uniform vec4 uBoats[${MAX_BOATS}]; // x, z, heading, size
uniform int uBoatCount;
uniform vec4 uStirs[${STIRS}]; // where something has moved the water: x, z, when, and how much
uniform int uStirred; // how many of them still show
uniform sampler2D uMirror;
uniform vec2 uScreen;
varying vec3 vWorld;
${ripples}
${morning}

/** Slope of the small waves. Any wave finer than a pixel is left out, so nothing shimmers. */
vec2 chop(vec2 p, float footprint) {
  vec2 slope = vec2(0.0);
  float angle = 0.0;
  float frequency = 0.9;
  float height = 0.085;
  float speed = 1.3;
  for (int i = 0; i < OCTAVES; i++) {
    float visible = 1.0 - smoothstep(0.7, 2.6, frequency * footprint);
    if (visible <= 0.0) break;
    vec2 along = vec2(sin(angle), cos(angle));
    float x = dot(along, p) * frequency + uTime * speed;
    // exp(sin) gives sharp crests and wide troughs, like wind on water.
    float pull = exp(sin(x) - 1.0) * cos(x);
    slope += along * pull * frequency * height * visible;
    p -= along * pull * height * 1.1;
    angle += 2.399963;
    frequency *= 1.24;
    height *= 0.8;
    speed *= 1.09;
  }
  return slope;
}

void main() {
  vec2 p = vWorld.xz;
  vec3 toEye = uEye - vWorld;
  float dist = length(toEye);
  vec3 v = toEye / dist;
  float footprint = max(length(dFdx(p)), length(dFdy(p)));
  bool under = wetness(uEye, -v, uTime) > 0.0;
  if (under == gl_FrontFacing) discard;
  // On the blueprint, the sea is its contour lines.
  float swell = max(ruled(vWorld.y, 0.07), max(ruled(p.x, 2.0), ruled(p.y, 2.0)) * 0.35);

  if (under) {
    // From below you see the sky through a round window, and the deep mirrored outside it.
    vec2 lean = seaSlope(p, uTime) + chop(p, footprint) * 0.75 + rippleAt(p).yz;
    vec3 down = normalize(vec3(lean.x, -1.0, lean.y));
    float facing = dot(down, v);
    float window = smoothstep(0.655, 0.72, facing);
    vec3 out_ = refract(-v, down, 1.33);
    // The whole sky is squeezed into it, with the clouds, the sun and, round its edge, a dark ring of everything that stands on the horizon.
    vec3 sky = normalize(vec3(out_.x, max(out_.y, 0.02), out_.z));
    float sun = max(dot(sky, uLightDir), 0.0);
    vec3 above = uNight > 0.5 ? mix(uHaze, uZenith, smoothstep(0.1, 0.9, sky.y)) + uLightColor * smoothstep(0.9965, 0.9985, sun) : morning(sky, 0.0) * 1.08;
    above += uLightColor * (pow(sun, 90.0) * 1.6 + pow(sun, 7.0) * 0.3) * mix(1.0, 0.5, uNight);
    above *= mix(vec3(0.62, 0.86, 0.9), vec3(1.0), smoothstep(0.0, 0.3, sky.y + 0.12 * noise(vec2(atan(sky.x, sky.z) * 9.0, 2.0))));
    // Whatever floats there shuts out the light.
    for (int i = 0; i < ${MAX_BOATS}; i++) {
      if (i >= uBoatCount) break;
      vec2 q = (p - uBoats[i].xy) / uBoats[i].w;
      q = vec2(cos(uBoats[i].z) * q.x - sin(uBoats[i].z) * q.y, sin(uBoats[i].z) * q.x + cos(uBoats[i].z) * q.y);
      above *= 1.0 - 0.5 * (1.0 - smoothstep(0.75, 1.25, length(q / vec2(1.9, 0.85))));
    }
    vec3 within = waterAt(reflect(-v, down)) * 1.3 + uWaterTop * 0.35 * smoothstep(0.1, 0.5, length(lean));
    vec3 seen = mix(within, above, window) + vec3(0.8, 0.95, 1.0) * exp(-pow((facing - 0.67) * 22.0, 2.0)) * 0.25 * (1.0 - 0.7 * uNight);
    vec3 c = mix(openWater(-v), seen, exp(-dist * uMurk * 0.8));
    gl_FragColor = vec4(planned(calmed(c, -v), swell, dist), 1.0);
    #include <colorspace_fragment>
    return;
  }

  // Gusts roughen some patches and leave others smooth.
  float gust = 0.55 + 0.9 * noise(p * 0.11 + uTime * 0.05);
  vec3 ring = rippleAt(p);
  vec2 slope = seaSlope(p, uTime) + chop(p, footprint) * gust + ring.yz * 0.6;
  vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
  // Far waves hide each other, so on average you see their fronts.
  n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.55 * smoothstep(6.0, 80.0, dist)));

  float facing = clamp(dot(n, v), 0.0, 1.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0);
  fresnel = min(fresnel, 0.82);

  // What the surface mirrors: sky, light, and the boats.
  vec3 r = reflect(-v, n);
  r.y = abs(r.y);
  vec3 mirrored = uNight > 0.5 ? mix(uHaze, uZenith, pow(smoothstep(-0.06, 0.52, r.y), 0.62)) : morning(r, 0.0);
  vec2 at = gl_FragCoord.xy / uScreen + vec2(n.x, -abs(n.z)) * vec2(0.09, 0.12) * clamp(12.0 / dist, 0.2, 1.0);
  vec4 boat = texture2D(uMirror, at);

  // What shows from inside: deep water, brighter where light passes through a crest.
  float crest = smoothstep(-0.45, 0.6, seaHeight(p, uTime) + ring.x);
  float through = pow(max(dot(v, -normalize(vec3(uLightDir.x, 0.0, uLightDir.z))), 0.0), 2.0);
  vec3 body = mix(uDeep, uScatter, 0.16 + 0.42 * crest * (0.6 + 0.4 * through) + 0.35 * clamp(dot(slope, normalize(v.xz)) , 0.0, 0.7));

  // Never one blue: greener where the water is thinner, and in wide slow patches that the wind has left.
  float patch_ = noise(p * vec2(0.05, 0.11) + uTime * 0.01 + 3.0) * 0.6 + noise(p * vec2(0.17, 0.33) + 17.0) * 0.4;
  body = mix(body, body * vec3(0.5, 1.28, 1.02) + vec3(0.0, 0.015, 0.01), smoothstep(0.4, 0.68, patch_) * (1.0 - 0.75 * uNight));
  body += vec3(0.01, 0.13, 0.11) * crest * crest * (0.35 + 0.65 * through) * (1.0 - 0.8 * uNight);

  float shade = 0.0;
  float foam = 0.0;
  float candle = 0.0;
  // Where there's land the bottom comes up, and the swell breaks: it runs up, falls back and leaves its foam behind.
  float lace = abs(noise(p * 2.6 + slope * 0.9 + uTime * 0.06) - noise(p * 3.1 - uTime * 0.05 + 40.0));
  for (int i = 0; i < ${MAX_SHOALS}; i++) {
    vec4 s = uShoals[i];
    // None of it reaches further out than this.
    if (s.z <= 0.0 || length(p - s.xy) > s.z * 1.2 + s.w * 5.0) continue;
    float off = length(p - s.xy) - s.z * (0.9 + 0.3 * noise(p * 1.1 / max(s.z * 0.4, 0.5) + 7.0));
    body = mix(body, vec3(0.05, 0.42, 0.40) * (1.0 - 0.85 * uNight), 0.75 * exp(-max(off, 0.0) / s.w) * (0.7 + 0.5 * noise(p * 0.8)));
    float surge = 0.5 + 0.5 * sin(uTime * 0.9 - off * 2.2 + s.x);
    float reach = 0.12 + 0.1 * s.w * surge;
    foam += (1.0 - smoothstep(0.0, reach, off)) * 1.1;
    foam += (1.0 - smoothstep(0.02, 0.1, lace)) * exp(-max(off - reach, 0.0) * 1.6 / s.w) * (0.25 + 0.5 * surge);
  }
  for (int i = 0; i < ${MAX_BOATS}; i++) {
    if (i >= uBoatCount) break;
    vec4 b = uBoats[i];
    vec2 q = (p - b.xy) / b.w;
    float c = cos(b.z);
    float s = sin(b.z);
    q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
    float hull = length(q / vec2(1.75, 0.72));
    shade = max(shade, 1.0 - smoothstep(0.7, 1.9, hull));
    candle += exp(-hull * hull * 0.34);
    foam += (1.0 - smoothstep(0.0, 0.34, abs(hull - 1.02))) * 0.55;
  }
  body *= 1.0 - 0.6 * shade;

  vec3 c = mix(body, mirrored, fresnel);
  c = mix(c, boat.rgb * 0.92, boat.a * clamp(fresnel * 1.35 + 0.16, 0.0, 0.8));

  // Glitter. Rougher with distance, because the small waves there are averaged away.
  vec3 h = normalize(v + uLightDir);
  float tight = mix(420.0, 70.0, smoothstep(4.0, 60.0, dist));
  float glint = min(pow(max(dot(n, h), 0.0), tight), 1.0) * (0.25 + 0.75 * smoothstep(0.3, 0.8, noise(p * 9.0 + uTime * 0.6) * 0.55 + noise(vec2(p.x + p.y, p.y - p.x) * 17.0 - uTime * 0.5) * 0.45));
  // Right at your feet it's a sheen and not a sparkle.
  glint *= 0.35 + 0.65 * smoothstep(3.0, 11.0, dist);
  c += uLightColor * glint * mix(0.85, 0.5, smoothstep(4.0, 60.0, dist)) * (1.0 - boat.a * 0.8);

  // Foam: a thin line round each hull and what's left in the wake.
  for (int i = 0; i < ${RIPPLES}; i++) {
    float age = uTime - uRipples[i].z;
    if (uRipples[i].w <= 0.0 || age < 0.0 || age > 6.0) continue;
    vec2 away = p - uRipples[i].xy;
    foam += exp(-dot(away, away) / (0.25 + age * 0.35)) * exp(-age * 0.7) * uRipples[i].w * 2.6;
  }
  float froth = smoothstep(0.42, 0.78, fbm(p * 5.5 + slope * 0.8 - uTime * 0.12));
  vec3 white = mix(vec3(0.93, 0.97, 1.0), vec3(0.3, 0.42, 0.66), uNight);
  c = mix(c, white, clamp(foam, 0.0, 1.0) * froth * 0.8);

  // At night the water glows where it's stirred, as it does when it's full of plankton.
  if (uNight > 0.5 && dist < 60.0) {
    vec2 cell = floor(p * 7.0);
    float wink = 0.5 + 0.5 * sin(uTime * (0.8 + 1.6 * hash(cell + 5.0)) + hash(cell) * 40.0);
    float drift = smoothstep(0.52, 0.78, noise(p * 0.34 + uTime * 0.03));
    float spark = smoothstep(0.32, 0.0, length(fract(p * 7.0) - 0.3 - 0.4 * vec2(hash(cell + 1.7), hash(cell + 8.3)))) * step(0.82, hash(cell + 2.9)) * wink * wink;
    float far = exp(-dist * 0.05);
    // Their candles shine on the water round them, most on the sides of the small waves.
    c += vec3(1.0, 0.50, 0.16) * candle * (0.035 + 0.16 * smoothstep(0.02, 0.3, abs(slope.x) + abs(slope.y))) * (1.0 - 0.6 * boat.a);
    float stir = 0.0;
    for (int i = 0; i < ${STIRS}; i++) {
      if (i >= uStirred) break;
      float age = uTime - uStirs[i].z;
      vec2 off = p - uStirs[i].xy;
      stir += exp(-dot(off, off) / (0.12 + 0.2 * age)) * exp(-age * 0.48) * uStirs[i].w;
    }
    // It burns brightest in the threads of the water that's turning over.
    float thread = smoothstep(0.16, 0.0, abs(noise(p * 3.4 + slope * 1.4 + uTime * 0.14) - 0.5));
    c += mix(vec3(0.05, 0.42, 0.95), vec3(0.35, 1.0, 0.92), clamp(stir * 0.7, 0.0, 1.0)) * min(stir, 1.8) * (0.26 + 1.1 * thread + 2.0 * spark) * exp(-dist * 0.02);
    c += vec3(0.16, 0.85, 0.95) * (drift * (0.09 + 0.12 * crest) + spark * (0.25 + drift) * 0.9 + clamp(foam, 0.0, 1.0) * froth * 0.35) * far;
  }

  // By day the horizon stays a line of blue. At night it melts into the sky.
  c = mix(c, uHaze, smoothstep(30.0, 150.0, dist) * mix(0.42, 0.96, uNight));
  gl_FragColor = vec4(planned(c, swell, dist), 1.0);
  #include <colorspace_fragment>
}`;

export const skyVertex = /* glsl */ `
uniform mat4 uUnproject;
uniform mat4 uCamera;
varying vec3 vDir;
void main() {
  vec4 ray = uUnproject * vec4(position.xy, 1.0, 1.0);
  vDir = (uCamera * vec4(ray.xyz / ray.w, 0.0)).xyz;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`;

export const skyFragment = /* glsl */ `
${LIGHT}
varying vec3 vDir;

${morning}
void main() {
  vec3 d = normalize(vDir);
  float under = wetness(uEye, d, uTime);
  if (under > 0.0) {
    vec3 deep = calmed(openWater(d), d);
    gl_FragColor = vec4(planned(deep, globe(d), 70.0), 1.0);
    #include <colorspace_fragment>
    return;
  }
  float up = max(d.y, 0.0);
  vec3 c;
  if (uNight < 0.5) c = morning(d, 1.0);
  else {
    c = mix(uHaze, uSkyTop, smoothstep(0.0, 0.45, up));
    // Clouds lie on a flat layer, so they bunch up toward the horizon.
    float cloud = smoothstep(0.46, 0.8, fbm(d.xz / (up + 0.16) * 1.1 + vec2(uTime * 0.012, 0.0))) * smoothstep(0.015, 0.12, up);
    vec2 grid = d.xy / max(-d.z, 0.2) * 95.0;
    vec2 cell = floor(grid);
    float seed = hash(cell);
    vec2 spot = vec2(hash(cell + 7.1), hash(cell + 3.7)) * 0.7 + 0.15;
    // A few bright ones, and many that you only see when you look.
    float big = hash(cell + 1.3);
    float star = smoothstep(0.10 + 0.10 * big * big, 0.0, length(fract(grid) - spot)) * step(0.95, seed) * (0.9 + 0.1 * sin(uTime * (1.0 + 2.0 * big) + seed * 90.0));
    c += star * star * mix(vec3(0.66, 0.80, 1.0), vec3(1.0, 0.90, 0.74), hash(cell + 4.9)) * (0.25 + 1.1 * big * big) * smoothstep(0.05, 0.25, up);
    // The Milky Way: a leaning band, brightest along its middle and broken up by dust.
    float across = dot(d, normalize(vec3(0.62, 0.5, 0.42))) - 0.16;
    float band = exp(-across * across * 26.0) * smoothstep(0.06, 0.4, up);
    float dust = fbm(d.xy * 6.5 + 11.0);
    c += vec3(0.42, 0.52, 0.86) * band * smoothstep(0.3, 0.8, dust) * 0.42;
    vec2 fine = d.xy / max(-d.z, 0.2) * 210.0;
    vec2 grain = floor(fine);
    float mote = smoothstep(0.3, 0.0, length(fract(fine) - 0.3 - 0.4 * vec2(hash(grain + 2.2), hash(grain + 6.6))));
    c += step(0.9, hash(grain)) * mote * band * vec3(0.75, 0.85, 1.0) * 0.55 * hash(grain + 9.1);
    // Now and then a star falls.
    float turn = floor(uTime / 7.0);
    float fall = fract(uTime / 7.0) * 7.0;
    if (fall < 0.9) {
      vec2 sky = d.xy / max(-d.z, 0.2);
      vec2 start = vec2(hash(vec2(turn, 1.0)) * 1.1 - 0.35, 0.42 + 0.22 * hash(vec2(turn, 2.0)));
      vec2 way = normalize(vec2(hash(vec2(turn, 3.0)) - 0.5, -0.42));
      vec2 rel = sky - start - way * fall * 0.55;
      float back = dot(rel, -way);
      float beside = length(rel + way * back);
      c += vec3(0.85, 0.93, 1.0) * smoothstep(0.0022, 0.0, beside) * step(0.0, back) * exp(-back * 16.0) * sin(3.1416 * fall / 0.9) * (1.0 - smoothstep(0.985, 0.996, dot(d, uLightDir))); // never on the moon
    }
    c = mix(c, uHaze * 1.25, cloud * 0.45);

    float angle = acos(clamp(dot(d, uLightDir), -1.0, 1.0));
    vec3 side = normalize(cross(uLightDir, vec3(0.0, 1.0, 0.0)));
    vec2 face = vec2(dot(d, side), dot(d, cross(side, uLightDir))) / 0.038;
    float seas = smoothstep(0.42, 0.68, fbm(face * 1.5 + 4.0));
    vec3 moon = mix(vec3(0.95, 0.96, 0.92), vec3(0.58, 0.64, 0.72), seas * 0.75);
    moon *= 1.0 - 0.25 * dot(face, face);
    c += vec3(0.2, 0.34, 0.62) * (exp(-angle * 13.0) * 0.6);
    c = mix(c, moon, 1.0 - smoothstep(0.036, 0.0385, angle));
  }
  gl_FragColor = vec4(planned(c, globe(d), 125.0), 1.0);
  #include <colorspace_fragment>
}`;

/** Real paper: long fibres, a little cloudiness where the pulp lay thicker, and the tooth of the sheet. */
export const paper = /* glsl */ `
vec3 fibres(vec3 base, vec2 p) {
  float seen = 1.0 - smoothstep(0.2, 0.9, length(fwidth(p)) * 60.0);
  float pulp = noise(p * 3.1 + 7.0) * 0.6 + noise(p * 9.0 + 3.0) * 0.4 - 0.5;
  float tooth = noise(vec2(p.x * 90.0, p.y * 22.0)) * 0.5 + noise(vec2(p.x * 31.0, p.y * 120.0) + 9.0) * 0.5 - 0.5;
  return base * (1.0 + pulp * 0.1 + tooth * 0.13 * seen);
}`;

const spin = /* glsl */ `
vec3 spin(vec3 p, vec3 axis, float a) {
  return p * cos(a) + cross(axis, p) * sin(a) + axis * dot(axis, p) * (1.0 - cos(a));
}`;

export const boatVertex = /* glsl */ `
attribute vec3 bary;
attribute vec3 middle; // of this triangle
attribute vec4 fling; // which way it flies, and how much it lags
uniform float uApart; // 0 folded, 1 in pieces
varying vec3 vBody;
varying vec3 vWorld;
varying vec3 vBary;
${spin}
void main() {
  float k = clamp(uApart * (1.0 + fling.w) - fling.w, 0.0, 1.0);
  vec3 q = middle + spin(position - middle, normalize(fling.xyz + 0.01), k * 7.0) + fling.xyz * k * vec3(3.2, 2.6, 2.4) + vec3(0.0, k * 1.5, 0.0);
  vec4 p = modelMatrix * vec4(q, 1.0);
  vWorld = p.xyz;
  vBody = position;
  vBary = bary;
  gl_Position = projectionMatrix * viewMatrix * p;
}`;

export const boatFragment = /* glsl */ `
uniform vec3 uPaper;
uniform float uFresh; // 1 while it's still a page to write on
varying vec3 vBody;
varying vec3 vWorld;
varying vec3 vBary;
${LIGHT}
${paper}
void main() {
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(n, uEye - vWorld) < 0.0) n = -n;
  vec3 e = smoothstep(vec3(0.0), fwidth(vBary) * 1.4, vBary);
  float crease = 1.0 - min(min(e.x, e.y), e.z);
  vec3 sheet = fibres(uPaper, vec2(vWorld.x + vWorld.z * 0.6, vWorld.y * 1.1 - vWorld.z * 0.4));
  // Water climbs into paper from below, and leaves a soft, uneven edge. Wet paper is darker, and more light comes through it.
  float above = vWorld.y * uFlip - seaHeight(vWorld.xz, uTime);
  float soaked = 1.0 - smoothstep(-0.12, 0.16, above - 0.2 - 0.24 * noise(vec2(vWorld.x + vWorld.z, 1.0) * 1.9) - 0.06 * noise(vWorld.xy * 13.0));
  float rim = soaked * smoothstep(0.55, 0.0, soaked) * 4.0;
  sheet *= mix(vec3(1.0), vec3(0.66, 0.75, 0.80), soaked * 0.8) * (1.0 - 0.12 * rim);
  vec3 c = lit(sheet * (1.0 + 0.1 * crease), n, 0.82 + 0.18 * smoothstep(0.0, 1.2, above), 0.95, vWorld);
  // The sun is behind it, and paper lets it through. Its underside gives back the colour of the sea.
  float behind = -dot(n, uLightDir);
  c += sheet * uLightColor * (0.02 + 0.24 * smoothstep(0.0, 0.9, behind)) * (1.0 - 0.55 * soaked) * (1.0 - 0.75 * uNight);
  c *= mix(vec3(1.0), vec3(0.70, 0.88, 0.96), smoothstep(0.15, -0.6, n.y * uFlip) * (1.0 - uNight));
  c += wet(n, normalize(vWorld - uEye), soaked * 0.5, vWorld);
  // At night there's a candle in each of them, and the paper is the lantern.
  vec3 off = vBody - vec3(0.0, 0.45, 0.0);
  float flame = 0.92 + 0.08 * sin(uTime * 3.1 + uPaper.r * 9.0 + uPaper.b * 23.0) * sin(uTime * 1.3 + uPaper.g * 17.0);
  c += mix(sheet, vec3(1.0), 0.3) * vec3(1.0, 0.56, 0.20) * uNight * flame * (0.95 * exp(-dot(off, off) * 0.95) + 0.16 * exp(-dot(off, off) * 0.22)) * (1.0 - 0.4 * soaked) * (1.0 - uFresh);
  c = mix(c, vec3(0.92, 0.95, 1.0), uFresh);
  // From below it stands against the light, which glows through the thin sheet between its folds.
  if (uEye.y < 0.0) c *= mix(vec3(0.30, 0.42, 0.50), vec3(0.62, 0.74, 0.74), noise(vWorld.xz * 1.6 + 5.0)) * (1.0 + 0.5 * crease);
  gl_FragColor = sea(c, vWorld, edges(vBary) * 1.6);
  #include <colorspace_fragment>
}`;

/** Specks and bubbles in a box that travels with the camera, so there is no end to them. */
export const speckVertex = /* glsl */ `
attribute float size;
uniform float uTime;
uniform vec3 uEye;
uniform float uPixels;
varying float vShow;
varying float vRound;
void main() {
  vec3 box = vec3(22.0, 15.0, 22.0);
  vec3 drift = vec3(sin(uTime * 0.2 + position.y * 40.0) * 0.4, uTime * (0.06 + size * size * 0.9), 0.0);
  vec3 q = mod(position * box + drift - uEye, box) - box * 0.5;
  vec4 view = viewMatrix * vec4(uEye + q, 1.0);
  vShow = smoothstep(0.4, 1.6, -view.z) * (1.0 - smoothstep(6.0, 11.0, length(q))) * smoothstep(0.1, 0.8, -(uEye.y + q.y));
  vRound = size;
  gl_Position = projectionMatrix * view;
  gl_PointSize = uPixels * (0.012 + size * size * 0.05) / max(-view.z, 0.4);
}`;

export const speckFragment = /* glsl */ `
varying float vShow;
varying float vRound;
${LIGHT}
uniform vec4 uPrintAt;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float speck = 1.0 - smoothstep(0.2, 1.0, r);
  float bubble = smoothstep(0.55, 0.9, r) * (1.0 - smoothstep(0.9, 1.0, r)) + (1.0 - smoothstep(0.0, 0.22, length(gl_PointCoord - vec2(0.36, 0.34)))) * 0.8;
  float show = vShow * 0.55;
  show *= 1.0 - 0.94 * calmHere();
  vec2 off = abs(gl_FragCoord.xy - uPrintAt.xy) - uPrintAt.zw;
  if (max(off.x, off.y) < 0.0) discard;
  gl_FragColor = vec4(mix(uLightColor, uWaterTop + 0.25, 0.6) * 0.8, mix(speck, bubble, step(0.72, vRound)) * show);
  #include <colorspace_fragment>
}`;

/** A screenshot printed on pleated paper. */
export const sheetVertex = /* glsl */ `
uniform vec2 uCreases[${PLEATS + 1}];
uniform float uTime;
uniform float uAspect;
uniform float uSlack;
varying vec2 vUv;
varying vec3 vTurned;
varying vec3 vWorld;
varying float vAway;
void main() {
  vUv = uv;
  float along = min(uv.x * ${PLEATS}.0, ${PLEATS}.0 - 0.0001);
  int i = int(floor(along));
  vec2 a = uCreases[i];
  vec2 b = uCreases[i + 1];
  vec2 at = mix(a, b, along - float(i));
  float sway = uv.x * 5.0 + uv.y * 2.2 - uTime * 1.1;
  vec3 p = vec3(at.x, position.y / uAspect, at.y + sin(sway) * uSlack);
  vec2 crease = normalize(b - a);
  vTurned = normalize(mat3(modelMatrix) * vec3(-crease.y - cos(sway) * 5.0 * uSlack, -cos(sway) * 2.2 * uSlack, crease.x));
  vec4 view = modelViewMatrix * vec4(p, 1.0);
  vAway = -view.z;
  vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * view;
}`;

export const sheetFragment = /* glsl */ `
uniform sampler2D uPrint;
uniform float uPrinted;
uniform sampler2D uNext; // a picture soaking in over the last one
uniform float uSoak;
uniform float uAspect;
uniform float uCorner;
uniform float uNear;
${LIGHT}
${paper}
varying vec2 vUv;
varying vec3 vTurned;
varying vec3 vWorld;
varying float vAway;
void main() {
  // One corner is turned down.
  vec2 fromCorner = vec2(1.0 - vUv.x, (1.0 - vUv.y) / uAspect);
  float cut = fromCorner.x + fromCorner.y - uCorner;
  if (cut < 0.0) discard;
  vec3 n = normalize(vTurned);
  if (!gl_FrontFacing) n = -n;
  // Shaded by how far it's turned from you, so that flat on, the picture has exactly its own colours.
  float turned = 0.38 + 0.62 * clamp(dot(n, normalize(uEye - vWorld)) * 1.06, 0.0, 1.0);
  vec3 blank = fibres(vec3(0.93, 0.95, 0.97), vUv * vec2(4.0, 4.0 / uAspect));
  vec3 c = blank;
  vec3 print = texture2D(uPrint, vUv).rgb, next = texture2D(uNext, vUv).rgb;
  if (gl_FrontFacing) {
    if (uSoak > 0.0) {
      vec2 from = (vUv - vec2(0.0, 0.35)) * vec2(1.0, 1.0 / uAspect);
      float soaked = uSoak * 1.5 - length(from) - 0.16 * noise(vUv * 9.0) - 0.05 * noise(vUv * 40.0);
      print = mix(print, next, smoothstep(0.0, 0.03, soaked));
      print += vec3(0.25, 0.5, 0.9) * exp(-abs(soaked) * 45.0) * (1.0 - uSoak);
    }
    c = mix(c, print, uPrinted);
  }
  if (max(fromCorner.x, fromCorner.y) < uCorner) c = vec3(0.4, 0.61, 1.0) * (0.8 + 0.2 * smoothstep(0.0, uCorner, cut));
  c *= turned;
  c = mix(waterAt(normalize(vWorld - uEye)), c, exp(-max(0.0, vAway - uNear) * 0.13));
  if (uPlan > 0.0) {
    // Its creases and its outline, with the picture traced faintly.
    vec2 rim = min(vUv, 1.0 - vUv) / fwidth(vUv);
    float line = max(ruled(vUv.x, 1.0 / ${PLEATS}.0), 1.0 - smoothstep(1.0, 2.2, min(rim.x, rim.y)));
    c = planned(c, max(line, dot(c, vec3(0.3, 0.5, 0.2)) * 0.62), max(vAway - 4.0, 0.0));
  }
  // No alpha: the finishing pass leaves a screenshot as it is.
  gl_FragColor = vec4(c, uBare);
  #include <colorspace_fragment>
}`;

/** Pages, envelopes, bells and speech bubbles, going round behind the sheet they came out of. They stay behind it, so none cuts through it or covers the picture. */
export const tokenVertex = /* glsl */ `
attribute vec3 bary;
attribute vec4 seed;
attribute vec3 tint;
uniform float uTime;
uniform vec3 uAt; // middle of the sheet, seen from the camera
uniform vec4 uTurn; // and how it's turned
uniform vec2 uReach; // half its width and height
uniform float uLift; // how far its creases stand out
uniform float uText; // which side the words are on: -1 left, 1 right, 0 underneath
uniform float uOut; // 0 still inside, 1 circling
uniform float uSize;
uniform vec4 uBoat; // the submarine seen from the camera, and how much room it needs
uniform mat4 uFrame;
varying vec3 vWorld;
varying vec3 vBary;
varying vec3 vTint;
${spin}
/** A place on the edge of a box, going round it at an even pace. */
vec2 edge(float k, vec2 h) {
  float s = fract(k) * 4.0 * (h.x + h.y);
  if (s < 2.0 * h.x) return vec2(s - h.x, h.y);
  s -= 2.0 * h.x;
  if (s < 2.0 * h.y) return vec2(h.x, h.y - s);
  s -= 2.0 * h.y;
  if (s < 2.0 * h.x) return vec2(h.x - s, -h.y);
  return vec2(-h.x, s - 2.0 * h.x - h.y);
}
void main() {
  float mine = clamp(uOut * 1.9 - abs(seed.w) * 0.9, 0.0, 1.0);
  mine = mine * mine * (3.0 - 2.0 * mine);
  // They keep to the edges, so the picture stays readable. Averaging a few steps rounds the corners.
  // Some drift further out than others and a little slower, so that they never stand round it like a frame.
  float far = fract(seed.x * 13.7 + seed.y * 5.3);
  float at = seed.x + 0.06 * sin(seed.x * 50.0 + uTime * 0.11) + uTime * 0.022 - (1.0 - mine) * 0.4;
  vec2 ring = vec2(0.0);
  for (int i = -2; i <= 2; i++) ring += edge(at + float(i) * 0.022, uReach + vec2(0.24 + 0.72 * far * far)) * 0.2;
  // Give the words room.
  if (ring.x * uText > 0.0) ring.x *= 0.86;
  if (uText == 0.0 && ring.y < 0.0) ring.y *= 0.8;
  float lift = uLift + uSize * 1.45 + sin(uTime * 0.8 + seed.x * 40.0) * 0.05;
  vec3 place = vec3(ring * mine, -lift * smoothstep(0.0, 0.25, mine));
  place += 2.0 * cross(uTurn.xyz, cross(uTurn.xyz, place) + uTurn.w * place);
  vec3 p = spin(position, normalize(vec3(seed.z, 1.0, seed.y * 0.6)), sin(uTime * 0.7 + seed.x * 30.0) * 0.75 + (1.0 - mine) * 9.0);
  p = spin(p, vec3(0.0, 0.0, 1.0), seed.z * 0.5 + sin(uTime * 0.9 + seed.y * 20.0) * 0.16);
  // Flow round the submarine, never through it.
  vec3 middle = uAt + place;
  vec3 off = middle - uBoat.xyz;
  float gap = max(length(off), 0.001);
  middle += off / gap * (pow(gap * gap * gap + uBoat.w * uBoat.w * uBoat.w, 1.0 / 3.0) - gap) * mine;
  vec3 view = middle + p * uSize * (0.6 + 0.65 * fract(seed.x * 7.3 + seed.z)) * smoothstep(0.12, 0.6, mine);
  vWorld = (uFrame * vec4(view, 1.0)).xyz;
  vBary = bary;
  vTint = tint;
  gl_Position = projectionMatrix * vec4(view, 1.0);
}`;

export const tokenFragment = /* glsl */ `
varying vec3 vWorld;
varying vec3 vBary;
varying vec3 vTint;
${LIGHT}
${paper}
void main() {
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(n, uEye - vWorld) < 0.0) n = -n;
  vec3 e = smoothstep(vec3(0.0), fwidth(vBary) * 1.4, vBary);
  vec3 sheet = fibres(vTint, vBary.xy * 0.9 + vBary.z * 0.3);
  vec3 c = held(sheet * (1.0 + 0.18 * (1.0 - min(min(e.x, e.y), e.z))), n, 1.0, 0.45, vWorld);
  vec3 look = vWorld - uEye;
  c = mix(c, waterAt(normalize(look)), (1.0 - exp(-max(length(look) - 5.0, 0.0) * 0.12)) * 0.8);
  gl_FragColor = vec4(planned(calmed(c, normalize(look)), edges(vBary), length(look)), 1.0);
  #include <colorspace_fragment>
}`;

/** A handful of bubbles let go at one point. */
export const puffVertex = /* glsl */ `
attribute float size;
uniform vec4 uPuff; // where, and how long ago
uniform float uPixels;
varying float vShow;
varying float vRound;
void main() {
  float t = uPuff.w;
  vec3 dir = position * 2.0 - 1.0;
  vec3 world = uPuff.xyz + dir * (1.0 - exp(-t * 3.0)) * 0.6 + vec3(sin(t * 5.0 + position.x * 20.0) * 0.08, t * (0.45 + size * 0.9), 0.0);
  vec4 view = viewMatrix * vec4(world, 1.0);
  vShow = (1.0 - smoothstep(1.2, 2.6, t)) * 1.7;
  vRound = 1.0;
  gl_Position = projectionMatrix * view;
  gl_PointSize = uPixels * (0.05 + size * 0.13) / max(-view.z, 0.4);
}`;
