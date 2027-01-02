'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { GITHUB } from '../lib/products';
import { useStill } from '../lib/settings';
import { pageOf, SUBJECTS, subjectOf } from '../lib/studies';
import { routeAt, type Stop } from '../sea/journey';
import type { StudyScene } from '../sea/study';
import type { Beat } from '../sea/tour';
import { Header } from './Header';
import { Year } from './Year';

/** A page about one project. The words scroll by, and the scene behind takes the project apart to match. */
export function Study({ id }: { id: string }) {
  const { name, does, links, product, study } = subjectOf(id)!;
  const { intro, facts, parts, pipes, flow, strengths, limits } = study;
  const next = SUBJECTS[(SUBJECTS.findIndex((s) => s.id === id) + 1) % SUBJECTS.length];

  const [still, setStill] = useStill();
  const [blueprint, setBlueprint] = useState(false);
  const isStill = useRef(still);
  isStill.current = still;
  const canvas = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const scene = useRef<StudyScene | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const page = main.current!;
    const stretches = [...page.querySelectorAll<HTMLElement>('[data-beat]')];
    const partAt = (part: string) => parts.findIndex((p) => p.id === part);
    const beats: Beat[] = [
      { show: 'closed' },
      { show: 'whole' },
      ...parts.map((_, at): Beat => ({ show: 'part', at })),
      ...flow.steps.map((_, at): Beat => ({ show: 'flow', at })),
      { show: 'rest' },
    ];
    let holds: Stop[] = [];
    let covered = 0;
    let cancelled = false;
    let made: StudyScene | null = null;
    root.dataset.place = 'under';

    /** Each stretch has the scene to itself while its middle is near the middle of the screen. */
    const measure = () => {
      const screen = window.innerHeight;
      covered = document.querySelector('.header')!.clientHeight;
      holds = stretches.map((el, i) => {
        const box = el.getBoundingClientRect();
        const middle = box.top + window.scrollY + box.height / 2 - screen / 2;
        const slack = Math.max(0, box.height - screen) / 2 + screen * 0.1;
        return { from: i ? middle - slack : 0, to: middle + slack };
      });
      move();
    };
    const route = () => routeAt(window.scrollY, holds);
    const move = () => {
      const at = route();
      stretches.forEach((el, i) => el.style.setProperty('--far', Math.min(1, Math.abs(at - i)).toFixed(3)));
      made?.moved();
    };

    async function boot() {
      const { createStudy } = await import('../sea/study');
      if (cancelled || !canvas.current) return;
      made = createStudy(canvas.current, {
        still: isStill.current,
        parts,
        pipes: pipes.map(([a, b]) => [partAt(a), partAt(b)] as const),
        paths: flow.steps.map(({ along }) => along.map(partAt)),
        beats,
        print: product?.shot.src,
        company: study.company,
        deep: study.deep,
        route,
        header: () => covered,
        drift: () => Math.min(window.scrollY, holds[0].to) * Math.max(0, 1 - route()),
        onLabels(items) {
          items.forEach(({ x, y, show }, i) => {
            const node = names.current?.children[i] as HTMLElement | undefined;
            if (!node) return;
            node.style.opacity = show.toFixed(2);
            node.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
          });
        },
      });
      await made.warm();
      if (cancelled) return;
      scene.current = made;
      made.setStill(isStill.current);
      made.start();
      root.dataset.sea = 'on';
    }

    // Drag to turn the model, or click a part to read about it. The words keep their own clicks.
    let held: { x: number; y: number; far: number } | null = null;
    const open = (e: PointerEvent) => made && root.dataset.sea === 'on' && e.target instanceof Element && !e.target.closest('a, button, .words, .verdict');
    const onDown = (e: PointerEvent) => {
      if (e.button || !open(e)) return;
      held = { x: e.clientX, y: e.clientY, far: 0 };
      made!.hold(true);
    };
    const onMove = (e: PointerEvent) => {
      if (!made) return;
      if (e.pointerType === 'mouse') made.point((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
      if (held) {
        const [dx, dy] = [e.clientX - held.x, e.clientY - held.y];
        held = { x: e.clientX, y: e.clientY, far: held.far + Math.hypot(dx, dy) };
        made.turn(dx * 0.007, e.pointerType === 'mouse' ? dy * 0.004 : 0);
      } else if (e.pointerType === 'mouse') {
        page.style.cursor = open(e) ? (made.pick(e.clientX, e.clientY) >= 0 ? 'pointer' : 'grab') : '';
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!held || !made) return;
      const clicked = held.far < 6 && e.type === 'pointerup';
      held = null;
      made.hold(false);
      const part = clicked ? made.pick(e.clientX, e.clientY) : -1;
      if (part < 0) return;
      const { from, to } = holds[2 + part];
      window.scrollTo({ top: (from + to) / 2, behavior: isStill.current ? 'instant' : 'smooth' });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(page);
    window.addEventListener('scroll', move, { passive: true });
    window.addEventListener('resize', measure);
    page.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    // Without WebGL every word is still here, one after another.
    boot().catch((error: unknown) => {
      if (cancelled) return;
      console.warn('The 3D scene could not start, so the page is showing its words alone.', error);
      root.dataset.sea = 'off';
    });
    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener('scroll', move);
      window.removeEventListener('resize', measure);
      page.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      made?.dispose();
      scene.current = null;
      delete root.dataset.sea;
      delete root.dataset.place;
    };
  }, [parts, pipes, flow, product, study]);

  useEffect(() => scene.current?.setStill(still), [still]);
  useEffect(() => scene.current?.blueprint(blueprint), [blueprint]);

  return (
    <>
      <a className="skip" href="#made">
        Skip to how it is made
      </a>
      <div className="stage deep" aria-hidden="true">
        <canvas ref={canvas} tabIndex={-1} />
        <div className="part-names" ref={names}>
          {parts.map((p) => (
            <span key={p.id}>{p.name}</span>
          ))}
        </div>
      </div>
      <Header
        away
        settings={[
          { id: 'motion', name: 'Motion', does: 'The sea, the model and the camera', on: !still, onSwitch: () => setStill(!still) },
          { id: 'blueprint', name: 'Blueprint', does: 'The model as a line drawing', on: blueprint, onSwitch: () => setBlueprint(!blueprint) },
        ]}
      />
      <main ref={main} className="study">
        <section className="beat first" data-beat>
          <div className="words">
            <h1>{name}</h1>
            <p className="does">{intro}</p>
            <div className="links">
              {links.map((l, i) => (
                <a key={l.url} className={i ? undefined : 'button'} href={l.url}>
                  {l.label}
                </a>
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
            <a href={pageOf(next.id)}>
              Next, {next.name}
            </a>
            <a href={`/#${product ? id : 'projects'}`}>Return to the dive</a>
            <a href={GITHUB}>All of our code</a>
          </nav>
          <p className="colophon">© <Year /> SailorLabs</p>
        </section>
      </main>
    </>
  );
}
