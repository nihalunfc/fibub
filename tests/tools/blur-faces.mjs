// #T1139 Blur faces and plates
import { readFileSync } from 'node:fs';
export const path = '/documents/blur-faces/';
export default async ({ page, check, BASE }) => {
  page.setDefaultTimeout(15000);
  await page.goto(`${BASE}/documents/blur-faces/`); await page.waitForTimeout(500);
  // 200 x 100 picture: left half pure red, right half pure blue; sharp edge at x = 100
  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 200; c.height = 100; const x = c.getContext('2d'); x.fillStyle = '#f00'; x.fillRect(0, 0, 100, 100); x.fillStyle = '#00f'; x.fillRect(100, 0, 100, 100); return c.toDataURL().split(',')[1]; });
  await page.setInputFiles('.bf-input', { name: 'edge.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await page.waitForSelector('.bf-ed:not([hidden])');
  const px = (x, y) => page.evaluate(([x, y]) => [...document.querySelector('.bf-canvas').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3), [x, y]);
  check((await page.textContent('.bf-info')).includes('No boxes yet') && (await page.textContent('.bf-info')).includes('200 x 100'), 'blur-faces: starts with no boxes, 200 x 100 px');
  await page.locator('.bf-canvas').scrollIntoViewIfNeeded();
  const box = await page.locator('.bf-canvas').boundingBox();
  const at = (fx, fy) => [box.x + box.width * fx, box.y + box.height * fy];
  const draw = async () => { const a = at(0.3, 0.2), z = at(0.7, 0.8); await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...z, { steps: 4 }); await page.mouse.up(); };
  await draw();
  check((await page.textContent('.bf-info')).startsWith('1 box'), 'blur-faces: dragging draws one box');
  // blur: pixel just left of the edge (inside the box x 60..140) is no longer pure red
  const p = await px(98, 50); check(p[2] > 20 && p[0] < 250, `blur-faces: blur mixes red and blue at the edge ${JSON.stringify(p)}`);
  // black box
  await page.click('[data-mode="black"]'); await page.waitForTimeout(200);
  const k = await px(100, 50); check(k[0] === 0 && k[1] === 0 && k[2] === 0, 'blur-faces: black box makes the area black');
  const outside = await px(20, 50); check(outside[0] > 240 && outside[2] < 15, 'blur-faces: outside the box stays red');
  // pixelate with strength 100: large blocks, both colours present across the box but flat in blocks
  await page.click('[data-mode="pixel"]'); await page.waitForTimeout(200);
  const a = await px(98, 50), b = await px(99, 51), c = await px(101, 50);
  check(JSON.stringify(b) === JSON.stringify(c) && JSON.stringify(a) !== JSON.stringify(b), `blur-faces: pixelate makes flat squares ${JSON.stringify([a, b, c])}`);
  // remove last, and download keeps a JPG name
  await page.click('.bf-undo');
  check((await page.textContent('.bf-info')).startsWith('No boxes'), 'blur-faces: Remove last clears the box');
  const o = await px(98, 50); check(o[0] > 240 && o[2] < 15, 'blur-faces: picture is back to the original');
  await draw();
  const dl = await Promise.all([page.waitForEvent('download'), page.click('.bf-dl')]);
  const buf = readFileSync(await dl[0].path());
  check(dl[0].suggestedFilename() === 'edge-hidden.jpg' && buf[0] === 0xff && buf[1] === 0xd8 && !buf.includes(Buffer.from('Exif')), 'blur-faces: downloads a JPG with no Exif block');
  await page.click('.bf-new');
  await page.setInputFiles('.bf-input', { name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await page.waitForTimeout(300);
  check((await page.textContent('.bf-say')).includes('could not open'), 'blur-faces: a non-picture gives a friendly message');
};
