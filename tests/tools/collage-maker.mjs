// #T1138 Collage maker
import { readFileSync } from 'node:fs';
import { layoutsFor, cellRect } from '../../src/lib/image/collage.ts';
export const path = '/everyday/collage-maker/';
export default async ({ page, check, BASE }) => {
  page.setDefaultTimeout(15000);
  { // equal boxes and equal gaps: 4 stacked beside one big photo on 2400 x 1350 with border 15 (g = 20.25 px)
    const hs = layoutsFor(5).find((l) => l.id === 'hero').cells.map((c) => cellRect(c, 2400, 1350, 15));
    const eq = (a, b) => Math.abs(a - b) < 0.01;
    check(hs.slice(1).every((r) => eq(r.h, hs[1].h)) && eq(hs[2].y - (hs[1].y + hs[1].h), 20.25) && eq(hs[4].y + hs[4].h, 1350 - 20.25) && eq(cellRect([0, 0, 0.5, 0.5], 2000, 2000, 20).w, 940), 'collage-maker: stacked boxes are the same size with gaps as wide as the border');
  }
  const vp = page.viewportSize(); await page.setViewportSize({ width: 375, height: 900 });
  await page.goto(`${BASE}/everyday/collage-maker/`); await page.waitForTimeout(500);
  const files = [];
  for (const [n, col] of [['red', '#f00'], ['green', '#0f0'], ['blue', '#00f'], ['yellow', '#ff0']]) {
    const b64 = await page.evaluate((col) => { const c = document.createElement('canvas'); c.width = 100; c.height = 100; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 100, 100); return c.toDataURL().split(',')[1]; }, col);
    files.push({ name: n + '.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  }
  await page.setInputFiles('.cm-input', files);
  await page.waitForSelector('.cm-ed:not([hidden])');
  const px = (x, y) => page.evaluate(([x, y]) => [...document.querySelector('.cm-canvas').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3), [x, y]);
  const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 12);
  check((await page.textContent('.cm-info')).includes('4 photos') && (await page.textContent('.cm-info')).includes('2000 x 2000'), 'collage-maker: 4 photos on square 2000 x 2000');
  check(same(await px(200, 200), [255, 0, 0]) && same(await px(600, 200), [0, 255, 0]) && same(await px(200, 600), [0, 0, 255]) && same(await px(600, 600), [255, 255, 0]), 'collage-maker: 2 x 2 grid puts the photos in order');
  // swap by tapping first and last
  await page.locator('.cm-canvas').scrollIntoViewIfNeeded();
  const box = await page.locator('.cm-canvas').boundingBox();
  await page.mouse.click(box.x + box.width * 0.25, box.y + box.height * 0.25);
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.75);
  check(same(await px(200, 200), [255, 255, 0]) && same(await px(600, 600), [255, 0, 0]), 'collage-maker: tap one then another swaps them');
  // drag swap: green (top right) onto blue (bottom left)
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.25); await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.75, { steps: 4 }); await page.mouse.up();
  check(same(await px(600, 200), [0, 0, 255]) && same(await px(200, 600), [0, 255, 0]), 'collage-maker: dragging one onto another swaps them');
  // border 20 of 1000 on a 800 px preview: junction at the centre is the border colour (white)
  await page.fill('.cm-border', '40'); await page.dispatchEvent('.cm-border', 'input');
  check(same(await px(400, 400), [255, 255, 255]) && same(await px(5, 5), [255, 255, 255]), 'collage-maker: border shows at the edge and between photos');
  // 4:5 size and PNG download dimensions
  await page.selectOption('.cm-size', 'portrait'); await page.selectOption('.cm-fmt', 'image/png');
  const dl = await Promise.all([page.waitForEvent('download'), page.click('.cm-dl')]);
  const b = readFileSync(await dl[0].path());
  check(b.readUInt32BE(16) === 1600 && b.readUInt32BE(20) === 2000 && dl[0].suggestedFilename() === 'collage.png', 'collage-maker: PNG saved at 1600 x 2000');
  // layouts for 3 photos include a hero layout; one photo gives a message
  await page.click('.cm-reset');
  await page.setInputFiles('.cm-input', files[0]); await page.waitForTimeout(300);
  check((await page.textContent('.cm-say')).includes('at least 2'), 'collage-maker: one photo asks for at least 2');
  if (vp) await page.setViewportSize(vp);
};
