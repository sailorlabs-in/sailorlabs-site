/**
 * Bodies for everything that lives here, as loose triangles (nine numbers each).
 * Animals face +x with their back toward +y. Plants stand on y = 0.
 */
type Point = [x: number, y: number, z: number];
type Face = [Point, Point, Point];
/** One slice through a body: place along it, height above and below the middle line, half width, and lift. */
type Slice = [x: number, up: number, down: number, half: number, lift?: number];
/** One station along a fin or wing: leading edge, trailing edge, half thickness, and optional lift curve. */
type Station = [lx: number, ly: number, lz: number, tx: number, ty: number, tz: number, thick: number, camber?: number];
type ShapeFn = (angle: number, x: number, y: number, z: number, t: number) => Point;

const { sin, cos, sqrt, abs, max, min, PI } = Math;
const TURN = PI * 2;

const soup = (faces: Face[]) => new Float32Array(faces.flat(2));

const clamp = (v: number, lo: number, hi: number) => max(lo, min(hi, v));

const norm3 = (v: Point): Point => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

const cross3 = (a: Point, b: Point): Point => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const dot3 = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Catmull-Rom value between b and c, given neighbours a and d. */
const catmull = (a: number, b: number, c: number, d: number, t: number) => {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
};

/** Smoothly adds extra slices between every two, keeping radii from turning inside out. */
function smoothSlices(slices: Slice[], steps = 2): Slice[] {
  const all = slices.map(([x, up, down, half, lift = 0]): [number, number, number, number, number] => [x, up, down, half, lift]);
  const out: Slice[] = [];
  for (let i = 0; i + 1 < all.length; i++) {
    const [a, b, c, d] = [all[max(0, i - 1)], all[i], all[i + 1], all[min(all.length - 1, i + 2)]];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push(
        b.map((v, k) => {
          if (k === 0) return v + (c[0] - v) * t;
          const curve = catmull(a[k], v, c[k], d[k], t);
          if (k === 4) return curve;
          // Keep thickness positive and prevent wild overshoot on steep transitions like noses.
          return max(0.004, clamp(curve, min(v, c[k]) * 0.9, max(v, c[k]) * 1.12));
        }) as unknown as Slice,
      );
    }
  }
  out.push(all[all.length - 1] as unknown as Slice);
  return out;
}

/** Smoothly subdivides fin stations along the span. */
function smoothStations(stations: Station[], steps = 2): Station[] {
  if (steps <= 1 || stations.length < 2) return stations;
  const out: Station[] = [];
  for (let i = 0; i + 1 < stations.length; i++) {
    const [a, b, c, d] = [stations[max(0, i - 1)], stations[i], stations[i + 1], stations[min(stations.length - 1, i + 2)]];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const interp = b.map((v, k) => {
        const ca = a[k] ?? 0;
        const cb = v ?? 0;
        const cc = c[k] ?? 0;
        const cd = d[k] ?? 0;
        const val = catmull(ca, cb, cc, cd, t);
        return k === 6 ? max(0.001, val) : val;
      });
      out.push(interp as Station);
    }
  }
  out.push(stations[stations.length - 1]);
  return out;
}

/** Stretches a closed skin over smooth slices from nose to tail, with optional sculpting. */
function loft(slices: Slice[], sides = 24, steps = 2, shape?: ShapeFn): Face[] {
  const dense = smoothSlices(slices, steps);
  const xMin = dense[0][0];
  const xMax = dense[dense.length - 1][0];
  const span = xMax - xMin || 1;
  const rings = dense.map(([x, up, down, half, lift = 0]) => {
    const t = (x - xMin) / span;
    return Array.from({ length: sides }, (_, i): Point => {
      const a = (i / sides) * TURN;
      const c = cos(a);
      const y = lift + c * (c > 0 ? up : down);
      const z = sin(a) * half;
      return shape ? shape(a, x, y, z, t) : [x, y, z];
    });
  });
  const faces: Face[] = [];
  for (let r = 0; r + 1 < rings.length; r++) {
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      faces.push([rings[r][i], rings[r][j], rings[r + 1][i]], [rings[r][j], rings[r + 1][j], rings[r + 1][i]]);
    }
  }
  // Close both ends so the nose and tail never show holes head-on.
  const cap = (ring: Point[], flip: boolean) => {
    const center: Point = [
      ring.reduce((s, p) => s + p[0], 0) / sides,
      ring.reduce((s, p) => s + p[1], 0) / sides,
      ring.reduce((s, p) => s + p[2], 0) / sides,
    ];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      faces.push(flip ? [center, ring[j], ring[i]] : [center, ring[i], ring[j]]);
    }
  };
  cap(rings[0], true);
  cap(rings[rings.length - 1], false);
  return faces;
}

/** Normalized NACA-inspired foil thickness, 0 at leading edge, peak 1 near 30% chord, sharp trailing edge. */
const foil = (u: number) =>
  max(0, (0.2969 * sqrt(max(0, u)) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1015 * u * u * u * u) / 0.1001);

/**
 * Builds a true 3D airfoil fin or wing across span stations.
 * Rounded leading edge, tapered sharp trailing edge, smooth thickness all around.
 */
