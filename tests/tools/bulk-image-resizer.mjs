// #T1138 Bulk photo resizer
import { readFileSync } from 'node:fs';
export const path = '/everyday/bulk-image-resizer/';
export default async ({ page, check, BASE }) => {
  page.setDefaultTimeout(15000);
  await page.goto(`${BASE}/everyday/bulk-image-resizer/`); await page.waitForTimeout(500);
  const mk = (w, h, col) => page.evaluate(([w, h, col]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, w, h); return c.toDataURL('image/png').split(',')[1]; }, [w, h, col]);
  const f = async (name, w, h, col) => ({ name, mimeType: 'image/png', buffer: Buffer.from(await mk(w, h, col), 'base64') });
  await page.setInputFiles('.b-input', [await f('trip.png', 4000, 3000, '#c00'), await f('tall.png', 600, 900, '#0a0'), await f('small.png', 300, 200, '#00c')]);
  await page.waitForFunction(() => document.querySelectorAll('.b-list li').length === 3);
  const sts = async () => page.$$eval('.b-list .st', (e) => e.map((x) => x.textContent));
  let s = await sts();
  check(s[0].includes('4000 x 3000 px to 1600 x 1200 px') && s[1].includes('600 x 900 px to 1067 x 1600') === false && s[1].includes('kept as is'), 'bulk-image-resizer: long edge 1600 -> 1600 x 1200; 900-high photo not enlarged');
  check(s[2].includes('kept as is'), 'bulk-image-resizer: small photo is kept when not enlarging');
  await page.fill('.b-long', '450'); s = await sts();
  check(s[0].includes('to 450 x 338 px') && s[1].includes('to 300 x 450 px'), 'bulk-image-resizer: long edge 450 -> 450 x 338 and 300 x 450 (rounded)');
  await page.selectOption('.b-mode', 'percent'); await page.fill('.b-pct', '25'); s = await sts();
  check(s[0].includes('to 1000 x 750 px') && s[1].includes('to 150 x 225 px'), 'bulk-image-resizer: 25 percent -> 1000 x 750');
  await page.selectOption('.b-mode', 'exact'); await page.fill('.b-width', '200'); await page.fill('.b-height', '200'); await page.selectOption('.b-fit', 'fill'); s = await sts();
  check(s[0].includes('to 200 x 200 px') && s[2].includes('to 200 x 200 px'), 'bulk-image-resizer: exact fill 200 x 200');
  // pattern and JPG ZIP
  await page.selectOption('.b-mode', 'long'); await page.fill('.b-long', '100'); await page.fill('.b-pat', 'pic-{n}');
  check((await page.textContent('.b-ex')).includes('pic-1.jpg'), 'bulk-image-resizer: pattern {n} gives pic-1.jpg');
  await page.fill('.b-pat', 'pic-{n}'); await page.click('.b-go');
  await page.waitForFunction(() => !document.querySelector('.b-zip').hidden);
  const dl = await Promise.all([page.waitForEvent('download'), page.click('.b-zip')]);
  const zb = readFileSync(await dl[0].path()); const text = zb.toString('latin1');
  check(zb[0] === 0x50 && zb[1] === 0x4b && text.includes('pic-1.jpg') && text.includes('pic-3.jpg'), 'bulk-image-resizer: ZIP holds pic-1.jpg to pic-3.jpg');
  s = await sts(); check(s[0].startsWith('Done: 100 x 75 px'), 'bulk-image-resizer: first photo resized to 100 x 75');
  // edge: zero and negative sizes, and a non-picture
  await page.fill('.b-long', '0'); check((await page.textContent('.b-say')).includes('between 16 and 20000'), 'bulk-image-resizer: long edge 0 gives a message');
  await page.fill('.b-long', '-5'); check((await page.textContent('.b-say')).includes('between 16'), 'bulk-image-resizer: negative gives a message');
  await page.setInputFiles('.b-input', { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }); await page.waitForTimeout(300);
  check((await page.textContent('.b-say')).includes('skipped') && !(await page.textContent('.br2')).includes('NaN'), 'bulk-image-resizer: non-picture skipped with a message, no NaN');
};
