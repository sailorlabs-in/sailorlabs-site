import { grow, MOULD_NAMES, type MouldName } from './grown';
import type { Mould } from './clay';

// Runs beside the page, in a worker. A whole reef takes long enough to grow to make the page stumble.

export type Delivery = { name: MouldName; level: number; mould: Mould };
self.onmessage = ({ data: levels }: MessageEvent<readonly number[]>) => {
  for (const [name, level] of MOULD_NAMES.flatMap((n) => levels.map((_, l) => [n, l] as const))) {
    const mould = grow(name, levels[level]);
    const { position, normal, tint, feel, index } = mould;
    // The numbers are handed over, not copied.
    self.postMessage({ name, level, mould } satisfies Delivery, { transfer: [position, normal, tint, feel, index].map((a) => a.buffer) });
  }
};
