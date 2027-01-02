import { across, add, blend, bumps, clamp, Clay, dice, type Feel, hex, mix, type Mould, type P, type Paint, rough, smooth, sub, TURN, unit } from './clay';

/**
 * What grows on a reef of the Indo-Pacific, each by its own rule, so that two seeds never give the same one. Every shape stands on y = 0 and is
 * about one metre high or wide. `fine` is 1 for a graphics card of its own, and about a half for built-in graphics.
 */
const { sin, cos, PI, max, min, hypot, round, abs } = Math;
const many = (n: number, fine: number, least = 3) => max(least, round(n * fine));
const UP: P = [0, 1, 0];

/** Staghorn coral: every branch puts out branches, and each grows palest at its tip, where it's newest. */
export function staghorn(seed: number, fine: number, skin: string, tip: string): Mould {
  const [clay, r] = [new Clay().of('branch'), dice(seed)];
  const [body, pale] = [hex(skin), hex(tip)];
  const grow = (from: P, way: P, long: number, thick: number, left: number) => {
    const steps = many(6, fine);
    const path: P[] = [from];
    let d = way;
    for (let i = 0; i < steps; i++) {
      // It leans towards the light as it goes.
      d = unit([d[0] + r.loose() * 0.14, d[1] + 0.1, d[2] + r.loose() * 0.14]);
      path.push(add(path[i], d, long / steps));
    }
    const last = left === 0;
    clay.tube(path, (k) => thick * mix(1, last ? 0.5 : 0.72, k), many(7, fine, 4), (k) => blend(body, pale, last ? smooth(0.45, 1, k) : smooth(0.9, 1.3, k)), (k) => ({ shade: clamp(0.35 + path[round(k * steps)][1] * 1.1) }));
    if (!left) return;
    const twigs = 2 + Math.floor(r() * 2.4);
    for (let i = 0; i < twigs; i++) {
      const k = r.between(0.35, 0.98);
      const out = across(d, r() * TURN);
      grow(path[round(k * steps)], unit(add(add([d[0] * 0.75, d[1] * 0.75, d[2] * 0.75], out, r.between(0.5, 0.95)), UP, 0.25)), long * r.between(0.62, 0.9), thick * 0.78, left - 1);
    }
  };
  const stems = 8;
  for (let i = 0; i < stems; i++) {
    const a = ((i + r() * 0.6) / stems) * TURN;
    const out = r.between(0.3, 1.1);
    grow([cos(a) * 0.1, -0.06, sin(a) * 0.1], unit([cos(a) * out, 0.9, sin(a) * out]), r.between(0.24, 0.34), 0.036, fine > 0.7 ? 3 : 2);
  }
  return clay.finish();
}

/** Table coral: a stout foot under a wide, flat top made of hundreds of short fingers. */
export function table(seed: number, fine: number, skin: string, rim: string): Mould {
  const [clay, r] = [new Clay().of('branch'), dice(seed)];
  const [body, pale] = [hex(skin), hex(rim)];
  const edge = (a: number) => 0.86 + 0.1 * bumps(cos(a) * 1.7 + seed, sin(a) * 1.7, 0) + 0.06 * bumps(cos(a) * 6, sin(a) * 6, seed);
  const dish = (d: number) => 0.52 + 0.1 * d * d;
  // The foot widens under the top and draws in again, or its closed end would stand up through the middle.
  const stout = [0.19, 0.15, 0.17, 0.34, 0.05];
  clay.tube([[0, -0.1, 0], [0.02, 0.12, 0], [0, 0.34, 0.02], [0, 0.455, 0], [0, 0.47, 0]], (k) => stout[round(k * 4)], many(14, fine, 7), () => blend(body, [30, 26, 30], 0.3), (k) => ({ shade: mix(0.55, 0.3, k) }));
  const [sides, rings] = [many(44, fine, 16), many(7, fine)];
  for (const under of [true, false]) {
    const rows = Array.from({ length: rings + 1 }, (_, j) =>
      Array.from({ length: sides }, (_, i) => {
        const a = (under ? -1 : 1) * (i / sides) * TURN;
        const d = (j / rings) * (under ? 1 : 1);
        const far = d * edge(a) * 0.96;
        return clay.corner([cos(a) * far, dish(d) - (under ? 0.05 * (1 - d * 0.8) + 0.03 : 0), sin(a) * far], blend(body, pale, smooth(0.8, 1, d) * 0.7), { shade: under ? 0.25 : 0.55 + 0.3 * d });
      }),
    );
    clay.skin(rows, true);
  }
  const fingers = many(620, fine * fine);
  for (let i = 0; i < fingers; i++) {
    const a = i * 2.399963;
    const d = Math.sqrt((i + 0.5) / fingers);
    const far = d * edge(a);
    const lean = 0.25 + d * 0.9;
    const foot: P = [cos(a) * far, dish(d) - 0.02, sin(a) * far];
    const long = r.between(0.06, 0.11) * (1.15 - 0.3 * d);
    const way = unit([cos(a) * lean + r.loose() * 0.3, 1, sin(a) * lean + r.loose() * 0.3]);
    clay.tube([foot, add(foot, way, long * 0.55), add(foot, way, long)], (k) => mix(0.026, 0.013, k), 5, (k) => blend(body, pale, k * 0.75 + smooth(0.85, 1, d) * 0.25), (k) => ({ shade: 0.45 + 0.55 * k }));
  }
  return clay.finish();
}

