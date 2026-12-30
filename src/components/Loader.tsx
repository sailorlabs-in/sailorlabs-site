import { useEffect, useReducer, useRef, useState, type RefObject } from 'react';
import type { Loading } from '../lib/loading';
import { foldBoat } from '../sea/paper';
import type { Sea } from '../sea/scene';

const SEEN = 'sailorlabs:seen';
/** Nobody waits longer than this, however slow the connection. */
const PATIENCE = 14_000;
const FLIGHT = 0.75;
const FLOOD = [0.5, 1.55] as const;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

/** The boat's triangles, each with somewhere to fly in from. */
function makePieces() {
  const folds = foldBoat();
  return Array.from({ length: folds.length / 9 }, (_, i) => {
    const corners = [0, 3, 6].map((k) => [folds[i * 9 + k], folds[i * 9 + k + 1], folds[i * 9 + k + 2]]);
    const middle = [0, 1, 2].map((axis) => (corners[0][axis] + corners[1][axis] + corners[2][axis]) / 3);
    const angle = i * 2.399963;
    return { corners, middle, from: [Math.cos(angle) * 6.5, 1.2 + ((i * 7) % 9) - 3.5, Math.sin(angle) * 5], turns: i % 2 ? 5 : -5 };
  });
}

/**
 * Shown while the scene warms up. The paper boat is put together one fold at a time as real work
 * finishes, then it's set down on the real sea, which rises to meet it.
 */
