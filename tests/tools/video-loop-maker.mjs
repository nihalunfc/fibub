// #T2312 Loop maker
export const path = '/everyday/video-loop-maker/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/video-loop-maker/`); await page.waitForTimeout(300);
  const R = '.vlm';
  await fjOpen(page, R, 'v', 'clip-h264.mp4');
  check((await page.textContent(R + ' .fj-plan')).startsWith('Each loop is 1.5 s (the last 0.5 s fade into the start), 1.5 s in all'), `loop: plan (${await page.textContent(R + ' .fj-plan')})`);
  await page.fill(R + ' [data-k=times]', '3');
  check((await page.textContent(R + ' .fj-plan')).includes('4.5 s in all'), 'loop: 3 repeats');
  const r = await fjRender(page, R);
  check(Math.abs(r.duration - 4.5) < 0.2 && r.size.join('x') === '320x240', `loop: result 4.5 s (${r.duration}, ${r.size}; ${r.text})`);
  const lv = await fjLevels(page, R, [[0.2, 1.2], [1.7, 2.7]]);
  check(lv[0] > 0.01 && Math.abs(lv[0] - lv[1]) < lv[0] * 0.3, `loop: sound repeats (${lv})`);
};
