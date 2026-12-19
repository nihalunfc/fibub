// #T2310 Picture in picture
export const path = '/everyday/picture-in-picture/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/picture-in-picture/`); await page.waitForTimeout(300);
  const R = '.pip';
  await fjOpen(page, R, 'a', 'clip-h264.mp4');
  await fjOpen(page, R, 'b', 'green-screen.mp4');
  check((await page.textContent(R + ' .fj-plan')).startsWith('320 × 240, 2.0 s'), `pip: plan (${await page.textContent(R + ' .fj-plan')})`);
  await page.fill(R + ' [data-k=bw]', '0'); await page.selectOption(R + ' [data-k=shape]', 'square');
  await page.$eval(R + ' .fj-scrub', (e) => { e.value = '0.5'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(800);
  const br = await fjPixel(page, R, 0.9, 0.85), tl = await fjPixel(page, R, 0.1, 0.15);
  check(br[1] > 140 && br[0] < 40, `pip: small green video in the bottom right (${br})`);
  check(!(tl[1] > 140 && tl[0] < 40), `pip: not in the top left (${tl})`);
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240' && Math.abs(r.duration - 2) < 0.15, `pip: result (${r.size}, ${r.duration}; ${r.text})`);
};
