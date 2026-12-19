// #T2305 Vertical video
export const path = '/everyday/vertical-video-maker/';
import { fjOpen, fjRender, fjPixel } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/vertical-video-maker/`); await page.waitForTimeout(300);
  await fjOpen(page, '.vvm', 'v', 'clip-h264.mp4');
  check((await page.textContent('.vvm .fj-plan')).includes('320 × 240 becomes 1080 × 1920, 2.0 s'), `vertical-video: plan (${await page.textContent('.vvm .fj-plan')})`);
  // The preview canvas is tall; the top band is the blurred copy (not pure black) and the middle shows the video.
  const dims = await page.$eval('.vvm .fj-canvas', (c) => [c.width, c.height]);
  check(dims[1] > dims[0] * 1.7, `vertical-video: preview is tall (${dims})`);
  await page.selectOption('.vvm [data-k=res]', '720');
  const r = await fjRender(page, '.vvm');
  check(r.size.join('x') === '720x1280', `vertical-video: result 720 × 1280 (${r.size}; ${r.text})`);
  check(Math.abs(r.duration - 2) < 0.15, `vertical-video: length kept (${r.duration})`);
  await page.selectOption('.vvm [data-k=fill]', 'colour');
  await page.$eval('.vvm [data-k=colour]', (e) => { e.value = '#ff0000'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(600);
  const top = await fjPixel(page, '.vvm', 0.5, 0.05);
  check(top[0] > 200 && top[1] < 40, `vertical-video: colour bars are red (${top})`);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.vvm .fj-dl')]);
  check(/^clip-h264-9x16\.(mp4|webm)$/.test(d.suggestedFilename()), `vertical-video: download name ${d.suggestedFilename()}`);
};