function blade(raw: Station[], chordSegs = 5, spanSteps = 1): Face[] {
  const stations = smoothStations(raw, spanSteps);
  const count = stations.length;
  const ringLen = chordSegs * 2;
  let prevN: Point | null = null;
  const rings: Point[][] = [];

  for (let i = 0; i < count; i++) {
    const [lx, ly, lz, tx, ty, tz, thick, camber = 0] = stations[i];
    const chord: Point = [tx - lx, ty - ly, tz - lz];
    const prevS = stations[max(0, i - 1)];
    const nextS = stations[min(count - 1, i + 1)];
    // Use midpoint span tangent so curved flukes and dorsal fins keep steady thickness orientation.
    const spanV: Point = [
      (nextS[0] + nextS[3] - prevS[0] - prevS[3]) * 0.5,
      (nextS[1] + nextS[4] - prevS[1] - prevS[4]) * 0.5,
      (nextS[2] + nextS[5] - prevS[2] - prevS[5]) * 0.5,
    ];
    let n = norm3(cross3(chord, spanV));
    if (prevN && dot3(n, prevN) < 0) n = [-n[0], -n[1], -n[2]];
    prevN = n;

    const ring: Point[] = [];
    // Upper surface: leading (u = 0) to trailing (u = 1), cosine-spaced for a smooth nose.
    for (let j = 0; j < chordSegs; j++) {
      const u = (1 - cos((j / chordSegs) * PI)) * 0.5;
      const th = thick * foil(u);
      const cb = camber * sin(u * PI);
      ring.push([
        lx + chord[0] * u + n[0] * (th + cb),
        ly + chord[1] * u + n[1] * (th + cb),
        lz + chord[2] * u + n[2] * (th + cb),
      ]);
    }
    // Lower surface: trailing (u = 1) back to leading (u = 0).
    for (let j = chordSegs; j > 0; j--) {
      const u = (1 - cos((j / chordSegs) * PI)) * 0.5;
      const th = thick * foil(u);
      const cb = camber * sin(u * PI);
      ring.push([
        lx + chord[0] * u - n[0] * (th - cb),
        ly + chord[1] * u - n[1] * (th - cb),
        lz + chord[2] * u - n[2] * (th - cb),
      ]);
    }
    rings.push(ring);
  }

  const faces: Face[] = [];
  for (let r = 0; r + 1 < rings.length; r++) {
    for (let i = 0; i < ringLen; i++) {
      const j = (i + 1) % ringLen;
      faces.push([rings[r][i], rings[r][j], rings[r + 1][i]], [rings[r][j], rings[r + 1][j], rings[r + 1][i]]);
    }
  }
  const tip = rings[rings.length - 1];
  const tipC: Point = [
    tip.reduce((s, p) => s + p[0], 0) / ringLen,
    tip.reduce((s, p) => s + p[1], 0) / ringLen,
    tip.reduce((s, p) => s + p[2], 0) / ringLen,
  ];
  for (let i = 0; i < ringLen; i++) {
    const j = (i + 1) % ringLen;
    faces.push([tipC, tip[i], tip[j]]);
  }
  return faces;
}

/** A matched left and right fin or wing, mirrored across z = 0 with outward winding. */
function bladePair(raw: Station[], chordSegs = 5, spanSteps = 1): Face[] {
  const right = blade(raw, chordSegs, spanSteps);
  const left = right.map(([a, b, c]): Face => [
    [a[0], a[1], -a[2]],
    [c[0], c[1], -c[2]],
    [b[0], b[1], -b[2]],
  ]);
  return [...right, ...left];
}

