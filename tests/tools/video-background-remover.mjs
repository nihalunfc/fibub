// #T2318 Video background remover (on-device AI: MediaPipe Selfie Segmenter)
export const path = '/everyday/video-background-remover/';
import { fjOpen, fjRender, fjPixel } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/video-background-remover/`); await page.waitForTimeout(300);
  const R = '.vbr-job';
  check((await page.textContent('.vbr .ai-gate-go')).includes('MB'), 'video-background-remover: download button shows the size');
  await page.click('.vbr .ai-gate-go');
  await page.waitForFunction(() => document.querySelector('.vbr .ai-gate').classList.contains('is-ready') || !document.querySelector('.vbr .ai-gate-err').hidden, null, { timeout: 90000 });
  check(await page.$eval('.vbr .ai-gate', (e) => e.classList.contains('is-ready')), 'video-background-remover: model downloaded from fibub and ready');
  await fjOpen(page, R, 'v', 'person.webm');
  await page.selectOption(R + ' [data-k=behind]', 'colour');
  await page.$eval(R + ' [data-k=bgc]', (e) => { e.value = '#00ff00'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForFunction((r) => { const c = document.querySelector(r + ' .fj-canvas'); const d = c.getContext('2d').getImageData(Math.floor(c.width * 0.04), Math.floor(c.height * 0.3), 1, 1).data; return d[1] > 200 && d[0] < 60; }, R, { timeout: 30000 }).catch(() => {});
  const corner = await fjPixel(page, R, 0.04, 0.3), face = await fjPixel(page, R, 0.5, 0.25), suit = await fjPixel(page, R, 0.5, 0.75);
  check(corner[1] > 200 && corner[0] < 60, `video-background-remover: background replaced by the colour (${corner})`);
  check(!(face[1] > 200 && face[0] < 60), `video-background-remover: face kept (${face})`);
  check(!(suit[1] > 200 && suit[0] < 60), `video-background-remover: body kept (${suit})`);
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x400' && Math.abs(r.duration - 2) < 0.2, `video-background-remover: result video (${r.size}, ${r.duration}; ${r.text})`);
};
