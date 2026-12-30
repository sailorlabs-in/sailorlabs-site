import { useEffect, useState, type RefObject } from 'react';
import type { Sea } from '../sea/scene';

/** The title block of the blueprint: what this frame is really made of. */
export function Measurements({ sea }: { sea: RefObject<Sea | null> }) {
  const [now, setNow] = useState<ReturnType<Sea['stats']>>();

  useEffect(() => {
    const read = () => setNow(sea.current?.stats());
    read();
    const timer = setInterval(read, 400);
    return () => clearInterval(timer);
  }, [sea]);

  if (!now) return null;
  const rows = [
    ['Triangles in this frame', now.triangles.toLocaleString('en')],
    ['Draw calls', now.calls],
    ['Shader programs', now.programs],
    ['Animals', now.animals],
    ['Towers', now.towers],
    ['Pixels', `${now.width} × ${now.height}`],
    ...(now.fps ? [['Frames a second', Math.round(now.fps)]] : []),
  ];
  return (
    <aside className="measurements" aria-label="What this scene is made of">
      <dl>
        {rows.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
