// #T1101 Image splitter
import { writeFileSync, readFileSync } from 'node:fs';
import { unzipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { gridTiles, posterPlan, PAPERS, mmToPt, tileName } from '../../src/lib/web/split.ts';
export const path = '/everyday/image-splitter/';
export default async ({ page, check, BASE, OUT }) => {
  const g = gridTiles(1000, 1000, 3, 3);
  check(g.length === 9 && g[4].x === 333 && g[4].w === 334 && g.reduce((s, t) => s + t.w * t.h, 0) === 1e6, 'image-splitter: 3x3 of 1000x1000 loses no pixels (areas add to 1,000,000)');
  const o = gridTiles(900, 600, 2, 3, 20); check(o[0].w === 320 && o[2].w === 300 && o[0].h === 320 && o[3].h === 300, 'image-splitter: overlap extends pieces except the last column and row');
  const [aw, ah] = PAPERS.a4; const m = mmToPt(10), ov = mmToPt(10);
  const pl = posterPlan(1200, 600, aw, ah, m, ov, 3); const pw = aw - 2 * m;
  check(pl.cols === 3 && Math.abs(pl.posterW - (3 * pw - 2 * ov)) < 1e-6 && pl.rows === 1 && pl.tiles.length === 3, 'image-splitter: poster 3 A4 sheets across a wide picture fits on 1 row (3 sheets)');
  const tall = posterPlan(800, 1200, aw, ah, m, ov, 2); check(tall.rows === 3 && Math.abs(tall.tiles.at(-1).y + tall.tiles.at(-1).dh - tall.posterH) < 1e-6, 'image-splitter: tall picture 2 across needs 3 rows and the last row ends at the poster edge');
  check(posterPlan(100, 100, aw, ah, m, 300, 2) === null && tileName('My pic.png', g[0], 9, 3, 3, true, 'png') === 'My_pic-post-9.png' && tileName('a.jpg', g[8], 9, 3, 3, true, 'png') === 'a-post-1.png' && tileName('a.jpg', g[4], 9, 3, 3, false, 'jpg') === 'a-r2c2.jpg', 'image-splitter: huge overlap refused; post-order names run 9 to 1');

  await page.goto(`${BASE}/everyday/image-splitter/`); await page.waitForTimeout(400);
  const d = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 900; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#c33'; x.fillRect(0, 0, 900, 600); x.fillStyle = '#33c'; x.fillRect(450, 0, 450, 600); return c.toDataURL('image/png'); });
  writeFileSync(OUT + 'is.png', Buffer.from(d.split(',')[1], 'base64'));
  check(await page.locator('.is .is-set').isHidden(), 'image-splitter: settings hidden until a picture is chosen');
  await page.setInputFiles('.is .is-file', OUT + 'is.png'); await page.waitForTimeout(400);
  check((await page.textContent('.is .is-info')).startsWith('9 pieces, each about 300 × 200 px'), 'image-splitter: 3x3 of 900x600 gives 300x200 pieces');
  await page.click('.is-chip[data-r="2"][data-c="3"]');
  check((await page.textContent('.is .is-info')).startsWith('6 pieces, each about 300 × 300 px'), 'image-splitter: chip 3x2 gives 6 pieces of 300x300');
  const [dz] = await Promise.all([page.waitForEvent('download'), page.click('.is .is-zip')]); await dz.saveAs(OUT + 'is.zip');
  const z = unzipSync(new Uint8Array(readFileSync(OUT + 'is.zip'))); const names = Object.keys(z).sort();
  check(names.length === 6 && names[0] === 'is-post-1.png' && names[5] === 'is-post-6.png' && z['is-post-1.png'][1] === 0x50, 'image-splitter: ZIP of 6 PNGs named in posting order');
  await page.fill('.is .is-cols', '0'); check((await page.textContent('.is .is-err')).includes('1 to 20') && await page.locator('.is .is-zip').isDisabled(), 'image-splitter: 0 columns gives a message');
  await page.fill('.is .is-cols', '3');
  await page.click('.is-mode[data-mode="poster"]'); await page.waitForTimeout(100);
  const info = await page.textContent('.is .is-info'); check(/^3 across × 2 down = 6 sheets\. The finished poster is about \d+\.\d × \d+\.\d cm/.test(info), 'image-splitter: poster info ' + info.slice(0, 40));
  const [dp] = await Promise.all([page.waitForEvent('download'), page.click('.is .is-pdf')]); await dp.saveAs(OUT + 'is.pdf');
  const pdf = await PDFDocument.load(readFileSync(OUT + 'is.pdf')); check(pdf.getPageCount() === 6 && Math.round(pdf.getPage(0).getWidth()) === 595, 'image-splitter: poster PDF has 6 A4 pages');
  await page.fill('.is .is-overlap', '200'); check((await page.textContent('.is .is-err')).includes('overlap'), 'image-splitter: overlap bigger than the page gives a message');
};
