// #T2343 Photo upscaler (on-device Swin2SR)
export const path = '/everyday/photo-upscaler/';
import { gateReady, PERSON } from '../creator-b6-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/photo-upscaler/`); await page.waitForTimeout(300);
  const R = '.up';
  check(await gateReady(page, R), 'photo-upscaler: model downloaded from fibub and ready');
  await page.setInputFiles(`${R} .up-file`, PERSON); await page.waitForTimeout(400);
  await page.selectOption(`${R} .up-max`, '600');
  await page.click(`${R} .up-go`);
  await page.waitForFunction(() => /Done in|went wrong/.test(document.querySelector('.up-info').textContent), null, { timeout: 180000 });
  const info = await page.textContent(`${R} .up-info`);
  check(/410 × 512 became 820 × 1024/.test(info), `photo-upscaler: 2x size (${info})`);
  // AI result is sharper than plain resizing: compare edge energy.
  const sharp = await page.evaluate(() => {
    const e = (c) => { const x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 4; i < x.length; i += 4) s += Math.abs(x[i] - x[i - 4]); return s / (x.length / 4); };
    return [e(document.querySelector('.up-canvas')), e(document.querySelector('.up-before'))];
  });
  check(sharp[0] > sharp[1] * 1.03, `photo-upscaler: sharper than plain resize (${sharp.map((v) => v.toFixed(2))})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(`${R} .up-png`)]);
  check(dl.suggestedFilename() === 'person-upscaled.png', 'photo-upscaler: PNG downloads');
};
