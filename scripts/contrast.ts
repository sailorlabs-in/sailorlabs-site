// Measures every line of words against what is really behind it, on pictures of every stop: 4.5 to 1, or 3 for large words.
//   node scripts/contrast.ts <width>x<height> <page[#stop,stop]>...   (the dive is a dot; no slash in front)
// Things swim, so each stop is looked at TIMES times, some seconds apart. DETAIL=plain measures what built-in graphics show.
import { launch, sleep } from './browser.ts';

const [size, ...paths] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const site = process.env.SITE ?? 'http://localhost:3210';
const detail = process.env.DETAIL ? `?detail=${process.env.DETAIL}` : '';
const TIMES = Number(process.env.TIMES ?? 3);
const browser = await launch();
let low = 0;
type Line = { x: number; y: number; w: number; h: number; ink: string; faint: number; need: number; text: string };

/** Where the words are, then hides them, so that only what's behind them is in the picture. */
const bare = () => {
  const lines: Line[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.textContent?.trim() || !el?.closest('main, .header') || el.closest('.unseen, noscript, [inert]') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const c = getComputedStyle(el);
    let faint = 1;
    for (let e: Element | null = el; e; e = e.parentElement) faint *= Number(getComputedStyle(e).opacity);
    const px = parseFloat(c.fontSize);
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects())
      if (r.width > 4 && r.top >= (el.closest('.header') ? 0 : 70) && r.bottom < innerHeight - 2 && r.left >= 0 && r.right <= innerWidth)
        lines.push({ x: r.left, y: r.top, w: r.width, h: r.height, ink: c.color, faint, need: px >= 24 || (px >= 18.6 && Number(c.fontWeight) >= 700) ? 3 : 4.5, text: n.textContent.trim().slice(0, 32) });
  }
  const style = document.createElement('style');
  style.id = 'bare';
  style.textContent = ':is(main, .header) * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; text-shadow: none !important; transition: none !important }';
  document.head.append(style);
  return lines;
};
const measure = async (png: string, lines: Line[]) => {
  const image = await createImageBitmap(new Blob([Uint8Array.from(atob(png), (c) => c.charCodeAt(0))]));
  const g = new OffscreenCanvas(image.width, image.height).getContext('2d', { willReadFrequently: true })!;
  g.drawImage(image, 0, 0);
  const light = (...rgb: number[]) => rgb.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, k) => s + v * [0.2126, 0.7152, 0.0722][k], 0);
  return lines.map(({ x, y, w, h, ink, faint }) => {
    const [r, gr, b, alpha = 1] = ink.match(/[\d.]+/g)!.map(Number);
    const a = alpha * faint;
    const d = g.getImageData(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))).data;
    const all: number[] = [];
    for (let k = 0; k < d.length; k += 28) {
      const back = light(d[k], d[k + 1], d[k + 2]);
      const word = light(r * a + d[k] * (1 - a), gr * a + d[k + 1] * (1 - a), b * a + d[k + 2] * (1 - a));
      all.push((Math.max(back, word) + 0.05) / (Math.min(back, word) + 0.05));
    }
    // The worst twentieth of the line.
    return all.sort((p, q) => p - q)[Math.floor(all.length * 0.05)];
  });
};

try {
  const lab = await browser.page({ width: 300, height: 300 });
  await Promise.all(
    paths.map(async (path) => {
      const [where, only] = path.split('#');
      const page = await browser.page({ width, height, touch: width < 700 });
      await page.before(`sessionStorage['sailorlabs:seen'] = '1'`);
      await page.go(`${site}/${where === '.' ? '' : where}${detail}`);
      await page.until(() => document.documentElement.dataset.sea === 'on' && !document.querySelector('.loader'), 45000);
      const names = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-stop], [data-beat]')].map((el, i) => el.id || String(i)));
      for (const [i, name] of (names.length ? names : ['page']).entries()) {
        if (only && !only.split(',').includes(name)) continue;
        await page.evaluate((to: number) => {
          const el = document.querySelectorAll<HTMLElement>('[data-stop], [data-beat]')[to];
          if (!el) return;
          const middle = el.matches('[data-beat]') ? el.offsetHeight / 2 - innerHeight / 2 : 0;
          window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + middle, behavior: 'instant' });
        }, i);
        await sleep(1200);
        const worst = new Map<string, { ratio: number; need: number }>();
        for (let time = 0; time < TIMES; time++) {
          await page.evaluate(() => (window as unknown as { __sea: { skip(s: number): void } }).__sea.skip(4));
          await sleep(300);
          const lines = await page.evaluate(bare);
          await sleep(60);
          const { data } = await page.cdp('Page.captureScreenshot', { format: 'png' });
          await page.evaluate(() => document.getElementById('bare')?.remove());
          const ratios = await lab.evaluate(measure, data as string, lines);
          ratios.forEach((ratio: number, k: number) => {
            const { text, need } = lines[k];
            if (ratio / need < (worst.get(text)?.ratio ?? 99) / need) worst.set(text, { ratio, need });
          });
        }
        const bad = [...worst].filter(([, { ratio, need }]) => ratio < need);
        low += bad.length;
        const least = Math.min(...[...worst.values()].map(({ ratio, need }) => (ratio / need) * 4.5));
        console.log(`${bad.length ? 'FAIL' : 'ok  '} ${where} ${name}: ${worst.size} lines, the least ${least.toFixed(1)} where 4.5 is needed ${bad.map(([text, { ratio, need }]) => `"${text}" ${ratio.toFixed(1)} of ${need}`).slice(0, 8).join('; ')}`);
      }
      await page.close();
    }),
  );
} finally {
  await browser.close();
}
console.log(low ? `${low} LINES TOO FAINT` : 'all good');
process.exit(low ? 1 : 0);
