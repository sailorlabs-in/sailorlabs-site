// Visits every kind of page through its links, then back and forward, and proves that it was the same sea throughout:
// nothing reloaded, one canvas, no second loader, no jump of the camera, and the words in place at the end.
//   node scripts/walk.ts [width]x[height] [folder for pictures of a trip]
import { launch, sleep } from './browser.ts';

const [size = '1440x900', folder] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const site = process.env.SITE ?? 'http://localhost:3210';
type Seen = { t: number; x: number; y: number; z: number; loader: boolean; readable: boolean };
type Checked = Window & { __sea: { report(): { place: string; route: number; flying: boolean; x: number; y: number; z: number } }; __mark?: number; __canvas?: Element | null; __seen: Seen[] };
let problems = 0;
const say = (ok: boolean, what: string) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) problems++;
};
const browser = await launch();

/** One tab, and everything a visitor might do in it. */
async function visit(route: (tab: Awaited<ReturnType<typeof open>>) => Promise<void>) {
  const tab = await open();
  await route(tab);
  const { page, loads } = tab;
  say(page.loads.length === loads, `the page was never loaded again (${page.loads.length - loads} times)`);
  say(!page.problems.length, `no errors in the console ${page.problems.slice(0, 3).join(' | ').slice(0, 900)}`);
  await page.close();
}

async function open() {
  const page = await browser.page({ width, height, touch: width < 700 });
  await page.before(`sessionStorage['sailorlabs:seen'] = '1'`);
  await page.go(site);
  say(await page.until(() => document.documentElement.dataset.sea === 'on' && !document.querySelector('.loader'), 40000), 'the sea is up');
  await page.evaluate(() => {
    const w = window as unknown as Checked;
    w.__mark = 7;
    w.__canvas = document.querySelector('.stage canvas');
  });
  const loads = page.loads.length;

  /** Watches every single frame of the trip that's about to start. */
  const watch = () =>
    page.evaluate(() => {
      const w = window as unknown as Checked;
      // A list of its own, because the one before may still be running.
      const mine: Seen[] = (w.__seen = []);
      const began = performance.now();
      const look = (now: number) => {
        const { x, y, z } = w.__sea.report();
        const main = document.querySelector('main');
        mine.push({ t: now - began, x, y, z, loader: !!document.querySelector('.loader'), readable: !!main && Number(getComputedStyle(main).opacity) > 0.9 });
        if (performance.now() - began < 3200) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });

  const arrive = async (path: string, name: string) => {
    const began = Date.now();
    const there = await page.until((p: string) => location.pathname === p && !(window as unknown as Checked).__sea.report().flying && !document.documentElement.dataset.flight, 9000, path);
    const took = Date.now() - began;
    const r = await page.evaluate(() => {
      const w = window as unknown as Checked;
      const seen = w.__seen ?? [];
      let worst = 0;
      const speed = (i: number) => Math.hypot(seen[i].x - seen[i - 1].x, seen[i].y - seen[i - 1].y, seen[i].z - seen[i - 1].z) / Math.max(1, (seen[i].t - seen[i - 1].t) / 16.7);
      for (let i = 1; i < seen.length; i++) worst = Math.max(worst, speed(i));
      const gone = seen.findIndex((s) => !s.readable);
      const back = seen.find((s, i) => gone >= 0 && i > gone && s.readable);
      const report = w.__sea.report();
      return {
        same: w.__mark === 7 && w.__canvas === document.querySelector('.stage canvas') && document.querySelectorAll('.stage canvas').length === 1,
        worst,
        longest: Math.max(0, ...seen.slice(1).map((s, i) => s.t - seen[i].t)),
        loader: seen.some((s) => s.loader),
        words: back ? Math.round(back.t) : 0,
        focus: `${document.activeElement?.tagName} ${document.activeElement?.textContent?.trim().slice(0, 24)}`,
        title: document.title,
        scroll: Math.round(scrollY),
        report,
      };
    });
    say(there && r.same && !r.loader && r.worst < 2.6, `${name}: ${took} ms, words at ${r.words}, ${r.report.place} ${r.report.route.toFixed(2)}, same canvas ${r.same}, largest step ${r.worst.toFixed(2)} m, longest frame ${r.longest.toFixed(0)} ms, focus on ${r.focus}, scroll ${r.scroll}, "${r.title}"`);
    return r;
  };
  const follow = async (selector: string, path: string, pictures = '') => {
    await watch();
    const found = await page.evaluate((s: string) => {
      const el = document.querySelector<HTMLElement>(s);
      el?.click();
      return !!el;
    }, selector);
    if (!found) say(false, `${selector} is on the page`);
    if (folder && pictures)
      for (let i = 0; i < 8; i++) {
        await page.shot(`${folder}/${pictures}-${width}-${i}.jpg`, { quality: 75 });
        await sleep(60);
      }
    return arrive(path, selector);
  };
  const to = async (id: string, past = 0) => {
    const y = await page.evaluate((i: string, p: number) => {
      const top = document.getElementById(i)!.getBoundingClientRect().top + scrollY + p;
      window.scrollTo({ top, behavior: 'instant' });
      return Math.round(scrollY);
    }, id, past);
    await sleep(900);
    return y;
  };

  return { page, loads, watch, arrive, follow, to };
}

const ready = () => document.documentElement.dataset.sea === 'on' && !document.querySelector('.loader');

/** Every project, from its own section and back again. `half` is which of them, so that two tabs can share the work. */
const projects = (half: 0 | 1) => visit(async ({ page, follow, to }) => {
  const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll<HTMLAnchorElement>('main a[href^="/projects/"]')].map((a) => a.getAttribute('href')!))]);
  say(ids.length >= 9, `${ids.length} projects have a page`);
  for (const [i, path] of ids.entries()) {
    if (i % 2 !== half) continue;
    const at = await page.evaluate((p: string) => document.querySelector(`main a[href="${p}"]`)!.closest('section')!.id, path);
    const before = await to(at, 40);
    await follow(`main a[href="${path}"]`, path, i === 2 ? 'out' : '');
    const home = await follow(`main .onward a[href^="/#"]`, '/', i === 2 ? 'home' : '');
    say(Math.abs(home.scroll - before) < 3, `  and back to the same place: ${before}, then ${home.scroll}`);
  }
});

