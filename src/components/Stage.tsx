import { useEffect, useRef, type RefObject } from 'react';
import type { Loading } from '../lib/loading';
import { STEPS } from '../lib/message';
import { OFFERS } from '../lib/offers';
import { PRODUCTS, type Theme } from '../lib/products';
import { scrollByTicks, type Spot } from '../lib/ticks';
import { approach, routeAt, type Stop } from '../sea/journey';
import type { Place, Sea } from '../sea/scene';
import { type Seat, seatIn } from '../sea/stops';

interface Props {
  still: boolean;
  journey: RefObject<HTMLElement | null>;
  /** Filled in once the scene is ready, for the instruments and the letter. */
  sea: RefObject<Sea | null>;
  loading: Loading;
  theme: Theme;
  blueprint: boolean;
  /** Whether one tick of the wheel goes a whole section. */
  jump: boolean;
}

const THEMED = PRODUCTS.findIndex((p) => p.themes);

/**
 * One canvas behind the whole page. The page keeps the words, the links and the space for each
 * picture. The scene reads where those are and draws around them.
 */
export function Stage({ still, journey, sea, loading, theme, blueprint, jump }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const isStill = useRef(still);
  isStill.current = still;
  const jumps = useRef(jump);
  jumps.current = jump;
  const firstTheme = useRef(theme);
  firstTheme.current = theme;

  useEffect(() => {
    const root = document.documentElement;
    const stops = [...journey.current!.querySelectorAll<HTMLElement>('[data-stop]')];
    const slots = PRODUCTS.map(({ id }) => document.querySelector<HTMLElement>(`#${id} .slot`)!);
    const holders = journey.current!.querySelectorAll<HTMLElement>('.hold');
    const footer = journey.current!.querySelector('footer')!;
    const rooms = PRODUCTS.map(({ id }) => document.querySelector<HTMLElement>(`#${id} .room`)!);
    let seats: Record<string, Seat> = {};
    let holds: Stop[] = [];
    let screen = window.innerHeight;
    // The surface and "What we make" come before the first product.
    const first = stops.findIndex((el) => el.id === PRODUCTS[0].id);
    const offers = [...document.querySelectorAll<HTMLElement>('#provide li')];
    const charms = offers.map((el) => el.querySelector<HTMLElement>('.charm')!);
    const message = stops.findIndex((el) => el.id === 'message');
    const desk = document.querySelector<HTMLElement>('.desk')!;
    const words = stops.map((el) => el.querySelector<HTMLElement>('.copy')!);
    const steps = document.querySelectorAll<HTMLElement>('#message ol li');
    const names = [...labels.current!.children] as HTMLElement[];
    let cancelled = false;
    let made: Sea | null = null;

    /** How far through the message's steps the page is, from 0 to 1. */
    const through = () => {
      const { from, to } = holds[message];
      return to - from < 2 ? 0 : Math.min(1, Math.max(0, (window.scrollY - from) / (to - from)));
    };

    const measure = () => {
      screen = window.innerHeight;
      // Copy taller than the screen parks with its last line in view, once you've scrolled past the rest.
      for (const el of holders) el.style.top = `${Math.min(0, screen - el.offsetHeight)}px`;
      holds = stops.map((el) => {
        const from = el.getBoundingClientRect().top + window.scrollY;
        return { from, to: Math.max(from, from + el.offsetHeight - screen) };
      });
      // Where each room will be once its section has come to rest.
      seats = Object.fromEntries(
        rooms.map((room, i) => {
          const hold = room.parentElement!;
          const [box, from] = [room.getBoundingClientRect(), hold.getBoundingClientRect()];
          const top = box.top - from.top + Math.min(0, screen - hold.offsetHeight);
          return [PRODUCTS[i].id, seatIn({ left: box.left, top, width: box.width, height: box.height }, window.innerWidth, screen, i % 2 ? -1 : 1)];
        }),
      );
      names.forEach((el) => (el.dataset.wide = String(el.offsetWidth)));
      move();
    };
    const move = () => {
      stops.forEach((el, i) => {
        const far = approach(window.scrollY, holds[i], screen);
        el.style.setProperty('--coming', Math.max(0, far).toFixed(3));
        el.style.setProperty('--going', Math.max(0, -far).toFixed(3));
      });
      const step = Math.min(STEPS.length - 1, Math.floor(through() * STEPS.length));
      steps.forEach((el, i) => el.toggleAttribute('data-now', i === step));
      // On a phone the letter covers the boats, so their names wait until it has gone by.
      if (labels.current) labels.current.style.visibility = footer.getBoundingClientRect().top < screen ? '' : 'hidden';
      if (made) made.moved();
      else root.dataset.place = window.scrollY > screen * 0.6 ? 'under' : 'day';
    };
    const view = () => {
      const paper = desk.getBoundingClientRect();
      const route = routeAt(window.scrollY, holds);
      return {
        route,
        seats,
        words: words[Math.round(route)].getBoundingClientRect().top,
        sheets: slots.map((slot, i) => {
          const box = slot.getBoundingClientRect();
          return {
            x: box.left + box.width / 2,
            y: box.top + box.height / 2,
            width: box.width,
            approach: approach(window.scrollY, holds[i + first], screen),
          };
        }),
        charms: charms.map((charm, i) => {
          const box = charm.getBoundingClientRect();
          return { x: box.left + box.width / 2, y: box.top + box.height / 2, width: box.width, approach: approach(window.scrollY, holds[first - 1], screen), hover: offers[i].matches(':hover') };
        }),
        letter: { x: paper.left + paper.width / 2, y: paper.top + paper.height / 2, width: paper.width, approach: approach(window.scrollY, holds[message], screen), progress: through(), steps: STEPS.length },
      };
    };

    /** What covers the open sea: each line of the greeting and its buttons, or the letter. */
    const covers = {
      top: () => {
        const lines = document.createRange();
        lines.selectNodeContents(document.querySelector('#top p')!);
        return [...lines.getClientRects(), ...[...document.querySelectorAll('#top .button')].map((el) => el.getBoundingClientRect())];
      },
      contact: () => [document.querySelector('#contact form')!.getBoundingClientRect()],
    };

    /** Everywhere a tick of the wheel can take you: each section, and further down any that's taller than the screen. */
    const spots = () =>
      stops.flatMap((el, i): Spot[] => {
        const { from, to } = holds[i];
        const hold = el.querySelector<HTMLElement>('.hold');
        if (hold) {
          const plays = i === message ? 6 : undefined;
          const more = hold.offsetHeight - screen;
          return more > 2 ? [{ from, to: from }, { from: from + more, to, plays }] : [{ from, to, plays }];
        }
        const last = i === stops.length - 1 ? to : Math.min(to, words[i].getBoundingClientRect().bottom + window.scrollY + screen * 0.06 - screen);
        const found = [{ from, to: from }];
        while (last - found[found.length - 1].to > 24) {
          const next = Math.min(last, found[found.length - 1].to + screen * 0.75);
          found.push({ from: next, to: next });
        }
        return found;
      });
    // Without the scene, or with Motion or Scroll jump off, the page scrolls like any other.
    const noTicks = scrollByTicks(spots, () => root.dataset.sea === 'on' && !isStill.current && jumps.current);

    const point = (e: PointerEvent, splash: boolean) =>
      made?.steer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2, splash);
    const onMove = (e: PointerEvent) => e.pointerType === 'mouse' && point(e, false);
    const onDown = (e: PointerEvent) => point(e, true);
    const onLeave = () => made?.release();

    async function boot() {
      loading.begin('engine');
      const { createSea } = await import('../sea/scene');
      if (cancelled || !canvas.current) return;
      loading.report('engine', 1);
      loading.begin('build');
      // Let the loader draw that before the busy part.
      await new Promise((done) => setTimeout(done, 16));
      if (cancelled) return;
      made = createSea(canvas.current, {
        still: isStill.current,
        look: PRODUCTS[THEMED].themes![0].look,
        prints: PRODUCTS.map(({ name, shot, token, themes }) => ({ name, token, image: (themes ? firstTheme.current.shot : shot).src, aspect: shot.width / shot.height })),
        charms: OFFERS.map((o) => o.id),
        view,
        onLabels(items) {
          // The nearest boat's name stays by its boat. One that would be printed over another moves up.
          const placed: { x: number; y: number; half: number }[] = [];
          items
            .map((item, i) => ({ ...item, i }))
            .sort((a, b) => a.away - b.away)
            .forEach(({ x, y, i }) => {
              const half = Number(names[i].dataset.wide) / 2 + 6;
              let top = y;
              for (const p of placed.sort((a, b) => b.y - a.y)) if (Math.abs(p.x - x) < p.half + half && Math.abs(p.y - top) < 30) top = p.y - 30;
              placed.push({ x, y: top, half });
              names[i].style.transform = `translate(${x}px, ${top}px) translate(-50%, -100%)`;
            });
        },
        words: (stop) => covers[stop](),
        onPlace: (place: Place) => void (root.dataset.place = place),
      });
      loading.report('build', 1);
      await made.warm(loading.report);
      if (cancelled) return;
      sea.current = made;
      (window as unknown as { __sea?: Sea }).__sea = made; // for the browser checks in scripts
      made.dress(firstTheme.current.look);
      made.setStill(isStill.current);
      made.start();
      root.dataset.sea = 'on';
      loading.finish('ready');
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(journey.current!);
    // Opening "What else it does" makes the words taller without moving the page.
    holders.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', move, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', onDown);
    root.addEventListener('pointerleave', onLeave);
    // Without WebGL the page keeps its own pictures and background, and everything still works.
    boot().catch((error: unknown) => {
      if (cancelled) return;
      console.warn('The 3D scene could not start, so the page is showing its pictures instead.', error);
      root.dataset.sea = 'off';
      loading.finish('failed');
    });

    return () => {
      cancelled = true;
      noTicks();
      observer.disconnect();
      window.removeEventListener('scroll', move);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointerleave', onLeave);
      made?.dispose();
      sea.current = null;
      delete root.dataset.sea;
      delete root.dataset.place;
    };
  }, [journey, sea, loading]);

  useEffect(() => sea.current?.setStill(still), [sea, still]);
  useEffect(() => sea.current?.blueprint(blueprint), [sea, blueprint]);
  useEffect(() => {
    sea.current?.dress(theme.look);
    void sea.current?.reprint(THEMED, theme.shot.src);
  }, [sea, theme]);

  return (
    <div className="stage" aria-hidden="true">
      <canvas ref={canvas} tabIndex={-1} />
      <div className="boat-names" ref={labels}>
        {PRODUCTS.map(({ id, name }) => (
          <span key={id}>{name}</span>
        ))}
      </div>
    </div>
  );
}
