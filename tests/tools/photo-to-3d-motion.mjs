// #T2349 3D photo motion (on-device Depth Anything)
export const path = '/everyday/photo-to-3d-motion/';
import { gateReady, PERSON } from '../creator-b6-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/photo-to-3d-motion/`); await page.waitForTimeout(300);
  const R = '.p3';
  check(await gateReady(page, R), 'photo-to-3d-motion: model downloaded from fibub and ready');
  await page.setInputFiles(`${R} .p3-file`, PERSON);
  await page.waitForFunction(() => /Depth found|went wrong/.test(document.querySelector('.p3-info').textContent), null, { timeout: 180000 });
  check(/Depth found/.test(await page.textContent(`${R} .p3-info`)), 'photo-to-3d-motion: depth found');
  await page.check(`${R} .p3-depth`); await page.waitForTimeout(400);
  const dep = await page.$eval(`${R} .p3-canvas`, (c) => { const x = c.getContext('2d'); const at = (fx, fy) => x.getImageData(Math.floor(c.width * fx), Math.floor(c.height * fy), 1, 1).data[0]; return [at(0.5, 0.35), at(0.03, 0.05)]; });
  check(dep[0] > dep[1] + 30, `photo-to-3d-motion: face is nearer than the corner (${dep})`);
  await page.uncheck(`${R} .p3-depth`);
  await page.selectOption(`${R} .p3-len`, '3'); await page.selectOption(`${R} .p3-shape`, '1:1');
  await page.click(`${R} .p3-go`);
  await page.waitForFunction(() => /Video ready|went wrong/.test(document.querySelector('.p3-info').textContent), null, { timeout: 240000 });
  const info = await page.textContent(`${R} .p3-info`);
  check(/1080 × 1080, 3 s/.test(info), `photo-to-3d-motion: square 3 s video (${info})`);
};
