// What each part of a picture costs: the frame is drawn without it, and the difference is its weight.
//   node scripts/weigh.ts 1440x900 <page#stop>   (the dive is a dot)
// GPU=low draws with the built-in graphics. DETAIL=plain or rich asks for that much detail. MIN hides what weighs less than so many milliseconds.
import { launch, sleep } from './browser.ts';

const [size, path] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const [where, stop = '0'] = path.split('#');
const site = process.env.SITE ?? 'http://localhost:3210';
const detail = process.env.DETAIL ? `?detail=${process.env.DETAIL}` : '';
const browser = await launch();
try {
  const page = await browser.page({ width, height, touch: width < 700 });
  await page.before(`sessionStorage['sailorlabs:seen'] = '1'`);
  await page.go(`${site}/${where === '.' ? '' : where}${detail}`);
  await page.until(() => document.documentElement.dataset.sea === 'on' && !document.querySelector('.loader'), 45000);
  await page.evaluate((to: string) => {
    const stops = [...document.querySelectorAll<HTMLElement>('[data-stop], [data-beat]')];
    (stops.find((el) => el.id === to) ?? stops[Number(to)]).scrollIntoView({ behavior: 'instant' });
  }, stop);
  await sleep(2500);
  const found = await page.evaluate(() => {
    type Part = { name: string; hide(on: boolean): void };
    const sea = (window as unknown as { __sea: { meshes(): Part[]; skip(s: number): void } }).__sea;
    const gl = document.querySelector('canvas')!.getContext('webgl2')!;
    const dot = new Uint8Array(4);
    const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot);
    const weigh = () => {
      let best = 1e9;
      for (let go = 0; go < 3; go++) {
        wait();
        const from = performance.now();
        sea.skip(0.25);
        wait();
        best = Math.min(best, (performance.now() - from) / 5);
      }
      return best;
    };
    weigh();
    const all = weigh();
    const kinds = new Map<string, Part[]>();
    for (const part of sea.meshes()) kinds.set(part.name, [...(kinds.get(part.name) ?? []), part]);
    const hidden = () => {
      for (const parts of kinds.values()) for (const p of parts) p.hide(true);
      const left = weigh();
      for (const parts of kinds.values()) for (const p of parts) p.hide(false);
      return left;
    };
    return {
      all,
      empty: hidden(),
      parts: [...kinds].map(([name, parts]) => {
        for (const p of parts) p.hide(true);
        const without = weigh();
        for (const p of parts) p.hide(false);
        // Measured again each time: a card speeds up and slows down by itself.
        return { name: `${name}${parts.length > 1 ? ` x${parts.length}` : ''}`, ms: weigh() - without };
      }),
    };
  });
  const least = Number(process.env.MIN ?? 0.15);
  console.log(`${path}: ${found.all.toFixed(1)} ms in all, ${found.empty.toFixed(1)} of it with nothing to draw`);
  for (const { name, ms } of found.parts.sort((a, b) => b.ms - a.ms)) if (ms >= least) console.log(`  ${ms.toFixed(2).padStart(6)}  ${name}`);
} finally {
  await browser.close();
}
