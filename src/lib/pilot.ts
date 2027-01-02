import { DIVE, LOST, type PlaceId } from '../sea/places';
import type { Front, Label, Sea } from '../sea/scene';
import type { Loading } from './loading';
import { OFFERS } from './offers';
import { PRODUCTS, THEMED, THEMES } from './products';
import { scrollByTicks, type Spot, type Ticks } from './ticks';
import { entryKey, keepScroll, keptScroll } from './visit';

/** How long the old words get to leave before the page is changed, in milliseconds. */
const LEAVE = 175;
/** How much of a trip has to be done before the new words come in, and before the wheel works again. */
const READABLE = 0.5;

/** What the pilot needs from whichever page is in front. See dive-page.ts and study-page.ts. */
export interface Page extends Front {
  el: HTMLElement;
  /** The name to write beside the lead of the sounding line, if it isn't the nearest stop's. */
  label?: string;
  /** Anything else that changes the layout when it grows. */
  watch?: Iterable<HTMLElement>;
  /** Works out where everything is. Runs when the layout changes. */
  measure(): void;
  /** Runs on every scroll, so it only reads what it has to. */
  move(): void;
  /** How far down the page a section starts, or null if there's no such section. */
  topOf(id: string): number | null;
  /** Where a tick of the wheel can go. */
  spots(): Spot[];
  /** How far along the dive this is: 2.5 is halfway from the third stop to the fourth. */
  along(): number;
  /** It deals with clicks on the scene by itself. */
  hands?: boolean;
  dispose?(): void;
}

/** What a page may use while it's in front. */
export interface Tools {
  sea(): Sea | null;
  still(): boolean;
}

interface Choices {
  still: boolean;
  jump: boolean;
  blueprint: boolean;
}

export interface Now {
  place: PlaceId;
  /** The nearest stop of the dive. */
  stop: number;
  label?: string;
}

interface Options {
  canvas: HTMLCanvasElement;
  /** Where names are written beside boats and parts. */
  names: HTMLElement;
  loading: Loading;
  /** Changes the page, without touching the scroll. */
  push(href: string): void;
}

/** The place behind an address. */
export const placeAt = (path: string): PlaceId => (path === '/' ? DIVE : (/^\/projects\/([a-z]+)\/?$/.exec(path)?.[1] ?? LOST));

/** Writes names over the scene, using the same few elements again and again. */
function createNames(box: HTMLElement) {
  const half = new Map<string, number>();
  const wide = (node: HTMLElement, text: string) => {
    if (!half.has(text)) half.set(text, node.offsetWidth / 2 + 6);
    return half.get(text)!;
  };
  // Another typeface arriving changes how wide they are.
  void document.fonts?.ready.then(() => half.clear());
  return (labels: Label[], apart: boolean) => {
    while (box.children.length < labels.length) box.append(document.createElement('span'));
    const nodes = box.children as HTMLCollectionOf<HTMLElement>;
    for (let i = labels.length; i < nodes.length; i++) nodes[i].style.opacity = '0';
    const placed: { x: number; y: number; half: number }[] = [];
    labels
      .map((label, i) => ({ ...label, node: nodes[i] }))
      .sort((a, b) => a.away - b.away)
      .forEach(({ text, x, y, show, node }) => {
        if (node.textContent !== text) node.textContent = text;
        node.style.opacity = show.toFixed(2);
        let top = y;
        if (apart) {
          // The nearest boat's name stays by its boat. One that would be printed over another moves up.
          const reach = wide(node, text);
          for (const p of placed.sort((a, b) => b.y - a.y)) if (Math.abs(p.x - x) < p.half + reach && Math.abs(p.y - top) < 30) top = p.y - 30;
          placed.push({ x, y: top, half: reach });
        }
        node.style.transform = `translate(${x}px, ${top}px) translate(-50%, -100%)`;
      });
  };
}

/**
 * Joins the pages to the sea behind them. There is one of these for the whole visit: pages come and go through `enter`, links ask
 * it to `depart`, and it alone starts the scene, reads the scroll and decides when the camera sets off. It knows nothing of React.
 */