/** A curved circular or elliptical tube with smooth non-twisting rings. */
function tube(path: Point[], radii: [wide: number, deep: number][], sides = 10, capStart = true, capEnd = true): Face[] {
  let prevSide: Point | null = null;
  const rings = path.map((p, i) => {
    const a = path[max(0, i - 1)];
    const b = path[min(path.length - 1, i + 1)];
    const along = norm3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    let side = prevSide
      ? norm3([
          prevSide[0] - along[0] * dot3(prevSide, along),
          prevSide[1] - along[1] * dot3(prevSide, along),
          prevSide[2] - along[2] * dot3(prevSide, along),
        ])
      : norm3(cross3(along, abs(along[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0]));
    if (Math.hypot(side[0], side[1], side[2]) < 1e-4) {
      side = norm3(cross3(along, abs(along[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0]));
    }
    prevSide = side;
    const up = cross3(side, along);
    const [rw, rd] = radii[i];
    return Array.from({ length: sides }, (_, k): Point => {
      const ang = (k / sides) * TURN;
      const w = cos(ang) * rw;
      const d = sin(ang) * rd;
      return [p[0] + side[0] * w + up[0] * d, p[1] + side[1] * w + up[1] * d, p[2] + side[2] * w + up[2] * d];
    });
  });

  const faces: Face[] = [];
  for (let r = 0; r + 1 < rings.length; r++) {
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      faces.push([rings[r][i], rings[r][j], rings[r + 1][i]], [rings[r][j], rings[r + 1][j], rings[r + 1][i]]);
    }
  }
  if (capStart) {
    for (let i = 0; i < sides; i++) faces.push([path[0], rings[0][(i + 1) % sides], rings[0][i]]);
  }
  if (capEnd) {
    const last = rings.length - 1;
    for (let i = 0; i < sides; i++) faces.push([path[last], rings[last][i], rings[last][(i + 1) % sides]]);
  }
  return faces;
}

const gauss = (x: number, mu: number, w: number) => Math.exp(-(((x - mu) / w) ** 2));

export const reefFish = () =>
  soup([
    ...loft(
      [
        [1.0, 0.028, 0.028, 0.026, -0.01],
        [0.88, 0.14, 0.12, 0.095, 0.01],
        [0.64, 0.34, 0.28, 0.175],
        [0.32, 0.48, 0.41, 0.218],
        [-0.04, 0.49, 0.43, 0.212],
        [-0.38, 0.34, 0.31, 0.14],
        [-0.64, 0.15, 0.14, 0.06],
        [-0.8, 0.115, 0.11, 0.032],
      ],
      18,
      2,
      (a, x, y, z) => {
        // Subtle fuller dorsal back and gently pinched snout lip.
        const mouth = x > 0.92 && y < 0.01 && y > -0.05 ? -0.018 * abs(sin(a)) : 0;
        return [x + mouth, y, z * (cos(a) < -0.5 ? 0.9 : 1)];
      },
    ),
    // Forked rounded caudal tail, kept thin so the shader still draws fin rays.
    ...blade(
      [
        [-0.74, 0.1, 0, -0.74, -0.01, 0, 0.014],
        [-0.92, 0.24, 0, -0.92, 0.02, 0, 0.011],
        [-1.12, 0.39, 0, -1.08, 0.06, 0, 0.007],
        [-1.26, 0.44, 0, -1.2, 0.22, 0, 0.004],
      ],
      3,
      2,
    ),
    ...blade(
      [
        [-0.74, -0.1, 0, -0.74, 0.01, 0, 0.014],
        [-0.92, -0.24, 0, -0.92, -0.02, 0, 0.011],
        [-1.12, -0.39, 0, -1.08, -0.06, 0, 0.007],
        [-1.26, -0.44, 0, -1.2, -0.22, 0, 0.004],
      ],
      3,
      2,
    ),
    // Continuous reef-fish dorsal fin and rounded anal fin.
    ...blade(
      [
        [0.4, 0.4, 0, -0.58, 0.14, 0, 0.013],
        [0.2, 0.64, 0, -0.6, 0.34, 0, 0.01],
        [-0.12, 0.72, 0, -0.58, 0.48, 0, 0.006],
        [-0.44, 0.66, 0, -0.62, 0.52, 0, 0.004],
      ],
      3,
      2,
    ),
    ...blade(
      [
        [-0.02, -0.38, 0, -0.58, -0.14, 0, 0.012],
        [-0.18, -0.58, 0, -0.54, -0.38, 0, 0.008],
        [-0.38, -0.66, 0, -0.56, -0.52, 0, 0.004],
      ],
      3,
      1,
    ),
    ...bladePair(
      [
        [0.26, -0.05, 0.19, 0.04, -0.02, 0.19, 0.012],
        [0.12, -0.12, 0.34, -0.08, -0.08, 0.33, 0.008],
        [-0.08, -0.24, 0.47, -0.22, -0.14, 0.42, 0.004],
      ],
      3,
      2,
    ),
  ]);

export const angelFish = () =>
  soup([
    ...loft(
      [
        [0.86, 0.025, 0.025, 0.024, -0.01],
        [0.72, 0.14, 0.12, 0.068, 0.01],
        [0.48, 0.44, 0.42, 0.115],
        [0.16, 0.74, 0.72, 0.132],
        [-0.18, 0.72, 0.7, 0.118],
        [-0.48, 0.38, 0.37, 0.066],
        [-0.68, 0.15, 0.15, 0.03],
        [-0.78, 0.12, 0.12, 0.02],
      ],
      18,
      2,
    ),
    // Swept dorsal and anal banner fins.
    ...blade(
      [
        [0.14, 0.68, 0, -0.34, 0.48, 0, 0.012],
        [-0.12, 1.06, 0, -0.48, 0.86, 0, 0.009],
        [-0.4, 1.46, 0, -0.6, 1.18, 0, 0.005],
        [-0.62, 1.72, 0, -0.7, 1.56, 0, 0.003],
      ],
      3,
      2,
    ),
    ...blade(
      [
        [0.14, -0.66, 0, -0.34, -0.46, 0, 0.012],
        [-0.12, -1.04, 0, -0.48, -0.84, 0, 0.009],
        [-0.4, -1.44, 0, -0.6, -1.16, 0, 0.005],
        [-0.62, -1.7, 0, -0.7, -1.54, 0, 0.003],
      ],
      3,
      2,
    ),
    // Fanned veil tail.
    ...blade(
      [
        [-0.74, 0.12, 0, -0.74, -0.01, 0, 0.011],
        [-0.96, 0.28, 0, -0.96, 0.0, 0, 0.007],
        [-1.22, 0.42, 0, -1.14, 0.16, 0, 0.004],
      ],
      3,
      2,
    ),
    ...blade(
      [
        [-0.74, -0.12, 0, -0.74, 0.01, 0, 0.011],
        [-0.96, -0.28, 0, -0.96, 0.0, 0, 0.007],
        [-1.22, -0.42, 0, -1.14, -0.16, 0, 0.004],
      ],
      3,
      2,
    ),
    // Slender ventral feelers and delicate pectoral fins.
    ...bladePair(
      [
        [0.32, -0.46, 0.06, 0.2, -0.48, 0.06, 0.008],
        [0.16, -0.92, 0.12, 0.08, -0.94, 0.12, 0.005],
        [-0.06, -1.42, 0.16, -0.1, -1.4, 0.16, 0.003],
      ],
      2,
      2,
    ),
    ...bladePair(
      [
        [0.24, -0.06, 0.11, 0.06, -0.04, 0.11, 0.008],
        [0.06, -0.16, 0.26, -0.12, -0.1, 0.24, 0.004],
      ],
      2,
      1,
    ),
  ]);

export const mackerel = () =>
  soup([
    ...loft(
      [
        [1.26, 0.022, 0.02, 0.02],
        [1.0, 0.13, 0.12, 0.086],
        [0.62, 0.22, 0.2, 0.132],
        [0.16, 0.23, 0.215, 0.138],
        [-0.3, 0.18, 0.17, 0.105],
        [-0.68, 0.095, 0.09, 0.052],
        [-0.96, 0.046, 0.044, 0.026],
      ],
      14,
      2,
    ),
    // Deeply forked mackerel crescent tail.
    ...blade(
      [
        [-0.9, 0.05, 0, -0.92, -0.01, 0, 0.011],
        [-1.12, 0.2, 0, -1.06, 0.05, 0, 0.007],
        [-1.36, 0.37, 0, -1.26, 0.22, 0, 0.004],
      ],
      3,
      1,
    ),
    ...blade(
      [
        [-0.9, -0.05, 0, -0.92, 0.01, 0, 0.011],
        [-1.12, -0.2, 0, -1.06, -0.05, 0, 0.007],
        [-1.36, -0.37, 0, -1.26, -0.22, 0, 0.004],
      ],
      3,
      1,
    ),
    ...blade(
      [
        [0.32, 0.2, 0, -0.1, 0.19, 0, 0.009],
        [0.1, 0.39, 0, -0.16, 0.32, 0, 0.004],
      ],
      2,
      1,
    ),
    ...blade(
      [
        [-0.36, 0.15, 0, -0.64, 0.09, 0, 0.008],
        [-0.52, 0.28, 0, -0.68, 0.22, 0, 0.004],
      ],
      2,
      1,
    ),
    ...blade(
      [
        [-0.36, -0.14, 0, -0.64, -0.08, 0, 0.008],
        [-0.52, -0.27, 0, -0.68, -0.21, 0, 0.004],
      ],
      2,
      1,
    ),
    ...bladePair(
      [
        [0.54, -0.05, 0.11, 0.38, -0.05, 0.11, 0.008],
        [0.28, -0.1, 0.24, 0.2, -0.08, 0.22, 0.004],
      ],
      2,
      1,
    ),
  ]);

export const shark = () =>
  soup([
    ...loft(
      [
        [2.24, 0.025, 0.022, 0.045, 0.06],
        [2.02, 0.15, 0.085, 0.18, 0.04],
        [1.68, 0.28, 0.17, 0.29, 0.02],
        [1.22, 0.38, 0.29, 0.35],
        [0.64, 0.46, 0.36, 0.385],
        [0.0, 0.43, 0.35, 0.355],
        [-0.65, 0.31, 0.25, 0.245, 0.01],
        [-1.28, 0.17, 0.14, 0.125, 0.03],
        [-1.72, 0.095, 0.085, 0.075, 0.05],
        [-1.98, 0.078, 0.072, 0.052, 0.065],
      ],
      28,
      2,
      (a, x, y, z) => {
        const belly = cos(a) < 0 ? 1 : 0;
        // Underslung crescent jaw just behind the overhanging snout.
        const mouth = gauss(x, 1.72, 0.18) * belly * smoothstep(-0.3, -0.78, cos(a));
        // Five recessed gill slits on each flank behind the head.
        let gill = 0;
        if (x > 0.78 && x < 1.26 && abs(cos(a)) < 0.58) {
          const wave = cos((x - 0.82) * 60);
          gill = max(0, wave - 0.65) * 0.07 * gauss(x, 1.02, 0.22);
        }
        // Subtle lateral caudal keels strengthening the tail stock.
        const keel = gauss(x, -1.6, 0.32) * Math.pow(abs(sin(a)), 6) * 0.048;
        const back = cos(a) > 0 ? Math.pow(cos(a), 6) * 0.02 * gauss(x, 0.45, 0.9) : 0;
        return [x, y + back + mouth * 0.08, z * (1 - gill) + Math.sign(z || 1) * keel];
      },
    ),
    // Tall swept falcate first dorsal fin with free rear tip.
    ...blade(
      [
        [0.68, 0.39, 0, -0.18, 0.35, 0, 0.058],
        [0.42, 0.62, 0, -0.08, 0.58, 0, 0.042],
        [0.2, 0.86, 0, -0.08, 0.8, 0, 0.028],
        [0.02, 1.06, 0, -0.14, 0.98, 0, 0.016],
        [-0.08, 1.12, 0, -0.16, 1.05, 0, 0.008],
      ],
      5,
      2,
    ),
    // Second dorsal fin and matching anal fin near the peduncle.
    ...blade(
      [
        [-1.08, 0.19, 0, -1.42, 0.14, 0, 0.024],
        [-1.24, 0.33, 0, -1.44, 0.26, 0, 0.013],
        [-1.38, 0.41, 0, -1.48, 0.35, 0, 0.006],
      ],
      4,
      2,
    ),
    ...blade(
      [
        [-1.12, -0.14, 0, -1.42, -0.11, 0, 0.02],
        [-1.28, -0.27, 0, -1.44, -0.21, 0, 0.011],
        [-1.4, -0.34, 0, -1.48, -0.29, 0, 0.005],
      ],
      4,
      1,
    ),
    // Broad curved hydrofoil pectoral fins angled slightly downward.
    ...bladePair(
      [
        [0.98, -0.14, 0.28, 0.36, -0.15, 0.29, 0.048, -0.01],
        [0.64, -0.22, 0.62, 0.22, -0.21, 0.56, 0.034, -0.01],
        [0.32, -0.3, 0.94, 0.06, -0.28, 0.84, 0.022],
        [0.02, -0.38, 1.24, -0.12, -0.35, 1.12, 0.011],
        [-0.08, -0.4, 1.32, -0.14, -0.38, 1.24, 0.005],
      ],
      5,
      2,
    ),
    // Pelvic fins behind the belly.
    ...bladePair(
      [
        [-0.58, -0.2, 0.14, -0.92, -0.16, 0.12, 0.024],
        [-0.82, -0.3, 0.34, -1.04, -0.26, 0.28, 0.013],
        [-1.02, -0.37, 0.48, -1.14, -0.33, 0.42, 0.006],
      ],
      4,
      2,
    ),
    // Heterocercal crescent tail: tall upper lobe with subterminal notch and sturdy lower lobe.
    ...blade(
      [
        [-1.82, 0.12, 0, -1.94, -0.02, 0, 0.044],
        [-2.06, 0.4, 0, -2.1, 0.2, 0, 0.032],
        [-2.3, 0.7, 0, -2.28, 0.46, 0, 0.022],
        [-2.52, 0.96, 0, -2.44, 0.76, 0, 0.013],
        [-2.68, 1.1, 0, -2.6, 0.98, 0, 0.006],
      ],
      4,
      2,
    ),
    ...blade(
      [
        [-1.86, 0.02, 0, -1.98, -0.02, 0, 0.038],
        [-2.1, -0.24, 0, -2.12, -0.12, 0, 0.026],
        [-2.32, -0.5, 0, -2.26, -0.34, 0, 0.014],
        [-2.42, -0.62, 0, -2.36, -0.52, 0, 0.006],
      ],
      4,
      2,
    ),
  ]);

const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const whale = () =>
  soup([
    ...loft(
      [
        [2.72, 0.11, 0.16, 0.15, -0.06],
        [2.5, 0.24, 0.34, 0.36, -0.04],
        [2.16, 0.39, 0.5, 0.51, -0.02],
        [1.72, 0.52, 0.68, 0.62, -0.01],
        [1.18, 0.61, 0.76, 0.69],
        [0.52, 0.64, 0.72, 0.67],
        [-0.24, 0.56, 0.55, 0.55, 0.02],
        [-1.02, 0.39, 0.34, 0.35, 0.07],
        [-1.76, 0.23, 0.2, 0.19, 0.13],
        [-2.28, 0.14, 0.12, 0.11, 0.18],
        [-2.62, 0.085, 0.08, 0.065, 0.21],
      ],
      32,
      2,
      (a, x, y, z) => {
        const up = cos(a);
        // Broad flattened rostrum on top of the head, plus subtle blowhole bump.
        const rostrum = gauss(x, 2.05, 0.55) * max(0, up) ** 1.5;
        const blowhole = gauss(x, 1.48, 0.22) * max(0, up) ** 4 * 0.075;
        // Full U-shaped rorqual throat pouch underneath the jaws.
        const throat = gauss(x, 1.35, 0.75) * max(0, -up) ** 1.6 * 0.065;
        // Slight mouth crease curving back along the jaw flank.
        const jawY = -0.05 - 0.14 * smoothstep(2.55, 1.35, x);
        const mouth = x > 1.2 && x < 2.65 ? gauss(y, jawY, 0.055) * abs(sin(a)) * 0.055 : 0;
        // Small tubercle bumps across the tip of the snout.
        const bumps = x > 1.75 && up > 0.2 ? max(0, sin(x * 16) * cos(a * 6)) * 0.022 : 0;
        // Slight dorsal ridge running toward the tail flukes.
        const ridge = gauss(x, -1.65, 0.65) * max(0, up) ** 5 * 0.065;
        return [x, y - rostrum * 0.07 + blowhole - throat + bumps + ridge, z * (1 - mouth)];
      },
    ),
    // Wide crescent tail flukes with scalloped trailing edge and median notch.
    ...bladePair(
      [
        [-2.42, 0.22, 0.03, -2.76, 0.23, 0.05, 0.048],
        [-2.58, 0.23, 0.34, -2.86, 0.24, 0.32, 0.038],
        [-2.82, 0.25, 0.72, -3.02, 0.26, 0.66, 0.026],
        [-3.1, 0.28, 1.08, -3.22, 0.29, 0.98, 0.015],
        [-3.32, 0.3, 1.28, -3.38, 0.31, 1.2, 0.006],
      ],
      5,
      2,
    ),
    // Long graceful humpback-style swept pectoral flippers with subtle leading-edge scallops.
    ...bladePair(
      [
        [1.42, -0.34, 0.5, 0.92, -0.4, 0.5, 0.082, -0.02],
        [1.14, -0.5, 0.86, 0.72, -0.54, 0.8, 0.064, -0.02],
        [0.84, -0.68, 1.24, 0.48, -0.7, 1.14, 0.046, -0.015],
        [0.5, -0.86, 1.62, 0.24, -0.86, 1.5, 0.03],
        [0.24, -0.98, 1.9, 0.06, -0.96, 1.78, 0.016],
        [0.12, -1.02, 2.02, 0.0, -1.01, 1.94, 0.007],
      ],
      5,
      2,
    ),
    // Characteristic low curved dorsal fin rising from a fleshy ridge.
    ...blade(
      [
        [-0.76, 0.43, 0, -1.42, 0.31, 0, 0.056],
        [-1.02, 0.56, 0, -1.46, 0.44, 0, 0.038],
        [-1.28, 0.69, 0, -1.5, 0.58, 0, 0.02],
        [-1.44, 0.74, 0, -1.54, 0.68, 0, 0.008],
      ],
      4,
      2,
    ),
  ]);

export const dolphin = () =>
  soup([
    ...loft(
      [
        [1.52, 0.036, 0.034, 0.04, -0.09],
        [1.36, 0.056, 0.052, 0.066, -0.08],
        [1.2, 0.072, 0.068, 0.084, -0.07],
        // Distinct pinch and steep rise into the bulbous dolphin melon.
        [1.1, 0.175, 0.115, 0.145, -0.04],
        [0.92, 0.285, 0.2, 0.228, -0.01],
        [0.62, 0.34, 0.275, 0.275],
        [0.2, 0.35, 0.29, 0.285],
        [-0.26, 0.29, 0.245, 0.235],
        [-0.74, 0.175, 0.155, 0.138, 0.01],
        [-1.12, 0.088, 0.082, 0.066, 0.02],
        [-1.34, 0.056, 0.052, 0.046, 0.02],
      ],
      24,
      2,
      (a, x, y, z) => {
        // Subtle smile line along the rostrum.
        const smile = x > 1.0 && x < 1.48 ? gauss(y, -0.075, 0.02) * abs(sin(a)) * 0.06 : 0;
        return [x, y, z * (1 - smile)];
      },
    ),
    // Iconic falcate dorsal fin.
    ...blade(
      [
        [0.26, 0.31, 0, -0.26, 0.26, 0, 0.04],
        [0.04, 0.48, 0, -0.28, 0.43, 0, 0.027],
        [-0.16, 0.65, 0, -0.34, 0.59, 0, 0.015],
        [-0.28, 0.72, 0, -0.37, 0.67, 0, 0.007],
      ],
      4,
      2,
    ),
    // Sickle-shaped pectoral flippers.
    ...bladePair(
      [
        [0.66, -0.14, 0.21, 0.36, -0.15, 0.22, 0.032],
        [0.44, -0.26, 0.4, 0.22, -0.25, 0.36, 0.021],
        [0.22, -0.39, 0.58, 0.08, -0.36, 0.52, 0.012],
        [0.08, -0.45, 0.66, 0.02, -0.43, 0.62, 0.005],
      ],
      4,
      2,
    ),
    // Swept crescent tail flukes meeting at a central notch.
    ...bladePair(
      [
        [-1.22, 0.02, 0.015, -1.44, 0.02, 0.025, 0.026],
        [-1.38, 0.02, 0.2, -1.52, 0.02, 0.18, 0.019],
        [-1.58, 0.03, 0.42, -1.66, 0.03, 0.36, 0.012],
        [-1.76, 0.04, 0.56, -1.8, 0.04, 0.5, 0.005],
      ],
      4,
      2,
    ),
  ]);

export const turtle = () =>
  soup([
    // Heart-shaped domed carapace with flared marginal rim and flat plastron belly.
    ...loft(
      [
        [0.84, 0.055, 0.035, 0.18, -0.02],
        [0.68, 0.2, 0.09, 0.44, -0.01],
        [0.42, 0.34, 0.13, 0.59],
        [0.08, 0.4, 0.145, 0.64],
        [-0.28, 0.35, 0.13, 0.58],
        [-0.6, 0.21, 0.085, 0.39],
        [-0.82, 0.08, 0.04, 0.16],
        [-0.92, 0.028, 0.022, 0.055],
      ],
      32,
      2,
      (a, x, y, z, t) => {
        const up = cos(a);
        const side = abs(sin(a));
        // Flared rim lip around the equator where carapace meets plastron.
        const rim = gauss(up, -0.06, 0.2) * (1 - 0.5 * gauss(t, 0, 0.12));
        // Gentle central dorsal keel along the carapace spine.
        const keel = up > 0.35 ? Math.pow(up, 5) * 0.045 * sin(t * PI) : 0;
        // Flat belly plate underneath.
        const flat = up < -0.25 ? (y + 0.12) * 0.22 : 0;
        return [x, y + keel - flat + rim * 0.012, z * (1 + rim * 0.085 * side)];
      },
    ),
    // Muscular neck swelling into a rounded head with a gentle hooked beak.
    ...loft(
      [
        [0.66, 0.085, 0.08, 0.095, 0.01],
        [0.86, 0.105, 0.092, 0.105, 0.02],
        [1.04, 0.135, 0.105, 0.125, 0.035],
        [1.2, 0.125, 0.092, 0.108, 0.04],
        [1.3, 0.068, 0.052, 0.058, 0.03],
        [1.34, 0.026, 0.026, 0.024, 0.018],
      ],
      20,
      2,
      (a, x, y, z) => {
        const brow = gauss(x, 1.16, 0.07) * max(0, cos(a)) ** 2 * 0.024;
        return [x, y + brow, z];
      },
    ),
    // Small stubby tail tucked under the rear rim.
    ...loft(
      [
        [-0.78, 0.035, 0.035, 0.05, -0.02],
        [-0.98, 0.022, 0.022, 0.025, -0.03],
        [-1.08, 0.012, 0.012, 0.012, -0.035],
      ],
      10,
      1,
    ),
    // Long swept paddle-like front flippers with hydrofoil curve for fluid flapping.
    ...bladePair(
      [
        [0.54, 0.0, 0.36, 0.18, 0.0, 0.38, 0.068],
        [0.48, 0.0, 0.68, 0.12, 0.0, 0.68, 0.05],
        [0.36, -0.01, 1.0, 0.04, -0.01, 0.94, 0.034],
        [0.18, -0.02, 1.3, -0.08, -0.02, 1.2, 0.02],
        [-0.02, -0.02, 1.5, -0.18, -0.02, 1.4, 0.01],
        [-0.14, -0.02, 1.56, -0.22, -0.02, 1.49, 0.005],
      ],
      5,
      2,
    ),
    // Broad rounded hind flippers.
    ...bladePair(
      [
        [-0.5, -0.01, 0.24, -0.78, -0.01, 0.2, 0.042],
        [-0.7, -0.02, 0.48, -0.96, -0.02, 0.38, 0.028],
        [-0.92, -0.02, 0.68, -1.1, -0.02, 0.56, 0.015],
        [-1.06, -0.02, 0.74, -1.14, -0.02, 0.65, 0.006],
      ],
      4,
      2,
    ),
  ]);

export const manta = () =>
  soup([
    // Sculpted flat-bellied central disc with subtle gill/cranial swellings.
    ...loft(
      [
        [0.74, 0.045, 0.032, 0.22, 0.01],
        [0.52, 0.12, 0.085, 0.34],
        [0.18, 0.17, 0.11, 0.38],
        [-0.22, 0.15, 0.095, 0.32],
        [-0.58, 0.075, 0.055, 0.16],
        [-0.8, 0.032, 0.028, 0.055],
      ],
      24,
      2,
      (a, x, y, z) => {
        const up = cos(a);
        const flat = up < 0 ? y * 0.16 : 0;
        return [x, y - flat, z];
      },
    ),
    // Swept arched pectoral wings with rich spanwise resolution so FLAP ripples smoothly.
    ...bladePair(
      [
        [0.64, 0.01, 0.2, -0.6, 0.01, 0.18, 0.085, 0.015],
        [0.5, 0.015, 0.5, -0.5, 0.015, 0.48, 0.068, 0.014],
        [0.32, 0.02, 0.86, -0.4, 0.02, 0.82, 0.05, 0.01],
        [0.14, 0.025, 1.24, -0.32, 0.02, 1.16, 0.034, 0.008],
        [-0.04, 0.03, 1.56, -0.26, 0.025, 1.48, 0.02],
        [-0.18, 0.03, 1.78, -0.3, 0.03, 1.7, 0.01],
        [-0.26, 0.03, 1.88, -0.34, 0.03, 1.82, 0.005],
      ],
      5,
      3,
    ),
    // Curved cephalic feeding lobes (horns) flanking the wide front mouth.
    ...bladePair(
      [
        [0.64, 0.0, 0.18, 0.58, -0.02, 0.34, 0.028],
        [0.84, -0.02, 0.22, 0.78, -0.04, 0.36, 0.022],
        [1.04, -0.04, 0.24, 0.98, -0.05, 0.34, 0.014],
        [1.14, -0.05, 0.22, 1.08, -0.05, 0.29, 0.007],
      ],
      4,
      2,
    ),
    // Small pelvic fins and dorsal fin at the tail base.
    ...bladePair(
      [
        [-0.48, -0.01, 0.12, -0.72, -0.01, 0.1, 0.016],
        [-0.68, -0.01, 0.24, -0.82, -0.01, 0.2, 0.006],
      ],
      3,
      1,
    ),
    ...blade(
      [
        [-0.58, 0.06, 0, -0.76, 0.03, 0, 0.016],
        [-0.7, 0.14, 0, -0.8, 0.1, 0, 0.006],
      ],
      3,
      1,
    ),
    // Long slender tapering whip tail.
    ...tube(
      Array.from({ length: 14 }, (_, i): Point => {
        const k = i / 13;
        return [-0.72 - k * 1.65, sin(k * PI) * 0.03, 0];
      }),
      Array.from({ length: 14 }, (_, i): [number, number] => {
        const r = 0.036 * (1 - i / 14) ** 1.35 + 0.004;
        return [r, r];
      }),
      10,
      false,
      true,
    ),
  ]);

export const gull = () =>
  soup([
    ...loft(
      [
        [0.64, 0.012, 0.01, 0.01, -0.01],
        [0.54, 0.024, 0.02, 0.024, 0.0],
        [0.48, 0.068, 0.055, 0.056, 0.01],
        [0.34, 0.105, 0.088, 0.088, 0.01],
        [0.1, 0.115, 0.135, 0.115],
        [-0.18, 0.09, 0.1, 0.09],
        [-0.4, 0.048, 0.045, 0.052],
        [-0.52, 0.024, 0.02, 0.032],
      ],
      16,
      2,
    ),
    // Iconic gull M-curved swept wings with tapered wingtips.
    ...bladePair(
      [
        [0.24, 0.02, 0.06, -0.1, 0.01, 0.06, 0.034, 0.015],
        [0.22, 0.1, 0.36, -0.12, 0.07, 0.34, 0.026, 0.014],
        [0.2, 0.18, 0.64, -0.14, 0.14, 0.6, 0.02, 0.01],
        [0.06, 0.14, 0.98, -0.2, 0.12, 0.92, 0.013, 0.005],
        [-0.08, 0.08, 1.32, -0.24, 0.07, 1.24, 0.007],
        [-0.16, 0.04, 1.44, -0.25, 0.04, 1.39, 0.003],
      ],
      4,
      2,
    ),
    // Rounded fanned gull tail.
    ...bladePair(
      [
        [-0.44, 0.01, 0.01, -0.58, 0.01, 0.01, 0.012],
        [-0.48, 0.01, 0.09, -0.74, 0.01, 0.1, 0.008],
        [-0.5, 0.01, 0.18, -0.7, 0.01, 0.19, 0.004],
      ],
      3,
      1,
    ),
  ]);

/** Bell first (double-walled with scalloped margin), then ruffled oral arms and tentacles. Below y = 0 trails. */
export function jellyfish(): Float32Array {
  const sides = 28;
  const profile: [y: number, r: number][] = [
    [0.54, 0.015],
    [0.52, 0.14],
    [0.47, 0.28],
    [0.39, 0.4],
    [0.28, 0.49],
    [0.15, 0.55],
    [0.03, 0.57],
    [-0.06, 0.53],
    // Tuck slightly up inside the bell for translucent depth.
    [-0.01, 0.44],
    [0.12, 0.34],
  ];
  const at = ([y, r]: [number, number], i: number, rimScallop: number): Point => {
    const a = (i / sides) * TURN;
    const scallop = rimScallop * (0.022 * sin(a * 7) + 0.012 * cos(a * 14));
    return [cos(a) * (r + scallop), y - scallop * 0.6, sin(a) * (r + scallop)];
  };
  const faces: Face[] = [];
  for (let r = 0; r + 1 < profile.length; r++) {
    const s0 = r >= 6 && r <= 8 ? 1 : r >= 4 ? 0.4 : 0;
    const s1 = r + 1 >= 6 && r + 1 <= 8 ? 1 : r + 1 >= 4 ? 0.4 : 0;
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      faces.push([at(profile[r], i, s0), at(profile[r], j, s0), at(profile[r + 1], i, s1)], [at(profile[r], j, s0), at(profile[r + 1], j, s1), at(profile[r + 1], i, s1)]);
    }
  }

  // Four ruffled spiral oral arms descending from the center.
  for (let t = 0; t < 4; t++) {
    const base = (t / 4) * TURN + 0.35;
    const steps = 16;
    const long = 1.65;
    const edge = (k: number, side: number): Point => {
      const y = -0.02 - k * long;
      const twist = base + k * 4.2;
      const w = (0.095 * (1 - k * 0.72) + 0.018 * sin(k * 24 + t)) * side;
      const r = 0.08 + k * 0.05;
      return [cos(base) * r - sin(twist) * w, y, sin(base) * r + cos(twist) * w];
    };
    for (let s = 0; s < steps; s++) {
      const [k, n] = [s / steps, (s + 1) / steps];
      faces.push([edge(k, -1), edge(k, 1), edge(n, -1)], [edge(k, 1), edge(n, 1), edge(n, -1)]);
    }
  }

  // Sixteen graceful trailing marginal tentacles around the scalloped bell rim.
  for (let t = 0; t < 16; t++) {
    const a = (t / 16) * TURN;
    const r = 0.49 + (t % 2) * 0.025;
    const wide = 0.018;
    const long = 1.9 + (t % 3) * 0.35;
    const steps = 14;
    const edge = (k: number, side: number): Point => {
      const w = wide * (1 - k * 0.85) * side;
      return [cos(a) * r - sin(a) * w, -0.04 - k * long, sin(a) * r + cos(a) * w];
    };
    for (let s = 0; s < steps; s++) {
      const [k, n] = [s / steps, (s + 1) / steps];
      faces.push([edge(k, -1), edge(k, 1), edge(n, -1)], [edge(k, 1), edge(n, 1), edge(n, -1)]);
    }
  }
  return soup(faces);
}

