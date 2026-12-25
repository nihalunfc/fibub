// #T2348 Cartoon portrait (on-device AnimeGANv2)
export const path = '/everyday/anime-photo/';
import { gateReady, PERSON } from '../creator-b6-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/anime-photo/`); await page.waitForTimeout(300);
  const R = '.ap';
  check(await gateReady(page, R), 'anime-photo: model downloaded from fibub and ready');
  await page.setInputFiles(`${R} .ap-file`, PERSON); await page.waitForTimeout(400);
  await page.click(`${R} .ap-go`);
  await page.waitForFunction(() => /Done in|went wrong/.test(document.querySelector('.ap-info').textContent), null, { timeout: 180000 });
  const info = await page.textContent(`${R} .ap-info`);
  check(/359 × 448/.test(info), `anime-photo: painted at the worked example size (${info})`);
  const snap = () => page.$eval(`${R} .ap-canvas`, (c) => Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data));
  const full = await snap();
  await page.$eval(`${R} .ap-str`, (e) => { e.value = '0'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  const none = await snap();
  let d = 0; for (let i = 0; i < full.length; i += 4) d += Math.abs(full[i] - none[i]);
  check(d / (full.length / 4) > 5, `anime-photo: the painting differs clearly from the photo (${(d / (full.length / 4)).toFixed(1)})`);
  await page.$eval(`${R} .ap-str`, (e) => { e.value = '100'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(`${R} .ap-jpg`)]);
  check(dl.suggestedFilename() === 'person-cartoon.jpg', 'anime-photo: JPG downloads');
};
