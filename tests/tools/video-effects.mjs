// #T2315 Video effects
export const path = '/everyday/video-effects/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/video-effects/`); await page.waitForTimeout(300);
  const R = '.vfx';
  await fjOpen(page, R, 'v', 'clip-h264.mp4');
  check((await page.textContent(R + ' .fj-plan')).startsWith('VHS tape on 320 × 240, 2.0 s'), `effects: plan (${await page.textContent(R + ' .fj-plan')})`);
  await page.selectOption(R + ' [data-k=fx]', 'bw'); await page.fill(R + ' [data-k=amt]', '1'); await page.waitForTimeout(700);
  const p = await fjPixel(page, R, 0.5, 0.5);
  check(Math.abs(p[0] - p[1]) <= 2 && Math.abs(p[1] - p[2]) <= 2, `effects: black and white preview is grey (${p})`);
  await page.selectOption(R + ' [data-k=fx2]', 'vignette'); await page.waitForTimeout(500);
  check((await page.textContent(R + ' .fj-plan')).startsWith('Black and white + Vignette'), 'effects: second effect');
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240' && Math.abs(r.duration - 2) < 0.15, `effects: result (${r.size}, ${r.duration}; ${r.text})`);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .fj-dl')]);
  check(/^clip-h264-bw\.(mp4|webm)$/.test(d.suggestedFilename()), `effects: download name ${d.suggestedFilename()}`);
};
