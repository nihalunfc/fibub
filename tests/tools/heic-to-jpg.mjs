// #T1134 HEIC to JPG. Uses a real 64x48 HEIC (HEVC) fixture built by hand: red picture with a blue square.
import { readFileSync } from 'node:fs';
export const path = '/documents/heic-to-jpg/';
export default async ({ page, check, BASE }) => {
  page.setDefaultTimeout(30000);
  await page.goto(`${BASE}/documents/heic-to-jpg/`); await page.waitForTimeout(500);
  const heic = readFileSync(process.cwd() + '/tests/fixtures/red-blue-64x48.heic');
  await page.setInputFiles('.hj-input', { name: 'IMG_0001.HEIC', mimeType: 'image/heic', buffer: heic });
  await page.waitForFunction(() => /Done|could not/.test(document.querySelector('.hj-list .st')?.textContent || ''));
  check((await page.textContent('.hj-list .st')).startsWith('Done: 64 x 48 px'), 'heic-to-jpg: real HEIC decodes to 64 x 48 px');
  const dl = await Promise.all([page.waitForEvent('download'), page.click('.hj-list a')]);
  const buf = readFileSync(await dl[0].path());
  check(dl[0].suggestedFilename() === 'IMG_0001.jpg' && buf[0] === 0xff && buf[1] === 0xd8, 'heic-to-jpg: downloads IMG_0001.jpg with JPEG header');
  const px = await page.evaluate(async () => {
    const img = document.querySelector('.hj-list img'); await img.decode();
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    return [[...x.getImageData(2, 2, 1, 1).data], [...x.getImageData(16, 16, 1, 1).data]];
  });
  check(px[0][0] > 200 && px[0][1] < 60 && px[0][2] < 60 && px[1][2] > 200 && px[1][0] < 60, `heic-to-jpg: red background and blue square survive ${JSON.stringify(px)}`);
  // switch to PNG: reconverts the list
  await page.selectOption('.hj-fmt', 'image/png');
  await page.waitForFunction(() => document.querySelector('.hj-list a')?.download === 'IMG_0001.png');
  check(true, 'heic-to-jpg: switching to PNG renames the download to .png');
  // second file (PNG fallback path, not HEIC) and ZIP with unique names
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.setInputFiles('.hj-input', { name: 'IMG_0001.png', mimeType: 'image/png', buffer: png });
  await page.waitForFunction(() => document.querySelectorAll('.hj-list .st')[1]?.textContent.startsWith('Done'));
  const z = await Promise.all([page.waitForEvent('download'), page.click('.hj-zip')]);
  const zb = readFileSync(await z[0].path());
  const text = zb.toString('latin1');
  check(zb[0] === 0x50 && zb[1] === 0x4b && text.includes('IMG_0001.png') && text.includes('IMG_0001-2.png'), 'heic-to-jpg: ZIP holds both files with unique names');
  // edge: a broken file gets a friendly message
  await page.setInputFiles('.hj-input', { name: 'bad.heic', mimeType: 'image/heic', buffer: Buffer.from('not really a heic file at all') });
  await page.waitForFunction(() => document.querySelectorAll('.hj-list li.err').length === 1);
  check(!(await page.textContent('.hj')).includes('undefined'), 'heic-to-jpg: broken HEIC shows an error row, no crash');
};
