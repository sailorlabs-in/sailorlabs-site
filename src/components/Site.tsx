'use client';

import { useEffect, useRef, useState } from 'react';
import { dive } from '../lib/dive';
import { createLoading } from '../lib/loading';
import { createMusic } from '../lib/music';
import { GITHUB, PRODUCTS, PROJECTS } from '../lib/products';
import type { Sea } from '../sea/scene';
import { DepthLine } from './DepthLine';
import { Header } from './Header';
import { Letter } from './Letter';
import { Loader } from './Loader';
import { Measurements } from './Measurements';
import { Message } from './Message';
import { ProductStop } from './ProductStop';
import { Provide } from './Provide';
import { Questions } from './Questions';
import { Stage } from './Stage';

const STILL = 'sailorlabs:still';
const MUSIC = 'sailorlabs:music';
const JUMP = 'sailorlabs:jump';
const THEMES = PRODUCTS.flatMap((p) => p.themes ?? []);

/** The visitor's own choice, or null when they haven't made one. Private windows can refuse storage. */
function chosen(what: string) {
  try {
    const kept = localStorage.getItem(what);
    return kept === null ? null : kept === 'true';
  } catch {
    return null;
  }
}

function choose(what: string, on: boolean) {
  try {
    localStorage.setItem(what, String(on));
  } catch {
    // It still works for this visit.
  }
}

export function Site() {
  const [still, setStill] = useState(false);
  const [jump, setJump] = useState(true);
  const [music, setMusic] = useState(false);
  const player = useRef<ReturnType<typeof createMusic> | null>(null);
  const journey = useRef<HTMLElement>(null);
  const sea = useRef<Sea | null>(null);
  const [loading] = useState(createLoading);
  const [theme, setTheme] = useState(0);
  const [blueprint, setBlueprint] = useState(false);

  useEffect(() => {
    const kept = chosen(STILL);
    if (kept !== null) return setStill(kept);
    const prefers = matchMedia('(prefers-reduced-motion: reduce)');
    const follow = () => setStill(prefers.matches);
    follow();
    prefers.addEventListener('change', follow);
    return () => prefers.removeEventListener('change', follow);
  }, []);

  useEffect(() => setJump(chosen(JUMP) !== false), []);

  useEffect(() => void (document.documentElement.dataset.still = String(still)), [still]);

  const play = (on: boolean) => {
    player.current ??= createMusic(setMusic);
    player.current.set(on);
  };

  const switchMusic = () => {
    play(!music);
    choose(MUSIC, !music);
  };

  // Music is on unless it was turned off last time. Most browsers hold any sound back until the
  // first click, tap or key, so if it can't start now, it starts then.
  useEffect(() => {
    if (chosen(MUSIC) === false) return;
    const signs = ['click', 'touchend', 'keydown'];
    const stop = () => signs.forEach((type) => window.removeEventListener(type, first, true));
    const first = (e: Event) => {
      stop();
      // The Music switch speaks for itself.
      if (!(e.target instanceof Element && e.target.closest('[data-setting="music"]'))) play(true);
    };
    signs.forEach((type) => window.addEventListener(type, first, true));
    play(true);
    return () => {
      stop();
      player.current?.dispose();
      player.current = null;
    };
  }, []);

  // The deeper you are, the more the water muffles it.
  useEffect(() => {
    if (!music) return;
    const timer = setInterval(() => player.current?.sink((sea.current?.readings().depth ?? 0) / 42), 300);
    return () => clearInterval(timer);
  }, [music]);

  // The words change colour when the sweep reaches the sky, which takes it a moment.
  useEffect(() => {
    const root = document.documentElement;
    const timer = setTimeout(() => (blueprint ? (root.dataset.blueprint = '') : delete root.dataset.blueprint), blueprint && !still ? 1800 : 0);
    return () => clearTimeout(timer);
  }, [blueprint, still]);

  return (
    <>
      <a className="skip" href="#blogforge">
        Skip to the products
      </a>
      <Loader loading={loading} still={still} sea={sea} />
      <Stage still={still} journey={journey} sea={sea} loading={loading} theme={THEMES[theme]} blueprint={blueprint} jump={jump} />
      <Header
        settings={[
          { id: 'music', name: 'Music', does: 'Soft, and played live', on: music, onSwitch: switchMusic },
          {
            id: 'motion',
            name: 'Motion',
            does: 'The sea, animals and camera',
            on: !still,
            onSwitch: () => {
              setStill(!still);
              choose(STILL, !still);
            },
          },
          {
            id: 'jump',
            name: 'Scroll jump',
            does: still ? 'Needs Motion turned on' : 'One scroll, one section',
            on: jump && !still,
            disabled: still,
            onSwitch: () => {
              setJump(!jump);
              choose(JUMP, !jump);
            },
          },
          { id: 'blueprint', name: 'Blueprint', does: 'The whole sea as a line drawing', on: blueprint, onSwitch: () => setBlueprint(!blueprint) },
        ]}
      />
      <main ref={journey} className="journey">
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
                  if (still || e.detail === 0) return; // Keyboard and reduced motion get the plain jump.
                  e.preventDefault();
                  dive(document.getElementById('provide')!);
                }}
              >
                Begin the dive
              </a>
              <a className="button" href={GITHUB}>
                Visit our GitHub
              </a>
            </div>
          </div>
        </section>

        <Provide />

        {PRODUCTS.map((p) => (
          <ProductStop key={p.id} product={p} theme={theme} onTheme={setTheme} />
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
                    {p.links.map((l) => (
                      <a key={l.url} href={l.url} aria-label={`${l.label}, ${p.name}`}>
                        {l.label}
                      </a>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Questions onOpen={(question) => sea.current?.answer(question)} />
        <Message />

        <section id="contact" className="stop contact" data-stop aria-labelledby="contact-name">
          <div className="copy">
            <h2 id="contact-name">Send us word</h2>
            <p className="does">If you have found a bug, run into difficulty, or thought of an idea for one of these, we would be glad to hear from you.</p>
            <Letter onSent={() => sea.current?.send()} />
          </div>
          <footer>
            <nav aria-label="Footer">
              {PRODUCTS.map((p) => (
                <a key={p.id} href={p.url}>
                  {p.name}
                </a>
              ))}
              <a href={GITHUB}>GitHub</a>
              <a href="#top">Return to daylight</a>
            </nav>
            <p>© 2026 SailorLabs</p>
          </footer>
        </section>
      </main>
      <DepthLine sea={sea} still={still} />
      {blueprint && <Measurements sea={sea} />}
    </>
  );
}
