import Image from 'next/image';
import type { Product } from '../lib/products';
import { pageOf } from '../lib/studies';
import { CopyButton } from './CopyButton';
import { Out } from './Out';
import { Go } from './sea';

interface Props {
  product: Product;
  /** Which of its themes is picked, for a product that has some. */
  theme?: number;
  onTheme?: (index: number) => void;
}

export function ProductStop({ product: p, theme = 0, onTheme }: Props) {
  const shot = p.themes?.[theme].shot ?? p.shot;
  return (
    <section id={p.id} className="stop product" data-stop aria-labelledby={`${p.id}-name`}>
      <div className="hold">
        <div className="copy">
          <h2 id={`${p.id}-name`}>{p.name}</h2>
          <p className="does">{p.does}</p>
          {p.themes && (
            <fieldset className="themes">
              <legend className="unseen">Theme</legend>
              {p.themes.map((t, i) => (
                <label key={t.name} style={{ '--body': t.look[0], '--a': t.look[1], '--b': t.look[2], '--c': t.look[3] } as React.CSSProperties}>
                  <input type="radio" name={`${p.id}-theme`} checked={i === theme} onChange={() => onTheme?.(i)} />
                  <span>{t.name}</span>
                </label>
              ))}
            </fieldset>
          )}
          <ul>
            {p.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <details className="more">
            <summary>What else it does</summary>
            <div>
              <ul>
                {p.more.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <p>Made with {p.madeWith}.</p>
            </div>
          </details>
          {p.install && (
            <div className="install">
              <code>{p.install}</code>
              <CopyButton text={p.install}>Copy</CopyButton>
            </div>
          )}
          <div className="links">
            <Out className="button" href={p.url}>
              {p.action ?? `Open ${p.name}`}
            </Out>
            <Go href={pageOf(p.id)} aria-label={`How it is made, ${p.name}`}>
              How it is made
            </Go>
            {p.links.map((l) => (
              <Out key={l.url} href={l.url} aria-label={`${l.label}, ${p.name}`}>
                {l.label}
              </Out>
            ))}
          </div>
          <p className="access">{p.access}</p>
        </div>
        {/* The scene hangs its paper sheet over this space. Without WebGL the picture itself shows. */}
        <Out className="slot" href={p.url} style={{ '--aspect': shot.width / shot.height } as React.CSSProperties}>
          <Image src={shot} alt={p.alt} unoptimized />
        </Out>
        {/* Kept empty for the submarine, so it never parks on the words or the picture. */}
        <div className="room" aria-hidden="true" />
      </div>
    </section>
  );
}