export function Loader({ loading, still, sea }: { loading: Loading; still: boolean; sea: RefObject<Sea | null> }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const skipped = useRef(false);
  const isStill = useRef(still);
  isStill.current = still;
  const [gone, setGone] = useState(false);
  const [, changed] = useReducer((n: number) => n + 1, 0);

  useEffect(() => loading.listen(changed), [loading]);

  useEffect(() => {
    const el = root.current!;
    const face = canvas.current!;
    const ctx = face.getContext('2d')!;
    const pieces = makePieces();
    const began = performance.now();
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN) === '1';
      sessionStorage.setItem(SEEN, '1');
    } catch {
      // Private windows can refuse. They see the longer version.
    }
    /** Assembling takes at least this long, so there's something to see on a fast machine. */
    const least = seen ? 0.4 : 1.7;
    let [w, h, frame, last, shown, opening] = [0, 0, 0, began, 0, 0];
    let landed = false;
    let target: ReturnType<Sea['berth']> | null = null;
    el.dataset.live = '';

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio);
      w = el.clientWidth;
      h = el.clientHeight;
      face.width = w * ratio;
      face.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();

    function paper() {
      ctx.fillStyle = '#0a4fd0';
      ctx.fillRect(0, 0, w, h);
      for (const [gap, alpha] of [[24, 0.07], [120, 0.13]]) {
        ctx.strokeStyle = `rgb(255 255 255 / ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = ((w / 2) % gap) + 0.5; x < w; x += gap) (ctx.moveTo(x, 0), ctx.lineTo(x, h));
        for (let y = ((h / 2) % gap) + 0.5; y < h; y += gap) (ctx.moveTo(0, y), ctx.lineTo(w, y));
        ctx.stroke();
      }
    }

    function draw(now: number) {
      const time = isStill.current ? 1.2 : (now - began) / 1000;
      const flight = opening && target?.afloat ? smooth(opening / FLIGHT) : 0;
      const leaving = opening && !target?.afloat ? smooth(opening / 0.5) : 0;
      ctx.clearRect(0, 0, w, h);
      paper();

      // The boat turns on a plotting table. When it flies, it ends up facing the way the real one does.
      const size = Math.min(w / 8.4, h / 8.2);
      const mix = (a: number, b: number) => a + (b - a) * flight;
      const free = 0.55 + time * 0.45;
      const turnTo = target ? free + Math.atan2(Math.sin(target.yaw - free), Math.cos(target.yaw - free)) : free;
      const yaw = mix(free, turnTo);
      const pitch = mix(0.42, 0.1);
      const metre = mix(size, target?.metre ?? size);
      const cx = mix(w / 2, target?.x ?? 0);
      const cy = mix(h * 0.47, target?.y ?? 0) - Math.sin(flight * Math.PI) * h * 0.12 + leaving * 60;
      const [cos, sin, tip, lean] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
      const see = (x: number, y: number, z: number): [number, number, number] => {
        const across = x * cos + z * sin;
        const toward = z * cos - x * sin;
        return [cx + across * metre, cy - (y * tip - toward * lean) * metre, y * lean + toward * tip];
      };
      const line = (points: [number, number, number][], close = false) => {
        ctx.beginPath();
        points.forEach(([x, y, z], i) => {
          const [sx, sy] = see(x, y, z);
          if (i) ctx.lineTo(sx, sy);
          else ctx.moveTo(sx, sy);
        });
        if (close) ctx.closePath();
      };

      const drawing = 1 - Math.max(flight * 2.2, leaving);
      if (drawing > 0) {
        ctx.globalAlpha = clamp(drawing);
        // The dial: one mark for every percent, filled in as the work gets done.
        for (let i = 0; i < 100; i++) {
          const a = (i / 100) * Math.PI * 2 - Math.PI / 2;
          const long = i % 25 === 0 ? 0.5 : i % 5 === 0 ? 0.3 : 0.16;
          const on = i / 100 < shown;
          ctx.strokeStyle = on ? '#fff' : 'rgb(255 255 255 / 0.3)';
          ctx.lineWidth = on ? 2.5 : 1.25;
          // It stays put while the boat turns above it.
          const at = (r: number) => [cx + Math.cos(a) * r * metre, cy + metre * 0.35 + Math.sin(a) * r * metre * lean] as const;
          ctx.beginPath();
          ctx.moveTo(...at(3.45));
          ctx.lineTo(...at(3.45 + long));
          ctx.stroke();
        }
        // The folds still to come, and the boat's real length and height.
        ctx.strokeStyle = 'rgb(255 255 255 / 0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        for (const { corners } of pieces) {
          line(corners as [number, number, number][], true);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgb(255 255 255 / 0.75)';
        ctx.fillStyle = '#fff';
        ctx.font = `${Math.max(13, size * 0.16)}px "Atkinson Hyperlegible Next Variable", sans-serif`;
        line([[-2.6, -0.85, 0], [2.6, -0.85, 0]]);
        ctx.stroke();
        line([[2.95, -0.35, 0], [2.95, 2.15, 0]]);
        ctx.stroke();
        for (const x of [-2.6, 2.6]) (line([[x, -1, 0], [x, -0.7, 0]]), ctx.stroke());
        for (const y of [-0.35, 2.15]) (line([[2.8, y, 0], [3.1, y, 0]]), ctx.stroke());
        const [lx, ly] = see(0, -1.05, 0);
        ctx.textAlign = 'center';
        ctx.fillText('5.2 m', lx, ly + 14);
        const [hx, hy] = see(3.15, 0.9, 0);
        ctx.textAlign = 'left';
        ctx.fillText('2.5 m', hx + 6, hy);
        ctx.globalAlpha = 1;
      }

      const faces = pieces
        .map(({ corners, middle, from, turns }, i) => {
          const start = (i / pieces.length) * 0.86;
          const k = isStill.current ? Number(shown > start + 0.1) : smooth((shown - start) / 0.14);
          const spin = (1 - k) * turns;
          const [c, s] = [Math.cos(spin), Math.sin(spin)];
          const at = corners.map(([x, y, z]) => {
            const [dx, dy, dz] = [x - middle[0], y - middle[1], z - middle[2]];
            return see(middle[0] + from[0] * (1 - k) + dx * c + dy * s, middle[1] + from[1] * (1 - k) + dy * c - dx * s, middle[2] + from[2] * (1 - k) + dz);
          });
          const [a, b, d] = at;
          const [ux, uy, uz, vx, vy, vz] = [b[0] - a[0], a[1] - b[1], (b[2] - a[2]) * metre, d[0] - a[0], a[1] - d[1], (d[2] - a[2]) * metre];
          const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
          const flip = (n[2] < 0 ? -1 : 1) / (Math.hypot(...n) || 1);
          const lit = clamp(0.5 + 0.55 * (n[0] * -0.45 + n[1] * 0.75 + n[2] * 0.5) * flip);
          return { at, k, lit, depth: (a[2] + b[2] + d[2]) / 3 };
        })
        .sort((a, b) => a.depth - b.depth);
      // Once the real boat is showing through, this one steps aside.
      const solid = target?.afloat ? 1 - smooth((opening - 1.0) / 0.3) : 1 - leaving;
      for (const { at, k, lit } of faces) {
        ctx.globalAlpha = clamp(k * 3) * solid;
        ctx.fillStyle = ctx.strokeStyle = `rgb(${168 + 87 * lit} ${196 + 59 * lit} ${240 + 15 * lit})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(at[0][0], at[0][1]);
        ctx.lineTo(at[1][0], at[1][1]);
        ctx.lineTo(at[2][0], at[2][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // The drawing floods, and under the waterline is the real page.
      const flood = clamp((opening - FLOOD[0]) / (FLOOD[1] - FLOOD[0]));
      if (flood > 0) {
        const level = h + 50 - (h + 130) * flood * flood * (3 - 2 * flood);
        const wave = (x: number) => level + Math.sin(x * 0.006 + time * 3.1) * 20 + Math.sin(x * 0.017 - time * 4.3) * 9 + Math.sin(x * 0.041 + time * 6) * 3;
        ctx.beginPath();
        ctx.moveTo(0, h + 60);
        for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, wave(x));
        ctx.lineTo(w + 8, h + 60);
        ctx.closePath();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = '#000';
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineWidth = 7;
        ctx.strokeStyle = 'rgb(255 255 255 / 0.92)';
        ctx.beginPath();
        for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, wave(x));
        ctx.stroke();
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const over = loading.outcome !== 'loading' || skipped.current || now - began > PATIENCE;
      const real = over ? 1 : loading.progress * 0.99;
      shown = Math.min(real, shown + dt / (skipped.current ? 0.25 : least));
      if (percent.current) percent.current.textContent = `${Math.floor(shown * 100)}%`;
      if (over && shown >= 1) {
        if (!opening) {
          target = sea.current?.berth() ?? null;
          el.classList.add('opening');
          document.documentElement.dataset.open = '';
          if (isStill.current) return close();
        }
        opening += dt;
        if (!landed && opening > FLIGHT) {
          landed = true;
          if (target?.afloat) sea.current?.land();
        }
        if (opening > FLOOD[1] + 0.05) return close();
      }
      draw(now);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    const close = () => {
      stop();
      setGone(true);
    };
    const skip = () => void (skipped.current = true);
    // Someone moving through the page by keyboard is already past the loader.
    const onFocus = (e: FocusEvent) => !el.contains(e.target as Node) && skip();
    const hold = (e: Event) => e.preventDefault();
    document.addEventListener('focusin', onFocus);
    window.addEventListener('resize', resize);
    el.addEventListener('wheel', hold, { passive: false });
    el.addEventListener('touchmove', hold, { passive: false });
    function stop() {
      cancelAnimationFrame(frame);
      document.removeEventListener('focusin', onFocus);
      window.removeEventListener('resize', resize);
      el.removeEventListener('wheel', hold);
      el.removeEventListener('touchmove', hold);
    }
    return stop;
  }, [loading, sea]);

  if (gone) return null;
  return (
    <div className="loader" ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      <img src="/brand/sailorlabs-horizontal-color-on-dark.svg" alt="" width="137" height="36" />
      <div className="work">
        <div role="progressbar" aria-label="Loading the sea" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(loading.progress * 100)}>
          <span ref={percent}>0%</span>
        </div>
        <ul aria-hidden="true">
          {loading.steps.map((s) => (
            <li key={s.id} data-state={s.took !== undefined ? 'done' : s.began !== undefined ? 'now' : 'next'}>
              <span>{s.label}</span>
              <span>{s.took !== undefined ? `${Math.round(s.took)} ms` : s.began !== undefined && s.of > 1 ? `${s.done} of ${s.of}` : ''}</span>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="button" onClick={() => void (skipped.current = true)}>
        Skip
      </button>
    </div>
  );
}