/** Brain coral: a boulder, whose winding grooves the shader carves. */
export function brain(seed: number, fine: number, skin: string, groove: string): Mould {
  const clay = new Clay().of('brain');
  const [body, deep] = [hex(skin), hex(groove)];
  clay.ball([0, 0.12, 0], [0.62, 0.5, 0.58], many(40, fine, 16), many(20, fine, 8), -0.45, (d) => 1 + 0.11 * rough(d[0] * 1.6 + seed, d[1] * 1.6, d[2] * 1.6, 3), (d) => blend(body, deep, clamp(0.5 - d[1]) * 0.6), (d) => ({ shade: clamp(0.55 + d[1] * 0.7) }));
  return clay.finish();
}

/** Tube sponges: a handful of open chimneys from one foot. */
export function sponge(seed: number, fine: number, skin: string, lip: string): Mould {
  const [clay, r] = [new Clay().of('sponge'), dice(seed)];
  const [body, pale] = [hex(skin), hex(lip)];
  const [sides, rings] = [many(18, fine, 9), many(11, fine, 5)];
  const tubes = 5 + Math.floor(r() * 4);
  for (let n = 0; n < tubes; n++) {
    const a = (n / tubes) * TURN + r() * 0.7;
    const out = n ? r.between(0.1, 0.24) : 0;
    const [high, wide] = [r.between(0.45, 1) * (n ? 0.85 : 1), r.between(0.075, 0.105)];
    const lean = r.between(0.1, 0.4);
    const middle = (k: number): P => [cos(a) * (out + lean * k * k * high), k * high, sin(a) * (out + lean * k * k * high)];
    const girth = (k: number) => wide * (0.72 + 0.5 * smooth(0, 0.5, k) + 0.1 * sin(k * 9 + n) - 0.12 * smooth(0.85, 1, k));
    const ring = (k: number, r_: number, paint: Paint, feel: Feel) =>
      Array.from({ length: sides }, (_, s) => {
        const t = (s / sides) * TURN;
        const [m, g] = [middle(k), r_ * (1 + 0.12 * bumps(cos(t) * 2 + n * 3, k * 6, sin(t) * 2 + seed))];
        return clay.corner([m[0] + cos(t) * g, m[1], m[2] + sin(t) * g], paint, feel);
      });
    const rows = Array.from({ length: rings + 1 }, (_, j) => {
      const k = j / rings;
      return ring(k, girth(k), blend(blend(body, [20, 16, 30], 0.35 * (1 - k)), pale, smooth(0.86, 1, k) * 0.8), { shade: 0.35 + 0.65 * k, sway: 0.05 * k });
    });
    // Over the lip and down the dark inside.
    rows.push(ring(1.005, girth(1) * 0.84, pale, { shade: 0.9 }), ring(0.9, girth(0.9) * 0.7, body, { shade: 0.3 }), ring(0.55, girth(0.6) * 0.5, blend(body, [0, 0, 0], 0.5), { shade: 0.04 }));
    clay.skin(rows, true);
  }
  return clay.finish();
}

/**
 * Sea fan. Twigs reach for the nearest open space, the way a river finds its streams, and every branch is as thick as what it carries.
 * It grows flat, across the current.
 */
