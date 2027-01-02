// Two slow checks: whether memory levels off over many trips, and whether the submarine ever parks on a screenshot or the words.
// The form and the buttons have paper of their own and always lie over the sea, so those are left out, and contrast.ts looks after the rest.
//   node scripts/last.ts [trips,clear]
import { launch, sleep } from './browser.ts';

const only = process.argv[2]?.split(',');
const site = process.env.SITE ?? 'http://localhost:3210';
type Box = { left: number; right: number; top: number; bottom: number };
type Checked = Window & { __sea: { report(): { flying: boolean }; stats(): { geometries: number; textures: number; programs: number }; skip(s: number): void; outline(): Box | null } };
const browser = await launch();
let problems = 0;
const say = (ok: boolean, what: string) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) problems++;
};
const open = async (width: number, height: number, path = '') => {
  const page = await browser.page({ width, height, touch: width < 700 });
  await page.before(`sessionStorage['sailorlabs:seen'] = '1'`);
  await page.go(site + path);
  await page.until(() => document.documentElement.dataset.sea === 'on' && !document.querySelector('.loader'), 45000);
  return page;
};

async function trips() {
  const page = await open(1440, 900);
  const seen: { heap: number; geometries: number; textures: number; programs: number }[] = [];
  for (let trip = 0; trip < 24; trip++) {
    const out = trip % 2 === 0;
    await page.evaluate((id: string) => document.querySelector<HTMLElement>(id)!.click(), out ? `main a[href="/projects/${['relayflow', 'vibemessage', 'blogforge'][(trip / 2) % 3]}"]` : 'main .onward a[href^="/#"]');
    await page.until((o: boolean) => location.pathname.startsWith('/projects/') === o && !(window as unknown as Checked).__sea.report().flying && !document.documentElement.dataset.flight, 9000, out);
    if (out) continue;
    await page.cdp('HeapProfiler.collectGarbage');
    const { usedSize } = (await page.cdp('Runtime.getHeapUsage')) as { usedSize: number };
    seen.push({ heap: Math.round(usedSize / 1e5) / 10, ...(await page.evaluate(() => { const { geometries, textures, programs } = (window as unknown as Checked).__sea.stats(); return { geometries, textures, programs }; })) });
  }
  const [a, z] = [seen[5], seen[seen.length - 1]];
  say(z.heap - a.heap < 2 && z.geometries === a.geometries && z.textures === a.textures, `24 trips: ${seen.map((s) => `${s.heap} MB ${s.geometries}/${s.textures}/${s.programs}`).join(', ')}`);
  await page.close();
}

async function clear() {
  await Promise.all(
    [[1440, 900], [1920, 1080], [1280, 720], [390, 844]].map(async ([width, height]) => {
      const page = await open(width, height);
      const many = await page.evaluate(() => document.querySelectorAll('[data-stop]').length);
      const hit: string[] = [];
      for (let i = 0; i < many; i++) {
        await page.evaluate((to: number) => window.scrollTo({ top: document.querySelectorAll('[data-stop]')[to].getBoundingClientRect().top + scrollY, behavior: 'instant' }), i);
        await sleep(500);
        await page.evaluate(() => (window as unknown as Checked).__sea.skip(5));
        await sleep(200);
        hit.push(
          ...(await page.evaluate((to: number) => {
            const sub = (window as unknown as Checked).__sea.outline();
            const stop = document.querySelectorAll<HTMLElement>('[data-stop]')[to];
            if (!sub || sub.right < 0 || sub.left > innerWidth) return [];
            // How many pixels it reaches in. The corners of its outline are only water, so a few don't count.
            const into = (b: DOMRect) => Math.min(Math.min(b.right, sub.right) - Math.max(b.left, sub.left), Math.min(b.bottom, sub.bottom) - Math.max(b.top, sub.top));
            const slack = (sub.bottom - sub.top) * 0.08;
            const found = [...stop.querySelectorAll<HTMLElement>('.slot')].map((el) => into(el.getBoundingClientRect())).filter((deep) => deep > slack).map((deep) => `the picture, by ${deep.toFixed(0)} px`);
            const walk = document.createTreeWalker(stop, NodeFilter.SHOW_TEXT);
            const range = document.createRange();
            for (let n = walk.nextNode(); n; n = walk.nextNode()) {
              if (!n.textContent?.trim() || !n.parentElement!.checkVisibility() || n.parentElement!.closest('form, footer, .button')) continue;
              range.selectNodeContents(n);
              const deep = Math.max(0, ...[...range.getClientRects()].map(into));
              if (deep > slack) found.push(`"${n.textContent.trim().slice(0, 24)}", by ${deep.toFixed(0)} px`);
            }
            return found.map((f) => `${stop.id}: ${f}`);
          }, i)),
        );
      }
      say(!hit.length, `${width}x${height}: the submarine is clear of everything ${hit.slice(0, 8).join('; ')}`);
      await page.close();
    }),
  );
}

try {
  await Promise.all([(!only || only.includes('trips')) && trips(), (!only || only.includes('clear')) && clear()]);
} finally {
  await browser.close();
}
console.log(problems ? `${problems} PROBLEMS` : 'all good');
process.exit(problems ? 1 : 0);