/** From one project to the next, the browser's own buttons, and a change of mind. */
const turns = () => visit(async ({ page, watch, arrive, follow, to }) => {
  const left = await to('relayflow', 120);
  await follow('main a[href="/projects/relayflow"]', '/projects/relayflow');
  await follow('main .onward a:first-child', '/projects/cybercitylight');
  for (const [way, path] of [['back', '/projects/relayflow'], ['back', '/'], ['forward', '/projects/relayflow'], ['back', '/']] as const) {
    await watch();
    await page.evaluate((w: string) => (w === 'back' ? history.back() : history.forward()), way);
    const r = await arrive(path, `browser ${way}`);
    if (path === '/') say(Math.abs(r.scroll - left) < 3, `  scroll ${left}, then ${r.scroll}`);
  }
  // The menu works from a project's page too.
  await follow('main a[href="/projects/relayflow"]', '/projects/relayflow');
  const contact = await follow('.header a[href="/#contact"]', '/');
  say(contact.report.route > 9.9, `the menu leads to Contact, at ${contact.report.route.toFixed(2)}`);
  // A change of mind in the middle of a trip, before the page changes and after.
  for (const wait of [60, 600]) {
    await to('blogforge');
    await watch();
    await page.evaluate(() => document.querySelector<HTMLElement>('main a[href="/projects/blogforge"]')!.click());
    await sleep(wait);
    await page.evaluate(() => document.querySelector<HTMLElement>('.header a[href="/#questions"]')!.click());
    const r = await arrive('/', `a second link after ${wait} ms`);
    await sleep(1500);
    say((await page.evaluate(() => (window as unknown as Checked).__sea.report().route)) > 7.8, `  it ends at Questions, from ${r.report.route.toFixed(2)}`);
  }
  // Sections of one page are steps in the history as well.
  await to('blogforge');
  await page.evaluate(() => document.querySelector<HTMLElement>('.header a[href="/#contact"]')!.click());
  await sleep(2800);
  await page.evaluate(() => history.back());
  await sleep(2800);
  const again = await page.evaluate(() => (window as unknown as Checked).__sea.report().route);
  say(Math.abs(again - 2) < 0.2, `back after a link inside the page: ${again.toFixed(2)}`);
});