export function fan(seed: number, fine: number, skin: string, polyps: string): Mould {
  const [clay, r] = [new Clay().of('fan'), dice(seed)];
  const [body, pale] = [hex(skin), hex(polyps)];
  const goals = Array.from({ length: many(760, fine * fine) }, (): [number, number] => {
    for (;;) {
      const [x, y] = [r.between(-0.62, 0.62), r.between(0.1, 1.06)];
      const [dx, dy] = [x / 0.6, (y - 0.56) / 0.5];
      if (dx * dx + dy * dy < 1 + 0.25 * bumps(x * 4 + seed, y * 4, 0)) return [x, y];
    }
  });
  const step = fine > 0.7 ? 0.026 : 0.04;
  const nodes: { x: number; y: number; from: number; load: number }[] = [{ x: 0, y: -0.06, from: -1, load: 0 }];
  for (let i = 1; i < 6; i++) nodes.push({ x: r.loose() * 0.01, y: -0.06 + i * step * 1.2, from: i - 1, load: 0 });
  let open = goals;
  for (let round_ = 0; round_ < 90 && open.length; round_++) {
    const pull = new Map<number, [number, number, number]>();
    const left: [number, number][] = [];
    for (const [x, y] of open) {
      let [near, best] = [0, Infinity];
      for (let n = 0; n < nodes.length; n++) {
        const d = (nodes[n].x - x) ** 2 + (nodes[n].y - y) ** 2;
        if (d < best) [near, best] = [n, d];
      }
      if (best < (step * 1.1) ** 2) continue;
      left.push([x, y]);
      if (best > 0.35 ** 2) continue;
      const d = Math.sqrt(best);
      const p = pull.get(near) ?? [0, 0, 0];
      pull.set(near, [p[0] + (x - nodes[near].x) / d, p[1] + (y - nodes[near].y) / d, p[2] + 1]);
    }
    for (const [n, [x, y]] of pull) {
      const l = hypot(x, y) || 1;
      nodes.push({ x: nodes[n].x + (x / l) * step + r.loose() * 0.004, y: nodes[n].y + (y / l) * step, from: n, load: 0 });
    }
    if (left.length === open.length && !pull.size) break;
    open = left;
  }
  for (let n = nodes.length - 1; n > 0; n--) {
    nodes[n].load ||= 1;
    nodes[nodes[n].from].load += nodes[n].load;
  }
  const bow = (x: number, y: number) => 0.16 * x * x + 0.05 * sin(y * 4 + seed) + 0.03 * bumps(x * 5, y * 5, seed);
  const thick = (load: number) => 0.0052 + 0.0017 * load ** 0.42;
  const place = (n: number): P => [nodes[n].x, nodes[n].y, bow(nodes[n].x, nodes[n].y)];
  const sides = fine > 0.7 ? 4 : 3;
  // Each twig is one tube, from where it leaves its branch to its end.
  const kids = new Map<number, number[]>();
  nodes.forEach(({ from }, n) => from >= 0 && kids.set(from, [...(kids.get(from) ?? []), n]));
  const starts: [number, number][] = [[0, 1]];
  while (starts.length) {
    const [from, first] = starts.pop()!;
    const run = [from, first];
    for (;;) {
      const next = (kids.get(run[run.length - 1]) ?? []).sort((a, b) => nodes[b].load - nodes[a].load);
      if (!next.length) break;
      for (const other of next.slice(1)) starts.push([run[run.length - 1], other]);
      run.push(next[0]);
    }
    const load = (k: number) => nodes[run[round(k * (run.length - 1)) || 1]].load;
    clay.tube(run.map(place), (k) => thick(load(k)), sides, (k) => blend(body, pale, smooth(9, 1, load(k)) * 0.55), (k) => ({ thin: 0.7, sway: clamp(nodes[run[round(k * (run.length - 1))]].y) ** 1.5 * 0.5, shade: 0.9 }));
  }
  return clay.finish();
}

