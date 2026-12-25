// #T2309 Split screen
export const path = '/everyday/split-screen-video/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/split-screen-video/`); await page.waitForTimeout(300);
  const R = '.ssv';
  await fjOpen(page, R, 'a', 'clip-h264.mp4');
  await fjOpen(page, R, 'b', 'green-screen.mp4');
  check((await page.textContent(R + ' .fj-plan')).startsWith('1080 × 1920, 2.0 s. Sound: both'), `split: plan (${await page.textContent(R + ' .fj-plan')})`);
  await page.$eval(R + ' .fj-scrub', (e) => { e.value = '0.5'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(800);
  const bottom = await fjPixel(page, R, 0.05, 0.75), line = await fjPixel(page, R, 0.5, 0.5);
  check(bottom[1] > 140 && bottom[0] < 40, `split: second video (green) in the bottom half (${bottom})`);
  check(line[0] > 190 && line[1] > 190, `split: white line between (${line})`);
  await page.selectOption(R + ' [data-k=res]', '720'); await page.fill(R + ' [data-k=off]', '1'); await page.selectOption(R + ' [data-k=len]', 'long');
  check((await page.textContent(R + ' .fj-plan')).includes('3.0 s'), 'split: offset makes it longer');
  const r = await fjRender(page, R);
  check(r.size.join('x') === '720x1280' && Math.abs(r.duration - 3) < 0.15, `split: result (${r.size}, ${r.duration}; ${r.text})`);
};
