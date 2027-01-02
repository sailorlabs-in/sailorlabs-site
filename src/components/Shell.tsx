'use client';

import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { createLoading } from '../lib/loading';
import { createMusic } from '../lib/music';
import { createPilot, placeAt } from '../lib/pilot';
import { choose, chosen, useStill } from '../lib/settings';
import { DIVE, LOST } from '../sea/places';
import { DepthLine } from './DepthLine';
import { Header } from './Header';
import { Loader } from './Loader';
import { Measurements } from './Measurements';
import { OUT_NOTE } from './Out';
import { SeaContext } from './sea';

const MUSIC = 'sailorlabs:music';
const JUMP = 'sailorlabs:jump';

/**
 * Everything that stays while the pages change: the sea, the header, the depth line, the music and the settings. It's in the one
 * root layout, so following a link never takes any of it away.
 */
export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const place = placeAt(usePathname());
  const [pilot] = useState(createPilot);
  const [loading] = useState(createLoading);
  const canvas = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const player = useRef<ReturnType<typeof createMusic> | null>(null);
  const go = useRef(router);
  go.current = router;

  const [still, setStill] = useStill();
  const [jump, setJump] = useState(true);
  const [music, setMusic] = useState(false);
  const [blueprint, setBlueprint] = useState(false);

  // What was chosen on an earlier visit is only known here, in the browser.
  useEffect(() => setJump(chosen(JUMP) !== false), []);

  useEffect(() => pilot.choose({ still, jump, blueprint }), [pilot, still, jump, blueprint]);
  useEffect(
    () =>
      pilot.mount({
        canvas: canvas.current!,
        names: names.current!,
        loading,
        push: (href) => go.current.push(href, { scroll: false }),
      }),
    [pilot, loading],
  );

  const play = (on: boolean) => {
    player.current ??= createMusic(setMusic);
    player.current.set(on);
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

  // What you hear follows you down: the deeper you are, the more the water muffles it.
  useEffect(() => {
    if (!music) return;
    const timer = setInterval(() => player.current?.follow(pilot.sea.current?.heard() ?? { high: 1, night: false, working: 0, near: 0, whale: 0 }), 100);
    return () => clearInterval(timer);
  }, [music, pilot]);

  // The words change colour when the sweep reaches the sky, which takes it a moment.
  useEffect(() => {
    const root = document.documentElement;
    const timer = setTimeout(() => (blueprint ? (root.dataset.blueprint = '') : delete root.dataset.blueprint), blueprint && !still ? 1800 : 0);
    return () => clearTimeout(timer);
  }, [blueprint, still]);

  return (
    <SeaContext value={pilot}>
      {place !== LOST && (
        <a className="skip" href={place === DIVE ? '#blogforge' : '#made'}>
          {place === DIVE ? 'Skip to the products' : 'Skip to how it is made'}
        </a>
      )}
      <span id={OUT_NOTE} hidden>
        Opens in a new tab on a computer
      </span>
      <Loader loading={loading} still={still} sea={pilot.sea} />
      <div className="stage" aria-hidden="true">
        <canvas ref={canvas} tabIndex={-1} />
        <div className="names" ref={names} />
      </div>
      <Header
        settings={[
          {
            id: 'music',
            name: 'Music',
            does: 'Soft, and played live',
            on: music,
            onSwitch: () => {
              play(!music);
              choose(MUSIC, !music);
            },
          },
          { id: 'motion', name: 'Motion', does: 'The sea, animals and camera', on: !still, onSwitch: () => setStill(!still) },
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
      {children}
      <DepthLine still={still} />
      {blueprint && <Measurements sea={pilot.sea} />}
    </SeaContext>
  );
}