/** Soft coral: a glassy, swollen stem that fills with water, and bunches of bright polyps. */
export function softCoral(seed: number, fine: number, skin: string, polyps: string): Mould {
  const [clay, r] = [new Clay().of('soft'), dice(seed)];
  const [body, bright] = [hex(skin), hex(polyps)];
  const sway = (y: number) => clamp(y) ** 1.4 * 0.75;
  const bunch = (at: P, way: P, size: number) => {
    // Further off, fewer and larger tufts do.
    const [n, petals] = [many(24, fine, 5), fine < 0.6 ? 3 : 5];
    for (let i = 0; i < n; i++) {
      const up = 1 - ((i + 0.5) / n) * 1.5;
      const side = across(way, i * 2.399963);
      const d = unit(add([way[0] * up, way[1] * up, way[2] * up], side, Math.sqrt(max(0, 1 - up * up))));
      const foot = add(at, d, size * 0.5);
      const long = size * r.between(0.5, 0.75);
      const shade = 0.6 + 0.4 * max(0, d[1]);
      const ring = Array.from({ length: petals }, (_, s) => {
        const out = across(d, (s / petals) * TURN);
        return clay.corner(add(add(foot, d, long), out, size * 0.3), bright, { thin: 0.85, sway: sway(at[1]), shade });
      });
      const base = clay.corner(foot, blend(body, bright, 0.6), { thin: 0.6, sway: sway(at[1]), shade: shade * 0.6 });
      const top = clay.corner(add(foot, d, long * 0.82), blend(bright, [255, 255, 255], 0.35), { thin: 0.9, sway: sway(at[1]), shade: 1 });
      ring.forEach((a, s) => {
        clay.face(base, a, ring[(s + 1) % petals]);
        clay.face(a, top, ring[(s + 1) % petals]);
      });
    }
  };
  const grow = (from: P, way: P, long: number, thick: number, left: number) => {
    const path: P[] = [from];
    let d = way;
    const steps = many(5, fine);
    for (let i = 0; i < steps; i++) {
      d = unit([d[0] + r.loose() * 0.25, d[1] + 0.06, d[2] + r.loose() * 0.25]);
      path.push(add(path[i], d, long / steps));
    }
    clay.tube(path, (k) => thick * (0.9 + 0.25 * sin(k * PI)) * mix(1, 0.6, k), many(10, fine, 5), (k) => blend(body, bright, 0.1 + 0.25 * k), (k) => ({ thin: 0.55, sway: sway(path[round(k * steps)][1]), shade: 0.5 + 0.5 * clamp(path[round(k * steps)][1] * 1.4) }));
    const twigs = left ? 4 + Math.floor(r() * 3) : 0;
    for (let i = 0; i < twigs; i++) {
      const k = mix(0.3, 1, (i + r()) / twigs);
      const out = across(d, i * 2.4 + r());
      grow(path[round(k * steps)], unit(add(add([0, 0, 0], d, 0.7), out, 0.85)), long * r.between(0.4, 0.56), thick * 0.46, left - 1);
    }
    if (left < 2) bunch(path[path.length - 1], d, fine < 0.3 ? 0.085 : 0.06 - 0.006 * left);
  };
  grow([0, -0.05, 0], unit([r.loose() * 0.2, 1, r.loose() * 0.2]), 0.62, 0.085, fine < 0.3 ? 1 : 2);
  return clay.finish();
}

/** Anemone: a short column and a lawn of tentacles, each with a swollen tip. */
export function anemone(seed: number, fine: number, skin: string, tip: string): Mould {
  const [clay, r] = [new Clay().of('soft'), dice(seed)];
  const [body, bright] = [hex(skin), hex(tip)];
  clay.ball([0, 0.08, 0], [0.36, 0.16, 0.36], many(26, fine, 12), many(8, fine, 4), -0.4, (d) => 1 + 0.06 * sin(Math.atan2(d[2], d[0]) * 9), () => blend(body, [40, 20, 60], 0.35), (d) => ({ shade: 0.3 + 0.3 * max(0, d[1]) }));
  const n = many(230, fine * fine);
  for (let i = 0; i < n; i++) {
    const a = i * 2.399963;
    const d = Math.sqrt((i + 0.5) / n);
    const foot: P = [cos(a) * 0.33 * d, 0.2 - 0.09 * d * d, sin(a) * 0.33 * d];
    const long = r.between(0.24, 0.38) * (0.75 + 0.4 * d);
    const steps = many(7, fine, 4);
    const lean = 0.15 + 1.25 * d * d;
    let way = unit([cos(a) * lean + r.loose() * 0.25, 1, sin(a) * lean + r.loose() * 0.25]);
    const path: P[] = [foot];
    for (let s = 0; s < steps; s++) {
      way = unit([way[0] + r.loose() * 0.2, way[1] - 0.04 * d, way[2] + r.loose() * 0.2]);
      path.push(add(path[s], way, long / steps));
    }
    clay.tube(path, (k) => 0.0115 * (1 - 0.35 * k) + 0.011 * Math.exp(-(((k - 0.93) / 0.1) ** 2)), many(6, fine, 4), (k) => blend(blend(body, [30, 20, 40], 0.5 * (1 - k)), bright, smooth(0.78, 0.96, k)), (k) => ({ thin: 0.5 + 0.3 * k, sway: k ** 1.3, shade: 0.25 + 0.75 * k }));
  }
  return clay.finish();
}

