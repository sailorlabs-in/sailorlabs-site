import { useEffect, useRef, useSyncExternalStore } from 'react';
import { PRODUCTS } from '../lib/products';
import { createRope } from '../lib/rope';
import { DIVE } from '../sea/places';
import type { Sea } from '../sea/scene';
import { Go, useSea } from './sea';

const STOPS = [
  ['top', 'Surface'],
  ['provide', 'What we make'],
  ...PRODUCTS.map((p) => [p.id, p.name]),
  ['projects', 'Smaller works'],
  ['questions', 'Questions'],
  ['message', 'One message'],
  ['contact', 'Contact'],
];
const TICKS = 10;
const RANGE = 24;

/**
 * A sounding line, the way sailors measured depth: a reel, a rope and a lead. The rope really
 * hangs and swings. Under it, a sonar shows the animals that are really nearby.
 */
export function DepthLine({ still }: { still: boolean }) {
  const pilot = useSea();
  const nav = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const depth = useRef<HTMLSpanElement>(null);
  const { stop: current, label } = useSyncExternalStore(pilot.listen, pilot.now, pilot.now);

  useEffect(() => {
    const { sea } = pilot;
    const line = nav.current!;
    const face = canvas.current!;
    const ctx = face.getContext('2d')!;
    const root = document.documentElement;
    const wide = matchMedia('(min-width: 84.51rem)');
    const rope = createRope(26);
    const pointer = { x: -999, y: -999 };
    let [w, h, left, x, top, length] = [0, 0, 0, 0, 0, 0];
    let [at, goal, frame, last, listened] = [0, 0, 0, 0, 0];
    let readings: ReturnType<Sea['readings']> | undefined;
    let tint = 1;

    const measure = () => {
      goal = pilot.along() / (STOPS.length - 1);
      if (still) draw(0);
    };
    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio);
      w = face.clientWidth;
      h = face.clientHeight;
      face.width = w * ratio;
      face.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const box = line.getBoundingClientRect();
      left = face.getBoundingClientRect().left;
      x = box.left - left + box.width / 2;
      top = box.top;
      length = box.height;
      rope.reset(x, top - 34, top);
      measure();
    };

    function sonar(now: number, ink: string) {
      const cx = w - 72;
      const cy = top + length + 82;
      const r = 50;
      if (w < 180 || h - top - length < (root.dataset.blueprint === undefined ? 170 : 210) || root.dataset.place !== 'under' || !readings || sea.current?.place !== DIVE) return;
      const near = readings.near[0];
      // A plate behind it, so fish and paper can pass and the words still read.
      ctx.fillStyle = 'rgb(7 23 58 / 0.86)';
      ctx.beginPath();
      ctx.roundRect(cx - r - 8, cy - r - 8, r * 2 + 16, r * 2 + (near ? 58 : 16), 6);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 7);
      ctx.fillStyle = 'rgb(7 23 58 / 0.72)';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.clip();
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      for (const ring of [1 / 3, 2 / 3]) (ctx.beginPath(), ctx.arc(cx, cy, r * ring, 0, 7), ctx.stroke());
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r);
      ctx.stroke();
      const beam = still ? 0 : (now / 2600) * Math.PI * 2;
      if (!still) {
        const sweep = ctx.createConicGradient(beam, cx, cy);
        sweep.addColorStop(0, 'rgb(125 255 230 / 0)');
        sweep.addColorStop(0.7, 'rgb(125 255 230 / 0)');
        sweep.addColorStop(1, 'rgb(125 255 230 / 0.75)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = sweep;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
      ctx.fillStyle = '#7dffe6';
      for (const s of readings.near) {
        if (Math.hypot(s.across, s.ahead) > RANGE) continue;
        const a = Math.atan2(-s.ahead, s.across);
        const since = ((((beam - a) / (Math.PI * 2)) % 1) + 1) % 1;
        ctx.globalAlpha = still ? 1 : 0.25 + 0.75 * (1 - since) ** 2;
        ctx.beginPath();
        ctx.arc(cx + (s.across / RANGE) * r, cy - (s.ahead / RANGE) * r, 3, 0, 7);
        ctx.fill();
      }
      ctx.restore();
      if (!near) return;
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = '600 14px "Atkinson Hyperlegible Next Variable", sans-serif';
      ctx.fillText(near.name, cx, cy + r + 20);
      ctx.font = '14px "Atkinson Hyperlegible Next Variable", sans-serif';
      ctx.fillText(`${Math.round(near.distance)} m away`, cx, cy + r + 37);
    }

    function draw(dt: number, now = 0) {
      // Another page can be a long way along, and the rope pays out to it while the camera travels.
      at += (goal - at) * (still ? 1 : 1 - Math.exp(-(Math.abs(goal - at) > 0.15 ? 4 : 30) * dt));
      const day = (root.dataset.place ?? 'day') === 'day' && root.dataset.blueprint === undefined;
      tint += ((day ? 1 : 0) - tint) * (still ? 1 : 1 - Math.exp(-10 * dt));
      const ink = `rgb(${169 - 158 * tint} ${205 - 174 * tint} ${255 - 180 * tint})`;
      const bright = `rgb(${255 - 245 * tint} ${255 - 153 * tint} 255)`;
      if (sea.current && (!readings || now - listened > 120 || still)) {
        readings = sea.current.readings();
        listened = now;
      }
      ctx.clearRect(0, 0, w, h);

      // The scale it's read against
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i <= (STOPS.length - 1) * TICKS; i++) {
        const y = top + (i / ((STOPS.length - 1) * TICKS)) * length;
        ctx.moveTo(x + 12, y);
        ctx.lineTo(x + (i % TICKS === 0 ? 24 : i % 5 === 0 ? 19 : 16), y);
      }
      ctx.stroke();
      ctx.globalAlpha = 0.4;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(x, top + at * length);
      ctx.lineTo(x, top + length);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      const reach = 34 + at * length;
      if (still) rope.hang(reach);
      else rope.step(dt, reach, now / 1000, pointer);
      const p = rope.points;
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.beginPath();
      p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // The lay of the rope, sliding down as it pays out
      ctx.strokeStyle = day ? '#6f9ff0' : '#3d6fc0';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 5]);
      ctx.lineDashOffset = -reach;
      ctx.stroke();
      ctx.setLineDash([]);

      // The reel
      ctx.save();
      ctx.translate(x, top - 34);
      ctx.rotate(reach / 9);
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, 7);
      ctx.fill();
      ctx.strokeStyle = day ? '#fff' : '#0b1f4b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI;
        ctx.moveTo(Math.cos(a) * 7.5, Math.sin(a) * 7.5);
        ctx.lineTo(-Math.cos(a) * 7.5, -Math.sin(a) * 7.5);
      }
      ctx.stroke();
      ctx.restore();

      // The lead, folded from four faces
      const [end, before] = [p[p.length - 1], p[p.length - 3]];
      ctx.save();
      ctx.translate(end.x, end.y);
      ctx.rotate(Math.atan2(end.y - before.y, end.x - before.x) - Math.PI / 2);
      const facet = (points: number[][], fill: string) => {
        ctx.beginPath();
        points.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      };
      facet([[0, -6], [-9, 17], [0, 12]], bright);
      facet([[0, -6], [9, 17], [0, 12]], day ? '#0b4fd0' : '#a9cdff');
      facet([[-9, 17], [0, 27], [0, 12]], day ? '#3d8bff' : '#cfe2ff');
      facet([[9, 17], [0, 27], [0, 12]], day ? '#0b1f4b' : '#7fb0f5');
      ctx.restore();
      if (mark.current) mark.current.style.transform = `translate(${end.x - w}px, ${end.y + 9}px) translateY(-50%)`;
      if (depth.current && readings) {
        const text = root.dataset.place === 'under' ? `${readings.depth.toFixed(1)} m` : '0 m';
        if (depth.current.textContent !== text) depth.current.textContent = text;
      }
      sonar(now, ink);
    }

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
      last = now;
      draw(dt, now);
    };
    const begin = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!wide.matches) return;
      resize();
      if (!still) frame = requestAnimationFrame(loop);
    };
    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX - left;
      pointer.y = e.clientY;
    };
    measure();
    begin();
    // Without motion nothing redraws by itself, so follow the places the scene reports.
    const watch = new MutationObserver(() => still && wide.matches && draw(0));
    watch.observe(root, { attributes: true, attributeFilter: ['data-place', 'data-sea', 'data-blueprint'] });
    wide.addEventListener('change', begin);
    window.addEventListener('scroll', measure, { passive: true });
    const forget = pilot.listen(measure);
    window.addEventListener('resize', begin);
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      wide.removeEventListener('change', begin);
      window.removeEventListener('scroll', measure);
      forget();
      window.removeEventListener('resize', begin);
      window.removeEventListener('pointermove', onPointer);
    };
  }, [pilot, still]);

  return (
    <>
      <div className="sounding" aria-hidden="true">
        <canvas ref={canvas} />
        <div className="mark" ref={mark}>
          <b>{label ?? STOPS[current][1]}</b>
          <span ref={depth} />
        </div>
      </div>
      <nav className="line" ref={nav} aria-label="Stops">
        {STOPS.map(([id, name], i) => (
          <Go key={id} href={`/#${id}`} style={{ top: `${(i / (STOPS.length - 1)) * 100}%` }} aria-current={current === i ? 'location' : undefined}>
            <span>{name}</span>
          </Go>
        ))}
      </nav>
    </>
  );
}
