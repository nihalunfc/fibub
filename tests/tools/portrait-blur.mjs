// #T2345 Portrait blur (on-device AI)
import { gateReady, openPhoto } from '../creator-b6-helpers.mjs';
export const path = '/everyday/portrait-blur/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/portrait-blur/`); await page.waitForTimeout(300);
  const R = '.pb', C = R + ' .pb-canvas';
  check(await gateReady(page, R), 'portrait-blur: models downloaded from fibub and ready');
  check(/Done/.test(await openPhoto(page, R)), 'portrait-blur: person found');
  await page.waitForFunction(() => /Done in/.test(document.querySelector('.pb-info').textContent), null, { timeout: 120000 });
  const sz = await page.$eval(C, (c) => [c.width, c.height]);
  check(sz.join('x') === '410x512', `portrait-blur: full size kept (${sz})`);
  const snap = () => page.$eval(C, (c) => Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data));
  const blurred = await snap();
  await page.evaluate(() => { const b = document.querySelector('.pb-orig'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  await page.waitForTimeout(150);
  const orig = await snap();
  await page.evaluate(() => { const b = document.querySelector('.pb-orig'); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); });
  let diff = 0, faceDiff = 0, n = 0, fn = 0;
  for (let y = 0; y < 512; y++) for (let x = 0; x < 410; x++) { const i = (y * 410 + x) * 4, d = Math.abs(blurred[i] - orig[i]) + Math.abs(blurred[i + 1] - orig[i + 1]) + Math.abs(blurred[i + 2] - orig[i + 2]); diff += d; n++; if (x > 150 && x < 260 && y > 90 && y < 170) { faceDiff += d; fn++; } }
  check(diff / n > 0.3, `portrait-blur: background changes (mean difference ${(diff / n).toFixed(2)})`);
  check(faceDiff / fn < diff / n * 0.5 + 0.5, `portrait-blur: face stays sharp (${(faceDiff / fn).toFixed(2)} vs ${(diff / n).toFixed(2)})`);
  await page.$eval(R + ' .pb-amount', (e) => { e.value = '0'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForFunction(() => /Done in/.test(document.querySelector('.pb-info').textContent), null, { timeout: 60000 }); await page.waitForTimeout(500);
  const zero = await snap(); let d0 = 0; for (let i = 0; i < zero.length; i += 4) d0 += Math.abs(zero[i] - orig[i]);
  check(d0 / n < 1, `portrait-blur: amount 0 leaves the photo as it was (${(d0 / n).toFixed(2)})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(R + ' .pb-jpg')]);
  check(dl.suggestedFilename() === 'portrait-blur.jpg', 'portrait-blur: JPG downloads');
};