/** Feather star: arms like ferns, held out to catch what drifts by. */
export function featherStar(seed: number, fine: number, skin: string, tip: string): Mould {
  const [clay, r] = [new Clay().of('soft'), dice(seed)];
  const [body, bright] = [hex(skin), hex(tip)];
  const arms = many(26, fine, 12);
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * TURN + r() * 0.2;
    const [high, curl] = [r.between(0.35, 1), r.between(0.5, 1.1)];
    const steps = many(18, fine, 9);
    const path = Array.from({ length: steps + 1 }, (_, s): P => {
      const k = s / steps;
      const out = 0.05 + 0.42 * sin(k * 1.9 * curl) * (1.2 - high * 0.5);
      return [cos(a) * out, 0.12 + high * 0.62 * k + 0.08 * sin(k * 5), sin(a) * out];
    });
    const feel = (k: number): Feel => ({ thin: 0.7, sway: k * 0.8, shade: 0.5 + 0.5 * k });
    clay.tube(path, (k) => 0.012 * (1 - 0.8 * k), 4, (k) => blend(body, bright, k * 0.5), feel);
    for (let s = 1; s < path.length; s++) {
      const k = s / steps;
      const along = unit(sub(path[s], path[s - 1]));
      const out: P = [-sin(a), 0, cos(a)];
      const long = 0.085 * sin(PI * min(1, k * 0.9 + 0.12));
      const rows = fine > 0.7 ? 3 : 1;
      for (let j = 0; j < rows; j++)
        for (const side of [1, -1]) {
          const foot = add(path[s], along, ((j / rows) * 0.75) / steps);
          const end = add(add(add(foot, out, side * long), along, long * 0.6), [cos(a), 0, sin(a)], -long * 0.25);
          const paint = blend(body, bright, 0.3 + 0.7 * k);
          const wide = add(foot, along, 0.011);
          clay.face(clay.corner(foot, paint, feel(k)), clay.corner(end, blend(paint, bright, 0.6), feel(k)), clay.corner(wide, paint, feel(k)));
        }
    }
  }
  return clay.finish();
}

/** Giant clam: two fluted shells, and between them a mantle with colours of its own. */
export function clam(seed: number, fine: number, skin: string, spots: string): Mould {
  const clay = new Clay();
  const [flesh, bright, shell, old] = [hex(skin), hex(spots), hex('#d8cbb0'), hex('#6f6a52')];
  const [long, high] = [many(64, fine, 30), many(12, fine, 6)];
  /** The wavy edge where the two halves meet, and how far each stands open. */
  const wave = (u: number) => 0.085 * sin(u * 5.5 * TURN + seed) * sin(PI * u) ** 0.4;
  const lip = (u: number, side: number): P => {
    const a = PI * u;
    return [-cos(a) * 0.5, 0.2 + 0.3 * sin(a) ** 0.7 + 0.03 * sin(u * 23), side * (0.06 + 0.07 * sin(a)) + wave(u)];
  };
  for (const side of [1, -1]) {
    clay.of('shell');
    const rows = Array.from({ length: high + 1 }, (_, j) =>
      Array.from({ length: long + 1 }, (_, i) => {
        const [u, k] = [i / long, j / high];
        const e = lip(u, side);
        // Down the outside, swelling and then tucking in under.
        const belly = side * 0.2 * sin(PI * k) * sin(PI * u) ** 0.5;
        const scale = 0.02 * abs(sin(k * 16)) * (1 - k);
        return clay.corner([e[0] * mix(1, 0.35, k * k), e[1] * (1 - k) - 0.05 * k, e[2] * (1 - k * 0.8) + belly + side * scale], blend(shell, old, clamp(0.25 + 0.6 * k + 0.3 * bumps(u * 9, k * 5, seed))), { shade: 0.9 - 0.5 * k });
      }),
    );
    clay.skin(side > 0 ? rows : rows.map((row) => [...row].reverse()), false);
  }
  clay.of('mantle');
  const across_ = many(8, fine, 4);
  clay.skin(
    Array.from({ length: across_ + 1 }, (_, j) =>
      Array.from({ length: long + 1 }, (_, i) => {
        const [u, v] = [i / long, (j / across_) * 2 - 1];
        const e = lip(u, 1);
        const f = lip(u, -1);
        const k = (v + 1) / 2;
        // It spills over both lips, and dips where the water goes in.
        const over = 1.28;
        const frill = 0.014 * sin(u * 70 + v * 3) * abs(v);
        return clay.corner([mix(f[0], e[0], k) * 1.03, e[1] + 0.035 - 0.07 * (1 - v * v) - 0.05 * v ** 6 + frill, (e[2] + f[2]) / 2 + ((e[2] - f[2]) / 2) * v * over], blend(flesh, bright, smooth(0.45, 1, abs(v)) * 0.75), { thin: 0.35, sway: 0.05, shade: 0.45 + 0.55 * abs(v) });
      }),
    ),
    false,
  );
  return clay.finish();
}

