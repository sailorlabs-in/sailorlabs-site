// How long the sea takes to come up, and its frame rate at rest at every stop. Run it with nothing else going on.
//   node scripts/speed.ts 1440x900 <page[#stop,stop]>...   (the dive is a dot; no slash in front)
// A screen stops at its own rate, so it also says how many milliseconds a frame really takes: twenty at once, then a wait for the graphics card.
// GPU=low draws with the built-in graphics. DETAIL=plain or rich asks for that much detail. LOADS says how often to measure the loading.
import { launch, sleep } from './browser.ts';

const [size, ...paths] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const site = process.env.SITE ?? 'http://localhost:3210';
const detail = process.env.DETAIL ? `?detail=${process.env.DETAIL}` : '';
const LOADS = Number(process.env.LOADS ?? 1);
const up = () => document.documentElement.dataset.sea === 'on' && !document.querySelector('.loader');
/** When the sea was up. The paper boat's landing comes after that, and can be skipped. */
const ready = () => Math.round(performance.getEntriesByName('sea:up')[0].startTime);
const browser = await launch();
try {
  for (const path of paths) {
    const [where, only] = path.split('#');
    const address = `${site}/${where === '.' ? '' : where}${detail}`;
    const times: number[] = [];
    let page = await browser.page({ width, height, touch: width < 700 });
    for (let i = 0; i < LOADS; i++) {
      if (i) {
        await page.close();
        page = await browser.page({ width, height, touch: width < 700 });
      }
      await page.before(`sessionStorage['sailorlabs:seen'] = '1'`);
      await page.go(address);
      await page.until(up, 45000);
      times.push(await page.evaluate(ready));
    }
    console.log(`${where}: up in ${times.join(', ')} ms`);
    const names = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-stop], [data-beat]')].map((el, i) => el.id || String(i)));
    for (const [i, name] of names.entries()) {
      if (only && !only.split(',').includes(name)) continue;
      await page.evaluate((to: number) => {
        const el = document.querySelectorAll<HTMLElement>('[data-stop], [data-beat]')[to];
        const middle = el.matches('[data-beat]') ? el.offsetHeight / 2 - innerHeight / 2 : 0;
        window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + middle, behavior: 'instant' });
      }, i);
      // Long enough to get there and for the quality control to make up its mind.
      await sleep(1700);
      console.log(
        `  ${name.padEnd(16)}`,
        await page.evaluate(async () => {
          const gaps: number[] = [];
          const ended = performance.now() + 900;
          await new Promise<void>((done) => {
            let last = performance.now();
            const look = (now: number) => {
              gaps.push(now - last);
              last = now;
              if (now < ended) requestAnimationFrame(look);
              else done();
            };
            requestAnimationFrame(look);
          });
          gaps.sort((a, b) => a - b);
          const sea = (window as unknown as { __sea: { skip(s: number): void; stats(): Record<string, number>; report(): Record<string, unknown> } }).__sea;
          const [s, r] = [sea.stats(), sea.report()];
          const gl = document.querySelector<HTMLCanvasElement>('.stage canvas')!.getContext('webgl2')!;
          const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
          wait();
          const began = performance.now();
          sea.skip(0.99);
          wait();
          const cost = (performance.now() - began) / 20;
          return `${String(Math.round(1000 / gaps[gaps.length >> 1])).padStart(3)} fps, ${cost.toFixed(1)} ms a frame, slowest in 20: ${gaps[Math.floor(gaps.length * 0.95)].toFixed(0)} ms, ${r.quality}, finish ${r.finish}, density ${s.density.toFixed(2)}, ${s.calls} calls, ${Math.round(s.triangles / 1000)}k triangles, ${s.programs} programs`;
        }),
      );
    }
    await page.close();
  }
} finally {
  await browser.close();
}
