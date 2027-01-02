'use client';

import Image from 'next/image';
import { useCallback, useRef } from 'react';
import type { Tools } from '../lib/pilot';
import { GITHUB } from '../lib/products';
import { pageOf, SUBJECTS, subjectOf } from '../lib/studies';
import { createStudyPage } from '../lib/study-page';
import { Out } from './Out';
import { Go, usePage } from './sea';
import { Year } from './Year';

/** A page about one project. The words scroll by, and the sea behind takes the project apart to match. */
export function Study({ id }: { id: string }) {
  const { name, does, links, product, study } = subjectOf(id)!;
  const { intro, facts, parts, flow, strengths, limits } = study;
  const next = SUBJECTS[(SUBJECTS.findIndex((s) => s.id === id) + 1) % SUBJECTS.length];
  const main = useRef<HTMLElement>(null);
  usePage(main, useCallback((el: HTMLElement, tools: Tools) => createStudyPage(el, id, tools), [id]));

  return (
    <main ref={main} className="study">
      <section className="beat first" data-beat>
        <div className="words">
          <h1>{name}</h1>
          <p className="does">{intro}</p>
          <div className="links">
            {links.map((l, i) => (
              <Out key={l.url} className={i ? undefined : 'button'} href={l.url}>
                {l.label}
              </Out>
            ))}
          </div>
          <dl>
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="made" aria-labelledby="made-name">
        <div className="beat" data-beat>
          <div className="words">
            <h2 id="made-name">How it is made</h2>
            <p className="does">{does}</p>
            <p className="turn-me">It comes apart into {['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][parts.length]} pieces. Drag to turn it, or choose a piece to read about it.</p>
          </div>
        </div>
        {parts.map((p) => (
          <article key={p.id} className="beat" data-beat>
            <div className="words">
              <h3>{p.name}</h3>
              {p.madeWith !== p.name && <p className="made-with">{p.madeWith}</p>}
              <p>{p.does}</p>
            </div>
          </article>
        ))}
      </section>

      <section aria-labelledby="flow-name">
        {flow.steps.map((step, i) => (
          <div key={step.name} className="beat" data-beat>
            <div className="words">
              {i === 0 && <h2 id="flow-name">{flow.title}</h2>}
              <div className="step">
                <h3>
                  <span>{i + 1}</span> {step.name}
                </h3>
                <p>{step.says}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="verdict" data-beat aria-labelledby="verdict-name">
        <h2 id="verdict-name">An honest word</h2>
        <div className="sides">
          <div>
            <h3>What it does well</h3>
            <ul>
              {strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Where it stops</h3>
            <ul>
              {limits.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
        {product && (
          <figure>
            <Image src={product.shot} alt={product.alt} loading="lazy" unoptimized />
          </figure>
        )}
        <nav className="onward" aria-label="More projects">
          <Go href={pageOf(next.id)}>Next, {next.name}</Go>
          <Go href={`/#${product ? id : 'projects'}`}>Return to the dive</Go>
          <Out href={GITHUB}>All of our code</Out>
        </nav>
        <p className="colophon">© <Year /> SailorLabs</p>
      </section>
    </main>
  );
}
