// Opens every kind of page in every way it has to keep working. Each way has a tab of its own, and they run side by side.
//   node scripts/modes.ts [still,nogl,noscript,narrow,keys,letter,lost]
import { launch, sleep } from './browser.ts';

const only = process.argv[2]?.split(',');
const site = process.env.SITE ?? 'http://localhost:3210';
const PAGES = ['/', '/projects/vibemessage', '/projects/spiritedscore', '/nowhere'];
type Checked = Window & { __sea?: { report(): { place: string; route: number; flying: boolean } }; __canvas?: Element | null };
let problems = 0;
const say = (ok: boolean, what: string) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) problems++;
};
const SEEN = `sessionStorage['sailorlabs:seen'] = '1'`;
const on = () => document.documentElement.dataset.sea === 'on' && !document.querySelector('.loader');
const settled = () => document.documentElement.dataset.sea !== undefined && !document.querySelector('.loader');
const browser = await launch();
const blind = !only || only.includes('nogl') || only.includes('letter') ? await launch({ flags: ['--disable-gpu', '--disable-3d-apis'] }) : null;

const WAYS: Record<string, () => Promise<void>> = {
  /** Nothing moves by itself, and links change the page at once. */
  async still() {
    const page = await browser.page({ still: true });
    await page.before(SEEN);
    await page.go(site);
    say(await page.until(on, 40000), 'still: the sea is up');
    await page.evaluate(() => document.querySelector<HTMLElement>('main a[href="/projects/relayflow"]')!.click());
    say(await page.until(() => location.pathname === '/projects/relayflow' && (window as unknown as Checked).__sea!.report().place === 'relayflow' && !(window as unknown as Checked).__sea!.report().flying, 3000), 'still: a link goes there at once');
    await page.evaluate(() => history.back());
    say(await page.until(() => location.pathname === '/' && (window as unknown as Checked).__sea!.report().place === 'dive', 3000), 'still: and back');
    for (const id of ['blogforge', 'questions', 'contact']) {
      await page.evaluate((i: string) => document.getElementById(i)!.scrollIntoView({ behavior: 'instant' }), id);
      await sleep(250);
      const faint = await page.evaluate((i: string) => [...document.querySelectorAll(`#${i} .copy > *`)].filter((el) => getComputedStyle(el).opacity !== '1').length, id);
      say(faint === 0, `still: every word of ${id} is there`);
    }
    say(!page.problems.length, `still: console ${page.problems.slice(0, 2).join(' | ').slice(0, 400)}`);
    await page.close();
  },

  /** Without WebGL: the words, the pictures, the links, the form. */
  async nogl() {
    const page = await blind!.page();
    for (const path of PAGES) {
      await page.go(site + path);
      const up = await page.until(settled, 25000);
      await sleep(300);
      const r = await page.evaluate(() => {
        const main = document.querySelector('main')!;
        const blank = [...main.querySelectorAll('.stop, .beat')].filter((el) => (el as HTMLElement).offsetHeight > innerHeight * 2.2).map((el) => el.id || el.className);
        const hidden = [...main.querySelectorAll('.slot img')].filter((el) => getComputedStyle(el).opacity !== '1').length;
        return { sea: document.documentElement.dataset.sea, h1: document.querySelectorAll('h1').length, blank, hidden, wide: document.documentElement.scrollWidth - innerWidth, flight: document.documentElement.dataset.flight };
      });
      say(up && r.sea === 'off' && r.h1 === 1 && !r.blank.length && !r.hidden && r.wide <= 0 && !r.flight, `nogl ${path}: ${JSON.stringify(r)}`);
    }
    await page.go(site);
    await page.until(settled, 25000);
    await page.evaluate(() => document.querySelector<HTMLElement>('main a[href="/projects/relayflow"]')!.click());
    say(await page.until(() => location.pathname === '/projects/relayflow' && document.activeElement?.tagName === 'H1', 4000), 'nogl: links still work');
    await page.close();
  },

  async noscript() {
    const page = await browser.page({ script: false });
    for (const path of PAGES) {
      await page.go(site + path);
      await sleep(400);
      // Scripts are off for the page, but the debugger can still read it.
      const r = await page.evaluate(() => {
        const see = (el: Element) => el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible' && Number(getComputedStyle(el).opacity) > 0.9;
        const big = [...document.querySelectorAll<HTMLElement>('main .stop, .beat')].filter((el) => el.offsetHeight > innerHeight * 2.2).map((el) => el.id || el.className);
        return { h1: see(document.querySelector('h1')!), loader: !!document.querySelector('.loader')?.getClientRects().length, settings: !!document.querySelector('.settings')?.getClientRects().length, unseen: [...document.querySelectorAll('main :is(h2, h3, p, li)')].filter((el) => el.getClientRects().length && !el.closest('details:not([open])') && !see(el)).map((el) => el.textContent?.slice(0, 30)), big, links: document.querySelectorAll('a[href]').length };
      });
      say(r.h1 && !r.loader && !r.settings && !r.unseen.length && !r.big.length && r.links > 5, `noscript ${path}: ${JSON.stringify(r)}`);
    }
    await page.close();
  },

  /** 320 pixels wide: nothing sticks out, and nothing is cut off. */
  async narrow() {
    const page = await browser.page({ width: 320, height: 640, touch: true });
    await page.before(SEEN);
    for (const path of PAGES) {
      await page.go(site + path);
      const up = await page.until(on, 40000);
      const r = await page.evaluate(() => ({
        wide: document.documentElement.scrollWidth - innerWidth,
        out: [...document.querySelectorAll<HTMLElement>('header *, main :is(h1, h2, h3, p, li, a, button, input, textarea)')]
          .filter((el) => !el.closest('[popover], .unseen') && el.getClientRects().length)
          .filter((el) => el.getBoundingClientRect().right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== 'inline' && getComputedStyle(el).overflowX !== 'hidden')
          .map((el) => `${el.tagName} ${el.textContent?.slice(0, 20)}`)
          .slice(0, 4),
      }));
      say(up && r.wide <= 0 && !r.out.length, `narrow ${path}: ${JSON.stringify(r)}`);
    }
    await page.close();
  },

  /** With the keyboard alone: the skip link, a menu, a link, and where the focus lands. */
  async keys() {
    const page = await browser.page();
    await page.before(SEEN);
    await page.go(site);
    await page.until(on, 40000);
    const focus = () => page.evaluate(() => `${document.activeElement?.tagName} ${document.activeElement?.textContent?.trim()}`);
    await page.key('Tab');
    say((await focus()).includes('Skip to the products'), 'keys: the skip link comes first');
    await page.key('Enter');
    await sleep(1600);
    say(Math.abs((await page.evaluate(() => (window as unknown as Checked).__sea!.report().route)) - 2) < 0.3, 'keys: it skips to the products');
    await page.evaluate(() => document.querySelector<HTMLElement>('.settings > button')!.focus());
    await page.key('Enter');
    await sleep(300);
    const open = await page.evaluate(() => document.querySelector('#settings')!.matches(':popover-open'));
    await page.key('Escape');
    await sleep(300);
    const shut = await page.evaluate(() => !document.querySelector('#settings')!.matches(':popover-open') && document.activeElement?.textContent?.includes('Settings'));
    say(open && !!shut, 'keys: the settings open, close on Escape, and give the focus back');
    await page.evaluate(() => document.querySelector<HTMLElement>('main a[href="/projects/relayflow"]')!.focus());
    await page.key('Enter');
    say(await page.until(() => location.pathname === '/projects/relayflow' && document.activeElement?.tagName === 'H1' && !document.documentElement.dataset.flight, 5000), 'keys: a link leads to the heading of the page');
    await page.key('Tab');
    say((await focus()).startsWith('A '), `keys: and then to what follows it, ${await focus()}`);
    const ring = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
    say(ring !== 'none', 'keys: the focus can be seen');
    await page.close();
  },

  /** The form: what is missing, a letter that fails, and one that is sent. The server's answer is made up, so nothing ever leaves. */
  async letter() {
    const answers = `window.fetch = ((real) => (to, how) => String(to).includes('/api/contact') ? Promise.resolve(new Response(window.__answer, { headers: { 'Content-Type': 'application/json' } })) : real(to, how))(window.fetch)`;
    const press = () => document.querySelector<HTMLElement>('.letter [type=submit]')!.click();
    const fill = (answer: string) => {
      Object.assign(window, { __answer: answer });
      for (const [name, words] of Object.entries({ name: 'A visitor', email: 'visitor@example.com', message: 'A few words.' })) {
        const el = document.querySelector<HTMLInputElement>(`.letter [name=${name}]`)!;
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')!.set!.call(el, words);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    };
    const look = () => {
      const letter = document.querySelector<HTMLElement>('.letter')!;
      return { state: letter.dataset.state, folds: letter.dataset.taken === 'true', said: letter.querySelector('.trouble')!.textContent!.length > 20, kept: letter.querySelector('textarea')!.value, focus: document.activeElement?.className || document.activeElement?.getAttribute('name') };
    };
    const ways = { moving: { from: browser, still: false }, still: { from: browser, still: true }, nogl: { from: blind ?? browser, still: false } };
    await Promise.all(
      Object.entries(ways).map(async ([way, { from, still }]) => {
        if (way === 'nogl' && !blind) return;
        const page = await from.page({ still });
        await page.before(`${SEEN}; ${answers}`);
        await page.go(`${site}/#contact`);
        say(await page.until(settled, 40000), `letter, ${way}: the page is up`);
        await sleep(1200);
        await page.evaluate(press);
        await sleep(200);
        const empty = await page.evaluate(() => [document.querySelectorAll('.letter small').length, document.activeElement?.getAttribute('name')].join());
        say(empty === '3,name', `letter, ${way}: it says what is missing, and goes to the first, ${empty}`);
        await page.evaluate(fill, '{"problem":"failed"}');
        await page.evaluate(press);
        await sleep(500);
        const failed = await page.evaluate(look);
        say(failed.state === 'failed' && failed.said && !failed.folds && failed.kept === 'A few words.', `letter, ${way}: one that fails stays as it was, ${JSON.stringify(failed)}`);
        await page.evaluate(fill, '{"sent":true}');
        await page.evaluate(press);
        await sleep(500);
        const sent = await page.evaluate(look);
        say(sent.state === 'sent' && sent.folds === (way === 'moving') && sent.focus === 'sent', `letter, ${way}: one that is sent ${way === 'moving' ? 'folds' : 'says so'}, ${JSON.stringify(sent)}`);
        // Without WebGL, three.js says so, and so do we.
        const wrong = page.problems.filter((p) => way !== 'nogl' || !/WebGL context|3D scene could not start/.test(p));
        say(!wrong.length, `letter, ${way}: console ${wrong.slice(0, 2).join(' | ').slice(0, 400)}`);
        await page.close();
      }),
    );
  },

  /** The graphics card lets go, and comes back. */
  async lost() {
    for (const path of ['/#relayflow', '/projects/vibemessage']) {
      const page = await browser.page();
      await page.before(SEEN);
      await page.go(site + path);
      await page.until(on, 40000);
      await sleep(500);
      const before = await page.evaluate(() => {
        const gl = document.querySelector<HTMLCanvasElement>('.stage canvas')!.getContext('webgl2')!;
        const ext = gl.getExtension('WEBGL_lose_context')!;
        ext.loseContext();
        (window as unknown as { __ext: unknown }).__ext = ext;
        return (window as unknown as Checked).__sea!.report().route;
      });
      const off = await page.until(() => document.documentElement.dataset.sea === 'off', 3000);
      await page.evaluate(() => (window as unknown as { __ext: { restoreContext(): void } }).__ext.restoreContext());
      const back = await page.until(() => document.documentElement.dataset.sea === 'on', 5000);
      await sleep(1200);
      const after = await page.evaluate(() => (window as unknown as Checked).__sea!.report().route);
      // How much the picture varies. A dead canvas is one flat colour.
      await page.shot(`.pictures/now/lost${path.replace(/\W+/g, '-')}.jpg`);
      const errors = page.problems.filter((p) => !/context lost|CONTEXT_LOST|Context Lost|Context Restored/i.test(p));
      say(off && back && Math.abs(after - before) < 0.05 && !errors.length, `lost ${path}: it comes back, ${before.toFixed(2)} then ${after.toFixed(2)} ${errors.slice(0, 2).join(' | ').slice(0, 500)}`);
      await page.close();
    }
  },
};

try {
  await Promise.all(Object.entries(WAYS).filter(([name]) => !only || only.includes(name)).map(([name, run]) => run().catch((e: Error) => say(false, `${name}: ${e.message.slice(0, 300)}`))));
} finally {
  await Promise.all([browser.close(), blind?.close()]);
}
console.log(problems ? `${problems} PROBLEMS` : 'all good');
process.exit(problems ? 1 : 0);
