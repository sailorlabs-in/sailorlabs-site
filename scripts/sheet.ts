// Lays pictures out on one sheet, to compare them.
//   node scripts/sheet.ts <out.jpg> <columns> <width of each> <picture>...
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { launch } from './browser.ts';

const [out, columns, each, ...pictures] = process.argv.slice(2);
const browser = await launch();
const width = Number(columns) * (Number(each) + 8);
const page = await browser.page({ width, height: 400 });
const body = pictures.map((p) => `<figure><img src="data:image/${p.endsWith('png') ? 'png' : 'jpeg'};base64,${readFileSync(p).toString('base64')}"><figcaption>${basename(p)}</figcaption></figure>`).join('');
await page.evaluate((html: string, w: number) => {
  document.body.innerHTML = html;
  document.body.style.cssText = 'margin:0;display:flex;flex-wrap:wrap;gap:8px;font:13px sans-serif;background:#fff';
  for (const f of document.querySelectorAll('figure')) f.style.cssText = `margin:0;width:${w}px`;
  for (const i of document.querySelectorAll('img')) i.style.cssText = 'width:100%;display:block';
  return Promise.all([...document.images].map((i) => i.decode()));
}, body, Number(each));
const height = await page.evaluate(() => document.body.scrollHeight);
await page.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
await page.shot(out, { quality: 84 });
await browser.close();