/** Plate coral: thin leaves that whirl out from one foot, tier over tier. */
export function plates(seed: number, fine: number, skin: string, rim: string): Mould {
  const [clay, r] = [new Clay().of('branch'), dice(seed)];
  const [body, pale] = [hex(skin), hex(rim)];
  const leaves = 9;
  for (let n = 0; n < leaves; n++) {
    const a = n * 2.1 + r() * 0.5;
    const [foot, far, open] = [0.06 + n * 0.055, r.between(0.34, 0.6), r.between(0.9, 1.35)];
    const [wide, long] = [many(20, fine, 9), many(9, fine, 4)];
    const sheet = (drop: number, shade: number) =>
      Array.from({ length: long + 1 }, (_, j) =>
        Array.from({ length: wide + 1 }, (_, i) => {
          const [u, k] = [(i / wide - 0.5) * 2, j / long];
          const t = a + u * open * (0.45 + 0.55 * k);
          const d = 0.04 + far * k * (1 - 0.3 * u * u + 0.1 * bumps(u * 3 + n, seed, 0));
          const y = foot + 0.3 * k ** 1.7 + 0.05 * k * sin(u * 6 + n) - drop * (1 - k * 0.7);
          return clay.corner([cos(t) * d, y, sin(t) * d], blend(body, pale, smooth(0.78, 1, k)), { shade: shade * (0.5 + 0.5 * k), thin: 0.1 });
        }),
      );
    clay.skin(sheet(0, 1), false);
    clay.skin(sheet(0.03, 0.45).map((row) => row.reverse()), false);
  }
  return clay.finish();
}

const HEAD = { middle: [0, 0.3, 0] as P, size: [0.9, 0.62, 0.8] as P, low: -0.72 };
/** How far a head of reef reaches in a direction. */
function headReach(seed: number, d: P, layers = 5) {
  const broad = rough(d[0] * 1.5 + seed * 3.1, d[1] * 1.5, d[2] * 1.5, layers);
  return 1 + 0.5 * broad + 0.09 * sin(d[1] * 9 + broad * 6) - 0.18 * smooth(0, -0.7, d[1]);
}
/** A place on its surface, for something to sit on. */
export function onHead(seed: number, d: P): P {
  const r = headReach(seed, d);
  return [d[0] * r * HEAD.size[0], HEAD.middle[1] + d[1] * r * HEAD.size[1], d[2] * r * HEAD.size[2]];
}
/** A head of reef: old coral turned to rock, undercut by the current, for everything else to sit on. */
export function bommie(seed: number, fine: number): Mould {
  const clay = new Clay().of('rock');
  const [pale, dark] = [hex('#8d8271'), hex('#4b4740')];
  const layers = fine > 0.7 ? 5 : 4;
  clay.ball(HEAD.middle, HEAD.size, many(110, fine, 40), many(54, fine, 20), HEAD.low, (d) => headReach(seed, d, layers), (d) => blend(dark, pale, clamp(0.5 + d[1] * 0.3 + 0.9 * rough(d[0] * 4, d[1] * 4 + seed, d[2] * 4, 3))), (d) => ({ shade: clamp(0.62 + d[1] * 0.55 + 0.9 * rough(d[0] * 1.5 + seed * 3.1, d[1] * 1.5, d[2] * 1.5, layers)) }));
  return clay.finish();
}

/** Giant kelp: a stem as tall as a house, with ruffled blades that each hang from a little float. One metre here is the whole plant. */
export function kelp(seed: number, fine: number): Mould {
  const [clay, r] = [new Clay().of('leaf'), dice(seed)];
  const [young, old, float] = [hex('#b9a13a'), hex('#5d6a22'), hex('#c9b04a')];
  const stem = (k: number): P => [0.012 * sin(k * 9 + seed), k, 0.012 * cos(k * 7 + seed * 2)];
  const feel = (k: number): Feel => ({ sway: k, thin: 0.15, shade: 0.55 + 0.45 * k });
  clay.tube(Array.from({ length: many(30, fine, 14) }, (_, i, ) => stem(i / (many(30, fine, 14) - 1))), (k) => 0.0021 * (1.3 - 0.7 * k), 5, () => blend(old, float, 0.3), feel);
  const blades = many(46, fine, 20);
  for (let n = 0; n < blades; n++) {
    const k = 0.05 + 0.95 * ((n + r() * 0.5) / blades);
    const a = n * 2.4 + r() * 0.5;
    const foot = stem(k);
    const out: P = [cos(a), 0, sin(a)];
    const [long, wide] = [r.between(0.05, 0.085) * (0.75 + 0.5 * sin(PI * k)), r.between(0.0075, 0.011)];
    const bulb = add(foot, unit([out[0], 0.5, out[2]]), 0.006);
    clay.tube([foot, bulb, add(bulb, out, 0.005)], (t) => 0.0006 + 0.002 * sin(PI * clamp(t * 1.1)), 5, () => float, () => ({ ...feel(k), thin: 0.5 }));
    const rows = many(9, fine, 5);
    const paint = blend(old, young, clamp(k * 0.8 + r.loose() * 0.3));
    clay.skin(
      Array.from({ length: rows + 1 }, (_, j) => {
        const t = j / rows;
        const middle = add(add(bulb, out, long * t * (1 - 0.15 * t)), UP, 0.012 * sin(t * 2.4) - long * 0.55 * t * t);
        const w = wide * sin(PI * clamp(t * 0.86 + 0.08)) ** 0.7;
        const side: P = [-out[2], 0, out[0]];
        const f: Feel = { sway: clamp(k + t * 0.05), thin: 0.9, shade: 0.6 + 0.4 * k };
        // Ruffled along both edges, smooth along the middle.
        return [-1, 0, 1].map((s) => clay.corner(add(add(middle, side, s * w), UP, s ? 0.0032 * sin(t * 21 + s + n) : 0), blend(paint, old, t * 0.5), f));
      }),
      false,
    );
  }
  return clay.finish();
}

