// #T2329 Before after reel
export const path = '/everyday/before-after-video/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/before-after-video/`); await page.waitForTimeout(300);
  const R = '.bav';
  await fjOpenMade(page, R, 'a', 'image', '#ff0000');
  await fjOpenMade(page, R, 'b', 'image', '#0000ff');
  check((await page.textContent(R + ' .fj-plan')).startsWith('1080 × 1920, 6.0 s, no sound'), `before-after: plan (${await page.textContent(R + ' .fj-plan')})`);
  const at = async (t) => { await page.$eval(R + ' .fj-scrub', (e, t) => { e.value = String(t); e.dispatchEvent(new Event('input', { bubbles: true })); }, t); await page.waitForTimeout(500); };
  await at(0.1);
  const a0 = await fjPixel(page, R, 0.1, 0.9);
  await at(3);
  const a1 = await fjPixel(page, R, 0.1, 0.9);
  check(a0[0] > 200 && a1[2] > 200 && a1[0] < 50, `before-after: wipes from before (red) to after (blue) (${a0} -> ${a1})`);
  await at(5.9);
  const l = await fjPixel(page, R, 0.1, 0.9), r2 = await fjPixel(page, R, 0.9, 0.9);
  check(l[2] > 200 && r2[0] > 200, `before-after: ends split half and half (${l} / ${r2})`);
  await page.fill(R + ' [data-k=len]', '2'); await page.selectOption(R + ' [data-k=shape]', '1:1');
  const r = await fjRender(page, R);
  check(r.size.join('x') === '1080x1080' && Math.abs(r.duration - 2) < 0.15, `before-after: result (${r.size}, ${r.duration}; ${r.text})`);
};