/** A seal at rest on its belly, with its head up to see who's there. */
export const seal = () =>
  soup([
    ...loft(
      [
        [-1.2, 0.03, 0.03, 0.05, 0.1],
        [-0.98, 0.1, 0.08, 0.13, 0.11],
        [-0.55, 0.24, 0.17, 0.28, 0.18],
        [-0.05, 0.33, 0.22, 0.36, 0.23],
        [0.34, 0.31, 0.23, 0.32, 0.31],
        [0.58, 0.25, 0.22, 0.23, 0.5],
        [0.72, 0.21, 0.19, 0.19, 0.7],
        [0.88, 0.18, 0.15, 0.17, 0.8],
        [1.04, 0.1, 0.1, 0.11, 0.79],
        [1.13, 0.05, 0.05, 0.06, 0.78],
      ],
      64,
      7,
    ),
  ]);

/** Its front flippers. */
export const sealArms = () =>
  soup(
    bladePair(
      [
        [0.4, 0.14, 0.24, 0.14, 0.14, 0.24, 0.05],
        [0.32, 0.03, 0.5, 0.04, 0.03, 0.46, 0.035],
        [0.16, 0.01, 0.72, -0.04, 0.01, 0.64, 0.012],
      ],
      14,
      6,
    ),
  );

/** Its hind flippers. */
export const sealTail = () =>
  soup(
    bladePair(
      [
        [-1.05, 0.1, 0.03, -1.2, 0.1, 0.02, 0.03],
        [-1.28, 0.09, 0.16, -1.42, 0.09, 0.08, 0.02],
        [-1.5, 0.1, 0.24, -1.58, 0.1, 0.12, 0.006],
      ],
      14,
      6,
    ),
  );