/** Christmas tree worm: two spiral plumes from a hole in the coral. They vanish when something comes near. */
export function treeWorm(seed: number, fine: number, skin: string, tip: string): Mould {
  const [clay, r] = [new Clay().of('soft'), dice(seed)];
  const [body, bright] = [hex(skin), hex(tip)];
  for (const side of [1, -1]) {
    const turns = 4.5;
    const n = many(90, fine, 40);
    for (let i = 0; i < n; i++) {
      const k = i / n;
      const a = k * turns * TURN * side + r() * 0.1;
      const reach = 0.3 * (1 - k) ** 0.8 + 0.02;
      const m: P = [side * 0.2, 0.12 + k * 0.8, 0];
      const out: P = [cos(a) * reach, 0.05 + reach * 0.25, sin(a) * reach];
      const over: P = [-sin(a) * 0.035, 0, cos(a) * 0.035];
      const f: Feel = { shy: 1, thin: 0.7, sway: 0.1 * k, shade: 0.6 + 0.4 * k };
      clay.face(clay.corner(add(m, over, -0.5), body, f), clay.corner(add(m, out), blend(body, bright, 0.8), f), clay.corner(add(m, over, 0.5), body, f));
    }
    clay.tube([[side * 0.03, -0.1, 0], [side * 0.16, 0.06, 0], [side * 0.2, 0.5, 0], [side * 0.2, 0.92, 0]], (k) => 0.03 * (1 - 0.7 * k), 5, () => body, () => ({ shy: 1, shade: 0.5 }));
  }
  return clay.finish();
}

/** A blue star, as it lies on the sand all over the Indo-Pacific. */
export function seaStar(seed: number, fine: number, skin: string): Mould {
  const [clay, r] = [new Clay().of('branch'), dice(seed)];
  const body = hex(skin);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TURN + r.loose() * 0.12;
    const bend = r.loose() * 0.5;
    clay.tube(
      Array.from({ length: many(9, fine, 5) + 1 }, (_, s): P => {
        const k = s / many(9, fine, 5);
        const t = a + bend * k * k;
        return [cos(t) * 0.48 * k, 0.07 - 0.02 * k, sin(t) * 0.48 * k];
      }),
      (k) => 0.078 * (1 - 0.35 * k),
      many(9, fine, 5),
      (k) => blend(body, [225, 205, 240], 0.25 * k),
      () => ({ shade: 0.9 }),
    );
  }
  return clay.finish();
}

