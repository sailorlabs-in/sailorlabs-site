'use client';

import { useRef, useSyncExternalStore } from 'react';
import { dive } from '../lib/dive';
import { createDivePage } from '../lib/dive-page';
import { GITHUB, PRODUCTS, PROJECTS } from '../lib/products';
import { pageOf } from '../lib/studies';
import { Letter } from './Letter';
import { Message } from './Message';
import { Out } from './Out';
import { ProductStop } from './ProductStop';
import { Provide } from './Provide';
import { Questions } from './Questions';
import { Go, usePage, useSea } from './sea';
import { Year } from './Year';

/** The long page: every section of the dive, from the surface to the seabed and back up at night. */
export function Site() {
  const main = useRef<HTMLElement>(null);
  const pilot = useSea();
  usePage(main, createDivePage);
  const theme = useSyncExternalStore(pilot.listen, pilot.theme, () => 0);

  return (
    <main ref={main} className="journey">
      <section id="top" className="stop hero" data-stop>
        <div className="copy">
          <h1>
            {['Software,', 'launched', 'and kept', 'afloat.'].map((words, i) => (
              <span key={words} style={{ '--i': i } as React.CSSProperties}>
                {words}{' '}
              </span>
            ))}
          </h1>
          <p>
            SailorLabs makes software for the web: a blogging platform, an email editor, push notifications, chat, and neon
            themes for your code. Each one waits beneath the surface.
          </p>
          <div className="links">
            <a
              className="button primary"
              href="#provide"
              onClick={(e) => {
                if (document.documentElement.dataset.still === 'true' || e.detail === 0) return; // Keyboard and reduced motion get the plain jump.
                e.preventDefault();
                dive(document.getElementById('provide')!);
              }}
            >
              Begin the dive
            </a>
            <Out className="button" href={GITHUB}>
              Visit our GitHub
            </Out>
          </div>
        </div>
      </section>

      <Provide />

      {PRODUCTS.map((p) => (
        <ProductStop key={p.id} product={p} theme={theme} onTheme={pilot.dress} />
      ))}

      <section id="projects" className="stop projects" data-stop aria-labelledby="projects-name">
        <div className="copy">
          <h2 id="projects-name">Smaller works</h2>
          <p className="does">Lighter and earlier pieces, resting a little deeper. The code for each one is on GitHub.</p>
          <ul>
            {PROJECTS.map((p) => (
              <li key={p.name}>
                <h3>{p.name}</h3>
                <p>{p.does}</p>
                <div className="links">
                  <Go href={pageOf(p.id)} aria-label={`How it is made, ${p.name}`}>
                    How it is made
                  </Go>
                  {p.links.map((l) => (
                    <Out key={l.url} href={l.url} aria-label={`${l.label}, ${p.name}`}>
                      {l.label}
                    </Out>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Questions onOpen={(question) => pilot.sea.current?.answer(question)} />
      <Message />

      <section id="contact" className="stop contact" data-stop aria-labelledby="contact-name">
        <div className="copy">
          <h2 id="contact-name">Send us word</h2>
          <p className="does">If you have found a bug, run into difficulty, or thought of an idea for one of these, we would be glad to hear from you.</p>
          <Letter onSent={(sheet) => pilot.sea.current?.send(sheet) ?? false} />
        </div>
        <footer>
          <nav aria-label="Footer">
            {PRODUCTS.map((p) => (
              <Out key={p.id} href={p.url}>
                {p.name}
              </Out>
            ))}
            <Out href={GITHUB}>GitHub</Out>
            <Go href="/#top">Return to daylight</Go>
          </nav>
          <p>© <Year /> SailorLabs</p>
        </footer>
      </section>
    </main>
  );
}
