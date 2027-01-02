import { approach, routeAt, type Stop } from '../sea/journey';
import { DIVE } from '../sea/places';
import { type Seat, seatIn, type StopName } from '../sea/stops';
import { STEPS } from './message';
import type { Page } from './pilot';
import { PRODUCTS } from './products';
import type { Spot } from './ticks';

/** Seconds that one tick takes when it goes through the surface. */
const CROSSING = 2.9;
/** And when it climbs all the way from the seabed, past the whale. */
const CLIMB = 4.2;

/** Everywhere a tick can take you in a section that may be taller than the screen. */
export function partsOf({ from, to }: Stop, wordsEnd: number, last: boolean): Spot[] {
  const screen = window.innerHeight;
  const end = last ? to : Math.min(to, wordsEnd + screen * 0.06 - screen);
  const found = [{ from, to: from }];
  while (end - found[found.length - 1].to > 24) {
    const next = Math.min(end, found[found.length - 1].to + screen * 0.75);
    found.push({ from: next, to: next });
  }
  return found;
}

/** The long page. It keeps the words, the links and the space for each picture, and tells the scene where those are. */
export function createDivePage(el: HTMLElement): Page {
  const stops = [...el.querySelectorAll<HTMLElement>('[data-stop]')];
  const slots = PRODUCTS.map(({ id }) => el.querySelector<HTMLElement>(`#${id} .slot`)!);
  const rooms = PRODUCTS.map(({ id }) => el.querySelector<HTMLElement>(`#${id} .room`)!);
  const holders = [...el.querySelectorAll<HTMLElement>('.hold')];
  const footer = el.querySelector('footer')!;
  const offers = [...el.querySelectorAll<HTMLElement>('#provide li')];
  const charms = offers.map((li) => li.querySelector<HTMLElement>('.charm')!);
  const desk = el.querySelector<HTMLElement>('.desk')!;
  const copies = stops.map((stop) => stop.querySelector<HTMLElement>('.copy')!);
  const steps = el.querySelectorAll<HTMLElement>('#message ol li');
  // The surface and "What we make" come before the first product.
  const first = stops.findIndex((stop) => stop.id === PRODUCTS[0].id);
  const message = stops.findIndex((stop) => stop.id === 'message');
  let seats: Partial<Record<StopName, Seat>> = {};
  let holds: Stop[] = stops.map(() => ({ from: 0, to: 0 }));
  /** How far to the left and right the words of each stop really go. Their boxes can be wider. */
  let reach: { left: number; right: number }[] = [];
  let screen = window.innerHeight;

  /** How far through the message's steps the page is, from 0 to 1. */
  const through = () => {
    const { from, to } = holds[message];
    return to - from < 2 ? 0 : Math.min(1, Math.max(0, (window.scrollY - from) / (to - from)));
  };
  const middle = (box: DOMRect) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2, width: box.width });

  return {
    place: DIVE,
    el,
    // Opening "What else it does" makes the words taller without moving the page.
    watch: holders,

    measure() {
      screen = window.innerHeight;
      // Copy taller than the screen parks with its last line in view, once you've scrolled past the rest.
      for (const hold of holders) hold.style.top = `${Math.min(0, screen - hold.offsetHeight)}px`;
      const end = Math.max(0, document.documentElement.scrollHeight - screen);
      holds = stops.map((stop) => {
        const from = Math.min(end, stop.getBoundingClientRect().top + window.scrollY);
        return { from, to: Math.min(end, Math.max(from, from + stop.offsetHeight - screen)) };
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
      // Words on their way in or out are tilted, which would make them look narrower.
      el.dataset.flat = '';
      const range = document.createRange();
      reach = copies.map((copy) => {
        let [left, right] = [Infinity, -Infinity];
        const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          range.selectNodeContents(walk.currentNode);
          for (const box of range.getClientRects()) if (box.width > 1) [left, right] = [Math.min(left, box.left), Math.max(right, box.right)];
        }
        return { left, right };
      });
      delete el.dataset.flat;
    },

    move() {
      stops.forEach((stop, i) => {
        const far = approach(window.scrollY, holds[i], screen);
        stop.style.setProperty('--coming', Math.max(0, far).toFixed(3));
        stop.style.setProperty('--going', Math.max(0, -far).toFixed(3));
      });
      const step = Math.min(STEPS.length - 1, Math.floor(through() * STEPS.length));
      steps.forEach((li, i) => li.toggleAttribute('data-now', i === step));
    },

    topOf: (id) => holds[stops.findIndex((stop) => stop.id === id)]?.from ?? null,

    along() {
      const i = Math.max(0, holds.findLastIndex(({ from }) => from <= window.scrollY + 1));
      const next = holds[i + 1];
      return i + (next ? (window.scrollY - holds[i].from) / Math.max(1, next.from - holds[i].from) : 0);
    },

    spots: () =>
      stops.flatMap((stop, i): Spot[] => {
        const { from, to } = holds[i];
        const hold = stop.querySelector<HTMLElement>('.hold');
        if (hold) {
          const plays = i === message ? 6 : undefined;
          const more = hold.offsetHeight - screen;
          const slow = i === message ? CLIMB : undefined;
          return more > 2 ? [{ from, to: from, slow }, { from: from + more, to, plays }] : [{ from, to, plays, slow }];
        }
        const parts = partsOf(holds[i], copies[i].getBoundingClientRect().bottom + window.scrollY, i === stops.length - 1);
        // Through the surface, down at the start and up at the end, there's something to see on the way.
        if (i === 1 || i === stops.length - 1) parts[0].slow = CROSSING;
        return parts;
      }),

    dive() {
      const y = window.scrollY;
      const route = routeAt(y, holds);
      const near = Math.round(route);
      return {
        route,
        seats,
        words: { ...reach[near], top: copies[near].getBoundingClientRect().top, bottom: copies[near].getBoundingClientRect().bottom },
        // On a phone the letter covers the boats, so their names wait until it has gone by.
        names: footer.getBoundingClientRect().top < screen,
        sheets: slots.map((slot, i) => ({ ...middle(slot.getBoundingClientRect()), approach: approach(y, holds[i + first], screen) })),
        charms: charms.map((charm, i) => ({ ...middle(charm.getBoundingClientRect()), approach: approach(y, holds[first - 1], screen), hover: offers[i].matches(':hover') })),
        letter: { ...middle(desk.getBoundingClientRect()), approach: approach(y, holds[message], screen), progress: through(), steps: STEPS.length },
      };
    },

    /** Each line of the greeting and its buttons, or the letter. */
    covers(stop) {
      if (stop === 'contact') return [el.querySelector('#contact form')!.getBoundingClientRect()];
      const lines = document.createRange();
      lines.selectNodeContents(el.querySelector('#top p')!);
      return [...lines.getClientRects(), ...[...el.querySelectorAll('#top .button')].map((button) => button.getBoundingClientRect())];
    },
  };
}
