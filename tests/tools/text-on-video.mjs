// #T2307 Text on video
export const path = '/everyday/text-on-video/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/text-on-video/`); await page.waitForTimeout(300);
  const R = '.tov';
  await fjOpen(page, R, 'v', 'clip-h264.mp4');
  check((await page.textContent(R + ' .fj-plan')).startsWith('1 piece of text on a 320 × 240, 2.0 s video'), `text-on-video: plan (${await page.textContent(R + ' .fj-plan')})`);
  // White text with a black outline on the top band at 0.5 s: some pure white pixels appear near the top.
  await page.fill(R + ' [data-k=t1]', 'HELLO WORLD'); await page.fill(R + ' [data-k=z1]', '12');
  await page.$eval(R + ' .fj-scrub', (e) => { e.value = '1'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(800);
  const white = await page.$eval(R + ' .fj-canvas', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, Math.round(c.height * 0.3)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 245 && d[i + 1] > 245 && d[i + 2] > 245) n++; return n; });
  check(white > 50, `text-on-video: title drawn near the top (${white} white pixels)`);
  await page.fill(R + ' [data-k=t2]', 'Second line');
  check((await page.textContent(R + ' .fj-plan')).startsWith('2 pieces'), 'text-on-video: second text counted');
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240' && Math.abs(r.duration - 2) < 0.15, `text-on-video: result 320 × 240, 2 s (${r.size}, ${r.duration}; ${r.text})`);
};