export function createPilot() {
  /** Shared with the parts that read the scene every frame. */
  const sea: { current: Sea | null } = { current: null };
  let options: Options | null = null;
  /** The same one, while it's still warming up. */
  let built: Sea | null = null;
  let ticks: Ticks | null = null;
  let page: Page | null = null;
  /** Its step in the browser's history, and its address. */
  let key = '';
  let path = '';
  let choices: Choices = { still: false, jump: true, blueprint: false };
  let theme = 0;
  let now: Now = { place: DIVE, stop: 0 };
  const listeners = new Set<() => void>();

  /** Set while old words are on their way out and the address hasn't changed yet. */
  let leaving: { timer: ReturnType<typeof setTimeout> } | null = null;
  /** The next page was reached with the browser's own buttons, so it's met where it was left. */
  let back = false;
  let met: HTMLElement | null = null;
  /** The section an address asked for, and how far down it was. Fonts can still move it until the sea is up. */
  let asked: { id: string; y: number } | null = null;
  /** Where the dive was left, and the stop that was showing. */
  let left: { y: number; stop: number } | null = null;
  let release: ReturnType<typeof setTimeout> | undefined;
  let keeping: ReturnType<typeof setTimeout> | undefined;

  const root = () => document.documentElement;
  const running = () => sea.current !== null && root().dataset.sea === 'on';
  const tell = () => listeners.forEach((listen) => listen());
  const tools: Tools = { sea: () => (running() ? sea.current : null), still: () => choices.still };

  // ---- the page in front ----

  function measure() {
    page?.measure();
    moved();
  }

  function moved() {
    if (!page) return;
    page.move();
    if (sea.current) sea.current.moved();
    else root().dataset.place = page.place !== DIVE || window.scrollY > window.innerHeight * 0.6 ? 'under' : 'day';
    const stop = Math.round(page.along());
    if (now.place === page.place && now.stop === stop) return;
    now = { place: page.place, stop, label: page.label };
    tell();
  }

  const keep = () => {
    clearTimeout(keeping);
    keeping = undefined;
    if (page) keepScroll(key, window.scrollY);
  };
  function onScroll() {
    moved();
    keeping ??= setTimeout(keep, 250);
  }

  const jumpTo = (y: number) => window.scrollTo({ top: y, behavior: 'instant' });

  /** Turns the scene's layout on or off, and stays with the section that was being read. */
  function show(state: 'on' | 'off') {
    const spot = page?.el.querySelectorAll<HTMLElement>('[data-stop], [data-beat]');
    const reading = [...(spot ?? [])].findLast((el) => el.getBoundingClientRect().top <= 2);
    const before = reading?.getBoundingClientRect().top;
    root().dataset.sea = state;
    page?.measure();
    const y = asked && Math.abs(window.scrollY - asked.y) < 2 ? page?.topOf(asked.id) : null;
    asked = null;
    if (typeof y === 'number') jumpTo(y);
    else if (reading && window.scrollY > 0) {
      const shift = reading.getBoundingClientRect().top - before!;
      if (Math.abs(shift) > 1) jumpTo(window.scrollY + shift);
    }
    measure();
  }

  // ---- changing places ----

  function land() {
    clearTimeout(release);
    delete root().dataset.flight;
  }

  const hashOf = (hash: string) => decodeURIComponent(hash.slice(1));
  /** The stop an address points at, as in /#relayflow. Worked out without the page, which isn't there yet. */
  const stopOf = (hash: string) => Math.max(0, STOPS.indexOf(hashOf(hash)));

  /** For whoever can't see the page move: the heading is read out, and the keyboard carries on from there. */
  function focusOn(within: Element | null | undefined) {
    const heading = within?.querySelector<HTMLElement>('h1, h2, h3');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  /** Which stop of the dive is at a place on the page. */
  const stopAt = (y: number) => Math.max(0, STOPS.findLastIndex((id) => (page?.topOf(id) ?? Infinity) <= y + 2));

  /**
   * Takes the camera straight to another section of the long page. Scrolling there would rush every section past on the way, so the
   * words leave, the camera makes the trip by itself, and the page is moved on while nobody's reading it. Gives back whether it did.
   */
  function cross(y: number, then?: () => void): boolean {
    const stop = stopAt(y);
    if (!running() || choices.still || page?.place !== DIVE || stop === now.stop) return false;
    ticks?.stop();
    clearTimeout(leaving?.timer);
    clearTimeout(release);
    root().dataset.flight = 'out';
    sea.current!.fly(DIVE, stop);
    leaving = {
      timer: setTimeout(() => {
        leaving = null;
        jumpTo(y);
        root().dataset.flight = 'in';
        release = setTimeout(land, 2600);
        then?.();
      }, LEAVE),
    };
    return true;
  }

  /** Follows a link. The camera leaves at once, the words after it, and only then does the address change. Gives back whether it did. */
  function depart(href: string): boolean {
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || !page) return false;
    const place = placeAt(url.pathname);
    if (place === page.place && url.pathname === path) {
      const id = hashOf(url.hash);
      const y = id ? page.topOf(id) : 0;
      // Another section, picked while the last one was still on its way.
      const onward = y !== null && stopAt(y) !== now.stop;
      if (leaving && !onward) {
        // They changed their mind before the page changed, so the camera simply comes back.
        clearTimeout(leaving.timer);
        leaving = null;
        sea.current?.fly(place, Math.round(page.along()));
        land();
      }
      if (y === null) return false;
      if (url.hash !== location.hash) {
        keep();
        history.pushState(null, '', url.pathname + url.hash);
        key = entryKey();
      }
      const arrive = () => focusOn(id ? document.getElementById(id) : page?.el);
      if (cross(y, arrive)) return true;
      ticks?.stop();
      window.scrollTo({ top: y, behavior: choices.still ? 'instant' : 'smooth' });
      arrive();
      return true;
    }
    back = false;
    if (!running() || choices.still) return false;
    ticks?.stop();
    keep();
    clearTimeout(leaving?.timer);
    clearTimeout(release);
    root().dataset.flight = 'out';
    sea.current!.fly(place, stopOf(url.hash));
    leaving = {
      timer: setTimeout(() => {
        leaving = null;
        options?.push(href);
      }, LEAVE),
    };
    return true;
  }

  /** A page has been put in front of the sea. Runs before anything is painted. */
  function enter(make: (tools: Tools) => Page) {
    const mine = make(tools);
    const first = met === null;
    // In development React puts every page in twice, and the second time nobody has gone anywhere.
    const same = met === mine.el;
    met = mine.el;
    page = mine;
    key = entryKey();
    path = location.pathname;
    mine.measure();

    if (!same) {
      const kept = keptScroll(key);
      const again = first && (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type !== 'navigate';
      const id = hashOf(location.hash);
      let y = id ? mine.topOf(id) : 0;
      if ((back || again) && kept !== null) y = kept;
      // Returning to the section it was left at is returning to exactly there.
      else if (id && mine.place === DIVE && left && STOPS[left.stop] === id) y = left.y;
      if (y !== null && (!first || y > 0)) jumpTo(y);
      asked = first && id && y !== null && !again ? { id, y: window.scrollY } : null;
    }
    moved();
    const observer = new ResizeObserver(measure);
    observer.observe(mine.el);
    for (const el of mine.watch ?? []) observer.observe(el);

    built?.enter(mine);
    // Another link may have been followed while this page was still on its way. Then it's only passing through.
    if (!leaving) {
      if (running() && sea.current!.place !== mine.place) sea.current!.fly(mine.place, Math.round(mine.along()));
      if (running() && sea.current!.flying && sea.current!.progress < READABLE) {
        root().dataset.flight = 'in';
        clearTimeout(release);
        // Should the browser stop drawing for a while, the words still turn up.
        release = setTimeout(land, 2600);
      } else land();
    }
    // The section it opens at, or the page's own heading.
    if (!first && !same) focusOn(mine.place === DIVE ? document.getElementById(STOPS[Math.round(mine.along())]) : mine.el);
    back = false;

    return () => {
      observer.disconnect();
      if (mine.place === DIVE && page === mine) left = { y: lastY, stop: now.stop };
      mine.dispose?.();
      built?.leave(mine);
      if (page === mine) page = null;
    };
  }
  /** The page is already gone from under the scroll when it says goodbye, so this is kept from before. */
  let lastY = 0;

  // ---- what the visitor does ----

  const onPop = () => {
    ticks?.stop();
    if (location.pathname === path && page) {
      // A section of the same page.
      if (leaving) {
        clearTimeout(leaving.timer);
        leaving = null;
        sea.current?.fly(page.place, Math.round(page.along()));
        land();
      }
      key = entryKey();
      const kept = keptScroll(key);
      if (kept !== null && !cross(kept)) jumpTo(kept);
      return;
    }
    clearTimeout(leaving?.timer);
    leaving = null;
    keep();
    back = true;
  };
  const across = (e: PointerEvent) => [(e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2] as const;
  const onMove = (e: PointerEvent) => e.pointerType === 'mouse' && sea.current?.steer(...across(e), false);
  const onDown = (e: PointerEvent) => !page?.hands && sea.current?.steer(...across(e), true);
  const onLeave = () => sea.current?.release();
  const onAnyScroll = () => {
    lastY = window.scrollY;
    onScroll();
  };

  /** Starts the sea and everything that listens. Gives back how to stop it all. */
  function mount(given: Options) {
    options = given;
    const { canvas, loading } = given;
    let cancelled = false;
    let made: Sea | null = null;
    history.scrollRestoration = 'manual';
    ticks = scrollByTicks(
      () => page?.spots() ?? [],
      // Without the scene, or with Motion or Scroll jump off, the page scrolls like any other.
      () => running() && !choices.still && choices.jump,
      () => leaving !== null || ((sea.current?.flying ?? false) && sea.current!.progress < READABLE),
    );

    async function boot() {
      loading.begin('engine');
      const [{ createSea }, { MODELS }] = await Promise.all([import('../sea/scene'), import('./models')]);
      if (cancelled) return;
      loading.report('engine', 1);
      loading.begin('build');
      // Let the loader draw that before the busy part.
      await new Promise((done) => setTimeout(done, 16));
      if (cancelled) return;
      const write = createNames(given.names);
      built = made = createSea(canvas, {
        still: choices.still,
        start: page?.place ?? LOST,
        look: PRODUCTS[THEMED].themes![0].look,
        prints: PRODUCTS.map(({ name, shot, token, themes }) => ({ name, token, image: (themes ? THEMES[theme].shot : shot).src, aspect: shot.width / shot.height })),
        charms: OFFERS.map((o) => o.id),
        models: MODELS,
        onLabels: (labels) => write(labels, root().dataset.place === 'night'),
        onWater: (water) => void (root().dataset.place = water),
        onTrip: (done) => void (done >= READABLE && root().dataset.flight === 'in' && land()),
        onLost: (lost) => show(lost ? 'off' : 'on'),
      });
      loading.report('build', 1);
      if (page) made.enter(page);
      await made.warm(loading.report);
      if (cancelled) return;
      sea.current = made;
      (window as unknown as { __sea?: Sea }).__sea = made; // for the browser checks in scripts
      // The visitor may have gone somewhere else while it was loading. It starts where they are now.
      if (page) made.put(page.place, Math.round(page.along()));
      made.dress(THEMES[theme].look);
      made.blueprint(choices.blueprint);
      made.setStill(choices.still);
      show('on');
      performance.mark('sea:up');
      made.start();
      loading.finish('ready');
    }
    // Without WebGL the page keeps its own pictures and background, and everything still works.
    boot().catch((error: unknown) => {
      if (cancelled) return;
      console.warn('The 3D scene could not start, so the page is showing its pictures instead.', error);
      made?.dispose();
      built = sea.current = null;
      show('off');
      loading.finish('failed');
    });

    lastY = window.scrollY;
    window.addEventListener('scroll', onAnyScroll, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('popstate', onPop);
    window.addEventListener('pagehide', keep);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', onDown);
    root().addEventListener('pointerleave', onLeave);
    return () => {
      cancelled = true;
      clearTimeout(leaving?.timer);
      clearTimeout(keeping);
      clearTimeout(release);
      keeping = undefined;
      leaving = null;
      ticks?.dispose();
      ticks = null;
      window.removeEventListener('scroll', onAnyScroll);
      window.removeEventListener('resize', measure);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pagehide', keep);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      root().removeEventListener('pointerleave', onLeave);
      made?.dispose();
      built = sea.current = null;
      options = null;
      delete root().dataset.sea;
      delete root().dataset.flight;
    };
  }

  return {
    mount,
    sea,
    enter,
    depart,
    /** A link is being pointed at, so its place can be got ready. */
    ready: (href: string) => sea.current?.ready(placeAt(new URL(href, location.href).pathname)),
    choose(next: Choices) {
      const before = choices;
      choices = next;
      if (before.still !== next.still) {
        sea.current?.setStill(next.still);
        if (next.still) {
          ticks?.stop();
          land();
        }
        measure();
      }
      if (before.blueprint !== next.blueprint) sea.current?.blueprint(next.blueprint);
    },
    /** Which theme the city wears while its section is in view. Kept here, so that it's still worn when you come back. */
    theme: () => theme,
    dress(index: number) {
      theme = index;
      sea.current?.dress(THEMES[index].look);
      void sea.current?.reprint(THEMED, THEMES[index].shot.src);
      tell();
    },
    now: () => now,
    along: () => page?.along() ?? now.stop,
    listen(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
export type Pilot = ReturnType<typeof createPilot>;

/** The sections of the dive, by the names used in addresses. */
const STOPS = ['top', 'provide', ...PRODUCTS.map((p) => p.id), 'projects', 'questions', 'message', 'contact'];
