import { routeAt, type Stop } from '../sea/journey';
import { STOPS } from '../sea/stops';
import { partsOf } from './dive-page';
import type { Page, Tools } from './pilot';
import { subjectOf } from './studies';

/** A page about one project. Its words scroll by, and the model beside them comes apart to match. */
export function createStudyPage(el: HTMLElement, id: string, { sea, still }: Tools): Page {
  const { name, stop } = subjectOf(id)!;
  const stretches = [...el.querySelectorAll<HTMLElement>('[data-beat]')];
  const verdict = stretches[stretches.length - 1];
  let holds: Stop[] = stretches.map(() => ({ from: 0, to: 0 }));
  let covered = 64;

  const route = () => routeAt(window.scrollY, holds);

  // Drag to turn the model, or click a part to read about it. The words keep their own clicks.
  let held: { x: number; y: number; far: number } | null = null;
  const open = (e: PointerEvent) => sea() && e.target instanceof Element && !e.target.closest('a, button, .words, .verdict');
  const onDown = (e: PointerEvent) => {
    if (e.button || !open(e)) return;
    held = { x: e.clientX, y: e.clientY, far: 0 };
    sea()!.hold(true);
  };
  const onMove = (e: PointerEvent) => {
    if (held) {
      const [dx, dy] = [e.clientX - held.x, e.clientY - held.y];
      held = { x: e.clientX, y: e.clientY, far: held.far + Math.hypot(dx, dy) };
      sea()?.turn(dx * 0.007, e.pointerType === 'mouse' ? dy * 0.004 : 0);
    } else if (e.pointerType === 'mouse') {
      el.style.cursor = open(e) ? (sea()!.pick(e.clientX, e.clientY) >= 0 ? 'pointer' : 'grab') : '';
    }
  };
  const onUp = (e: PointerEvent) => {
    if (!held) return;
    const clicked = held.far < 6 && e.type === 'pointerup';
    held = null;
    sea()?.hold(false);
    if (!clicked) return;
    const part = sea()?.pick(e.clientX, e.clientY) ?? -1;
    if (part < 0) return void sea()?.steer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2, true);
    const { from, to } = holds[2 + part];
    window.scrollTo({ top: (from + to) / 2, behavior: still() ? 'instant' : 'smooth' });
  };
  el.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  return {
    place: id,
    el,
    label: name,
    hands: true,

    /** Each stretch has the scene to itself while its middle is near the middle of the screen. */
    measure() {
      const screen = window.innerHeight;
      covered = document.querySelector('.header')!.clientHeight;
      holds = stretches.map((stretch, i) => {
        const box = stretch.getBoundingClientRect();
        const middle = box.top + window.scrollY + box.height / 2 - screen / 2;
        const slack = Math.max(0, box.height - screen) / 2 + screen * 0.1;
        return { from: i ? middle - slack : 0, to: middle + slack };
      });
    },
    move() {
      const at = route();
      stretches.forEach((stretch, i) => stretch.style.setProperty('--far', Math.min(1, Math.abs(at - i)).toFixed(3)));
    },
    topOf(section) {
      const found = section === 'top' ? el : el.querySelector(`#${CSS.escape(section)}`);
      return found ? found.getBoundingClientRect().top + window.scrollY : null;
    },
    spots() {
      const end = verdict.getBoundingClientRect().top + window.scrollY;
      const last = { from: end, to: end + Math.max(0, verdict.offsetHeight - window.innerHeight) };
      return [...holds.slice(0, -1).map(({ from, to }, i) => (i ? { from: (from + to) / 2, to: (from + to) / 2 } : { from: 0, to: 0 })), ...partsOf(last, 0, true)];
    },
    along: () => STOPS.indexOf(stop),
    study: () => ({ route: route(), header: covered, drift: Math.min(window.scrollY, holds[0].to) * Math.max(0, 1 - route()) }),

    dispose() {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    },
  };
}
