// Pictures from on the way, where nothing holds still: <from> and <to> are places on the route, 0 for the first stop and 1 for the next.
//   node scripts/glide.ts <folder> 1440x900 <from> <to> <how many>
import { launch, sleep } from './browser.ts';

const [folder, size, from, to, count] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const site = process.env.SITE ?? 'http://localhost:3210';
const detail = process.env.DETAIL ? `?detail=${process.env.DETAIL}` : '';
const browser = await launch();
try {
  const page = await browser.page({ width, height, touch: width < 700 });
  await page.before(`sessionStorage['sailorlabs:seen'] = '1'`);
  await page.go(`${site}/${detail}`);
  await page.until(() => document.documentElement.dataset.sea === 'on' && !document.querySelector('.loader'), 45000);
  for (let i = 0; i < Number(count); i++) {
    const route = Number(from) + ((Number(to) - Number(from)) * i) / (Number(count) - 1);
    await page.evaluate((r: number) => {
      const tops = [...document.querySelectorAll<HTMLElement>('[data-stop]')].map((el) => el.getBoundingClientRect().top + scrollY);
      const k = Math.min(tops.length - 2, Math.floor(r));
      window.scrollTo({ top: tops[k] + (tops[k + 1] - tops[k]) * (r - k), behavior: 'instant' });
    }, route);
    await sleep(900);
    await page.shot(`${folder}/${String(i).padStart(2, '0')}-${route.toFixed(2)}.jpg`);
  }
  if (page.problems.length) console.log(page.problems.join('\n'));
} finally {
  await browser.close();
}