/** From section to section with the menu: the page is moved on once, out of sight, and nothing in between is scrolled past. */
const sections = () => visit(async ({ page, watch, arrive }) => {
  for (const [id, route] of [['contact', 10], ['questions', 8], ['blogforge', 2], ['top', 0], ['provide', 1]] as const) {
    await watch();
    await page.evaluate((i: string) => {
      const w = window as unknown as { __stops: Set<number> };
      const mine = (w.__stops = new Set());
      const until = performance.now() + 1500;
      const look = () => {
        mine.add(Math.round(scrollY));
        if (performance.now() < until) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
      document.querySelector<HTMLElement>(`.header a[href="/#${i}"]`)?.click();
    }, id);
    if (!(await page.evaluate((i: string) => !!document.querySelector(`.header a[href="/#${i}"]`)?.getClientRects().length, id))) continue; // A phone's menu is shorter.
    await sleep(1600);
    const r = await arrive('/', `the menu to ${id}`);
    const places = await page.evaluate(() => (window as unknown as { __stops: Set<number> }).__stops.size);
    say(Math.abs(r.report.route - route) < 0.1 && places <= 2, `  at ${r.report.route.toFixed(2)}, and the page was only ever in ${places} places`);
  }
  const out = await page.evaluate(() => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('a[href^="http"]')];
    return { all: links.length, here: links.filter((a) => a.target !== '_blank' || !a.relList.contains('noopener')).map((a) => a.href) };
  });
  say(out.all > 20 && !out.here.length, `all ${out.all} links to other sites open a new tab ${out.here.slice(0, 3)}`);
});

/** Each kind of address opened by itself, and again after a refresh in the middle of the page. */
const addresses = () =>
  Promise.all(
    ['/#relayflow', '/projects/vibemessage', '/nowhere'].map(async (path) => {
      const tab = await browser.page({ width, height, touch: width < 700 });
      await tab.before(`sessionStorage['sailorlabs:seen'] = '1'`);
      await tab.go(site + path);
      const up = await tab.until(ready, 45000);
      await sleep(800);
      const where = await tab.evaluate(() => (window as unknown as Checked).__sea.report());
      await tab.evaluate(() => window.scrollBy({ top: 500, behavior: 'instant' }));
      await sleep(700);
      const y = await tab.evaluate(() => scrollY);
      await tab.reload();
      const twice = await tab.until(ready, 45000);
      await sleep(800);
      const after = await tab.evaluate(() => scrollY);
      const wrong = tab.problems.filter((p) => !(path === '/nowhere' && p.includes('404')));
      say(up && twice && Math.abs(after - y) < 3 && !wrong.length, `${path} by itself: ${where.place} ${where.route.toFixed(2)}; after a refresh ${y.toFixed(0)}, then ${after.toFixed(0)} ${wrong.slice(0, 2).join(' | ').slice(0, 600)}`);
      await tab.close();
    }),
  );

try {
  await Promise.all([projects(0), projects(1), turns(), sections()]);
  await addresses();
} finally {
  await browser.close();
}
console.log(problems ? `${problems} PROBLEMS` : 'all good');
process.exit(problems ? 1 : 0);
