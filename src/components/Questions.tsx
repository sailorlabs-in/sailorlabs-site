import { type CSSProperties, useEffect, useRef } from 'react';
import { QUESTIONS } from '../lib/questions';
import { Out } from './Out';

/** `onOpen` gets the open question, or -1. The octopus next door reacts to it. */
export function Questions({ onOpen }: { onOpen: (question: number) => void }) {
  const list = useRef<HTMLDivElement>(null);

  // Folded away while out of sight, so it drops open each time you arrive. Without scripts it's simply open.
  useEffect(() => {
    const el = list.current!;
    const observer = new IntersectionObserver(
      ([seen]) => {
        if (seen.intersectionRatio >= 0.2) el.removeAttribute('data-folded');
        else if (!seen.isIntersecting) el.setAttribute('data-folded', '');
      },
      { threshold: [0, 0.2] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="questions" className="stop questions" data-stop aria-labelledby="questions-name">
      <div className="copy">
        <h2 id="questions-name">Good questions</h2>
        <p className="does">Here are the short answers. The longer ones live in each project’s docs.</p>
        <div className="asked" ref={list}>
          {QUESTIONS.map((q, i) => (
            <details
              key={q.asks}
              name="questions"
              style={{ '--i': i } as CSSProperties}
              // Opening one closes another, so look at the whole list and not just this one.
              onToggle={() => onOpen([...list.current!.querySelectorAll('details')].findIndex((d) => d.open))}
            >
              <summary>{q.asks}</summary>
              <p>{q.answer}</p>
              {q.links.map((l) => (
                <Out key={l.url} href={l.url}>
                  {l.label}
                </Out>
              ))}
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
