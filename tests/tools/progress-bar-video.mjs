// #T2324 Progress bar
export const path = '/everyday/progress-bar-video/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/progress-bar-video/`); await page.waitForTimeout(300);
  const R = '.pbv';
  await fjOpen(page, R, 'v', 'clip-h264.mp4');
  await page.uncheck(R + ' [data-k=round]'); await page.fill(R + ' [data-k=th]', '4');
  const at = async (t) => { await page.$eval(R + ' .fj-scrub', (e, t) => { e.value = String(t); e.dispatchEvent(new Event('input', { bubbles: true })); }, t); await page.waitForTimeout(700); };
  await at(1);
  // Half-way: bar colour on the left of the bottom edge, not on the right.
  const l = await fjPixel(page, R, 0.25, 0.985), rr = await fjPixel(page, R, 0.75, 0.985);
  check(l[0] > 230 && l[1] < 80 && !(rr[0] > 230 && rr[1] < 80), `progress: half full at 1 s of 2 (${l} / ${rr})`);
  await at(1.95);
  const full = await fjPixel(page, R, 0.97, 0.985);
  check(full[0] > 230 && full[1] < 80, `progress: full at the end (${full})`);
  await page.selectOption(R + ' [data-k=kind]', 'both');
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240' && Math.abs(r.duration - 2) < 0.15, `progress: result (${r.size}, ${r.duration}; ${r.text})`);
};