/** A scarlet cleaner shrimp, which waits on the coral for fish to come and be cleaned, and waves its feelers so that they find it. */
export function cleanerShrimp(seed: number, fine: number): Mould {
  const [clay, r] = [new Clay().of('soft'), dice(seed)];
  const [amber, scarlet, white]: Paint[] = [[238, 170, 84], [206, 26, 30], [250, 246, 236]];
  const still = { shy: 0.9, shade: 0.85, thin: 0.35 };
  const spine: P[] = [[-0.5, 0.1, 0], [-0.44, 0.22, 0], [-0.24, 0.32, 0], [0.04, 0.32, 0], [0.3, 0.27, 0], [0.5, 0.29, 0]];
  const girth = (k: number) => 0.085 * sin(PI * clamp(k * 0.86 + 0.12)) ** 0.6;
  clay.tube(spine, girth, many(9, fine, 6), () => amber, () => still);
  // Two red stripes down its back with a white one between, each lying on the last.
  clay.tube(spine.map((p) => add(p, UP, 0.02)), (k) => girth(k) * 0.9, many(8, fine, 5), () => scarlet, () => still);
  clay.tube(spine.map((p) => add(p, UP, 0.072)), (k) => girth(k) * 0.34, 4, () => white, () => still);
  for (const side of [1, -1]) {
    // Six long feelers in all, white from root to tip.
    for (let i = 0; i < 3; i++) {
      const [up, out] = [0.5 - 0.42 * i + r.loose() * 0.1, side * (0.3 + 0.24 * i)];
      clay.tube([[0.47, 0.31, side * 0.02], [0.72, 0.36 + up * 0.25, out * 0.3], [1.0, 0.38 + up * 0.62, out * 0.72], [1.1, 0.34 + up * 0.8, out * 1.15]], (k) => 0.011 * (1 - 0.6 * k), 3, () => white, (k) => ({ ...still, sway: 0.9 * k * k }));
    }
    for (let i = 0; i < 5; i++) {
      const x = 0.3 - i * 0.1;
      clay.tube([[x, 0.25, side * 0.04], [x + 0.03, 0.2, side * (0.17 + 0.02 * i)], [x + 0.05 - 0.03 * i, 0, side * (0.22 + 0.03 * i)]], () => 0.009, 3, () => white, () => still);
    }
    clay.face(clay.corner([-0.47, 0.13, 0], scarlet, still), clay.corner([-0.66, 0.0, side * 0.04], white, still), clay.corner([-0.6, 0.05, side * 0.17], white, still));
  }
  return clay.finish();
}

/** The seeds of the heads of reef, which the planting needs as well. */
export const HEADS = { headA: 3, headB: 8, headC: 14 } as const;

/** Every mould there is, by name. Several seeds of a kind, so that the eye never finds the same one twice. */
const MOULDS = {
  headA: (f) => bommie(HEADS.headA, f),
  headB: (f) => bommie(HEADS.headB, f),
  headC: (f) => bommie(HEADS.headC, f),
  staghornA: (f) => staghorn(5, f, '#b3763f', '#f3dcae'),
  staghornB: (f) => staghorn(11, f, '#5f6fb8', '#cfe0ff'),
  staghornC: (f) => staghorn(23, f, '#8f9a3c', '#f0edb4'),
  tableA: (f) => table(4, f, '#8a5a3c', '#e8c48f'),
  tableB: (f) => table(9, f, '#7a5a8f', '#d9bfe6'),
  brainA: (f) => brain(2, f, '#8f8a3a', '#3f5a2c'),
  brainB: (f) => brain(7, f, '#b0613c', '#5b2b2c'),
  spongeA: (f) => sponge(3, f, '#7a4fa8', '#cfa6e6'),
  spongeB: (f) => sponge(12, f, '#d99a1f', '#ffe08a'),
  fanA: (f) => fan(1, f, '#a3182c', '#f08a5c'),
  fanB: (f) => fan(6, f, '#c4531a', '#ffd08a'),
  fanC: (f) => fan(13, f, '#74256b', '#e39ad0'),
  softA: (f) => softCoral(2, f, '#f0c9c0', '#d81f3f'),
  softB: (f) => softCoral(9, f, '#f3dcc6', '#f0701a'),
  softC: (f) => softCoral(17, f, '#e6cfe8', '#b02a94'),
  anemoneA: (f) => anemone(4, f, '#8a7a4a', '#c46fd0'),
  anemoneB: (f) => anemone(10, f, '#a9a06a', '#9fe07a'),
  starA: (f) => featherStar(5, f, '#3a1a10', '#f2b21c'),
  starB: (f) => featherStar(8, f, '#2b0f1c', '#c92f3a'),
  clamA: (f) => clam(1, f, '#2a3f8f', '#36c9c4'),
  clamB: (f) => clam(5, f, '#5a3a1c', '#8fd04a'),
  platesA: (f) => plates(3, f, '#8a6a3a', '#f0d9a0'),
  kelpA: (f) => kelp(2, f),
  kelpB: (f) => kelp(9, f),
  wormA: (f) => treeWorm(3, f, '#c81e2a', '#ffd9a0'),
  wormB: (f) => treeWorm(4, f, '#1c4fb8', '#f4f4ff'),
  seaStar: (f) => seaStar(6, f, '#2f5fd0'),
  shrimp: (f) => cleanerShrimp(2, f),
} satisfies Record<string, (fine: number) => Mould>;
export type MouldName = keyof typeof MOULDS;
export const MOULD_NAMES = Object.keys(MOULDS) as MouldName[];
export const grow = (name: MouldName, fine: number) => MOULDS[name](fine);
