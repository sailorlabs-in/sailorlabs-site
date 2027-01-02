// A picture of every stop of a page, once it has settled.
//   node scripts/stops.ts <folder> <width>x<height> <page[#stop,stop]>...   (the dive is a dot; no slash in front)
// DETAIL=plain shows what built-in graphics get. UP=1 takes them on the way back up as well. TABS says how many tabs share the work. None of this measures speed.
import { launch, sleep } from './browser.ts';

const [folder, size, ...paths] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const site = process.env.SITE ?? 'http://localhost:3210';
const detail = process.env.DETAIL ? `?detail=${process.env.DETAIL}` : '';
const TABS = Number(process.env.TABS ?? 3);
const browser = await launch();

const open = async (where: string) => {
  const page = await browser.page({ width, height, touch: width < 700 });
  await page.before(`sessionStorage['sailorlabs:seen'] = '1'`);
  await page.go(`${site}/${where === '.' ? '' : where}${detail}`);
  const up = await page.until(() => document.documentElement.dataset.sea !== undefined && !document.querySelector('.loader'), 45000);
  return { page, up };
};

try {
  // Work out what there is to do from the plain pages, then share it out.
  const jobs: { where: string; name: string; i: number; tail: string }[] = [];
  const scout = await browser.page({ width, height, touch: width < 700 });
  for (const path of paths) {
    const [where, only] = path.split('#');
    await scout.go(`${site}/${where === '.' ? '' : where}`);
    const names = await scout.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-stop], [data-beat]')].map((el, i) => el.id || String(i)));
    const wanted = names.map((name, i) => ({ where, name, i, tail: '' })).filter(({ name, i }) => !only || only.split(',').some((w) => w === name || w === String(i)));
    // A page with no stops is one picture, such as the not-found page.
    if (!names.length) wanted.push({ where, name: 'page', i: -1, tail: '' });
    jobs.push(...wanted);
    if (process.env.UP) jobs.push(...[...wanted].reverse().map((job) => ({ ...job, tail: '-up' })));
  }
  await scout.close();
  const share = Math.ceil(jobs.length / TABS);
  await Promise.all(
    Array.from({ length: TABS }, async (_, n) => {
      let tab: Awaited<ReturnType<typeof open>> | null = null;
      let at = '';
      const tell = async () => {
        if (!tab) return;
        const wide = await tab.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (!tab.up || wide > 0 || tab.page.problems.length) console.log(`${at}: ${tab.up ? '' : 'NEVER CAME UP '}${wide > 0 ? `${wide} px TOO WIDE ` : ''}${tab.page.problems.slice(0, 4).join('\n  ')}`);
        await tab.page.close();
      };
      for (const { where, name, i, tail } of jobs.slice(n * share, (n + 1) * share)) {
        if (where !== at) {
          await tell();
          tab = await open(where);
          at = where;
        }
        await tab!.page.evaluate((to: number) => {
          const el = document.querySelectorAll<HTMLElement>('[data-stop], [data-beat]')[to];
          if (!el) return;
          const middle = el.matches('[data-beat]') ? el.offsetHeight / 2 - innerHeight / 2 : 0;
          window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + middle, behavior: 'instant' });
        }, i);
        await sleep(150);
        // The scene runs ahead by itself where it can, so only the page's own movements are waited for.
        const ahead = await tab!.page.evaluate(() => {
          const sea = (window as unknown as { __sea?: { skip?(s: number): void } }).__sea;
          sea?.skip?.(7);
          return !!sea?.skip;
        });
        await sleep(ahead ? 650 : 3000);
        await tab!.page.shot(`${folder}/${where === '.' ? 'dive' : where.replace(/\W+/g, '-')}-${String(i).padStart(2, '0')}-${name}${tail}-${width}.jpg`);
      }
      await tell();
    }),
  );
  console.log(`${jobs.length} pictures`);
} finally {
  await browser.close();
}
