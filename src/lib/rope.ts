export interface Knot {
  x: number;
  y: number;
  /** Where it was a moment ago, which is all the memory a rope needs. */
  px: number;
  py: number;
}

const GRAVITY = 1500;

/** A rope of points that remember only where they were, pulled back to length after every step. */
export function createRope(count: number) {
  const points: Knot[] = Array.from({ length: count }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
  let before = -1;
  const anchor = { x: 0, y: 0 };

  function hang(reach: number) {
    points.forEach((p, i) => {
      p.x = p.px = anchor.x;
      p.y = p.py = anchor.y + (reach * i) / (count - 1);
    });
    before = reach;
  }

  return {
    points,
    /** Straight down and at rest. */
    hang,
    reset(x: number, y: number, to: number) {
      anchor.x = x;
      anchor.y = y;
      hang(before > 0 ? before : to - y);
    },
    /** One moment later, with this much rope let out. */
    step(dt: number, reach: number, time: number, pointer: { x: number; y: number }) {
      if (dt <= 0) return;
      const speed = before < 0 ? 0 : Math.max(-900, Math.min(900, (reach - before) / dt));
      // Rope let out is shared along its length, so it never bunches up at the end.
      const longer = before > 0 ? reach / before : 1;
      before = reach;
      const stretch = reach / (count - 1);
      for (let i = 1; i < count; i++) {
        const p = points[i];
        p.y = anchor.y + (p.y - anchor.y) * longer;
        p.py = anchor.y + (p.py - anchor.y) * longer;
        const [vx, vy] = [(p.x - p.px) * 0.985, (p.y - p.py) * 0.985];
        const down = i / (count - 1);
        // A slow current, and the water it's dragged through when you scroll.
        const push = Math.sin(time * 0.8 + p.y * 0.008) * 46 * down + Math.sin(time * 7 + p.y * 0.022) * speed * 0.9 * down;
        const [dx, dy] = [p.x - pointer.x, p.y - pointer.y];
        const near = Math.exp(-(dx * dx + dy * dy) / 1400) * 5200 * (dx < 0 ? -1 : 1);
        p.px = p.x;
        p.py = p.y;
        p.x += vx + (push + near) * dt * dt;
        p.y += vy + GRAVITY * dt * dt;
      }
      for (let pass = 0; pass < 24; pass++) {
        points[0].x = anchor.x;
        points[0].y = anchor.y;
        for (let i = 1; i < count; i++) {
          const [a, b] = [points[i - 1], points[i]];
          const [dx, dy] = [b.x - a.x, b.y - a.y];
          const far = Math.hypot(dx, dy) || 0.001;
          // The lead at the end is heavier than the rope above it.
          const give = i === 1 ? 1 : i === count - 1 ? 0.12 : 0.5;
          const off = (far - stretch) / far;
          b.x -= dx * off * give;
          b.y -= dy * off * give;
          a.x += dx * off * (1 - give);
          a.y += dy * off * (1 - give);
        }
      }
      points[0].x = anchor.x;
      points[0].y = anchor.y;
    },
  };
}
