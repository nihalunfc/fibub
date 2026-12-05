// #T1096 Photo watermark
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { unzipSync } from 'fflate';
import { anchor, tileCentres, safeName } from '../../src/lib/web/watermark.ts';
export const path = '/everyday/photo-watermark/';
export default async ({ page, check, BASE, OUT }) => {
  // placement maths
  const a = anchor('br', 1000, 800, 200, 50, 30), m = anchor('mc', 1000, 800, 200, 50, 30), t = anchor('tl', 1000, 800, 200, 50, 30);
  check(a.x === 770 && a.y === 720 && m.x === 400 && m.y === 375 && t.x === 30 && t.y === 30, 'photo-watermark: anchors bottom-right 770,720; centre 400,375; top-left 30,30');
  check(tileCentres(1000, 800, 200, 50, 20, 0).length > 30 && tileCentres(100, 100, 0.1, 0.1, 0, 0).length === 4000, 'photo-watermark: tiles cover the photo and are capped');
  const used = new Set(); check(safeName('My Photo.JPG', used, 'jpg') === 'My_Photo-watermarked.jpg' && safeName('My Photo.png', used, 'jpg') === 'My_Photo-watermarked-2.jpg', 'photo-watermark: file names are safe and unique');

  // make two test pictures in the browser
  mkdirSync(OUT, { recursive: true });
  await page.goto(`${BASE}/everyday/photo-watermark/`); await page.waitForTimeout(400);
  const mk = async (w, h, type) => { const d = await page.evaluate(([w, h, type]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#336699'; g.fillRect(0, 0, w, h); return c.toDataURL(type); }, [w, h, type]); return Buffer.from(d.split(',')[1], 'base64'); };
  writeFileSync(OUT + 'pw1.png', await mk(600, 400, 'image/png')); writeFileSync(OUT + 'pw2.jpg', await mk(300, 500, 'image/jpeg'));
  check(await page.locator('.pw .pw-set').isHidden(), 'photo-watermark: settings hidden until photos are chosen');
  await page.setInputFiles('.pw .pw-files', [OUT + 'pw1.png', OUT + 'pw2.jpg']); await page.waitForTimeout(500);
  check((await page.textContent('.pw .pw-count')).startsWith('2 photos ready') && await page.locator('.pw .pw-set').isVisible(), 'photo-watermark: two photos accepted');
  // the preview has the white mark in the bottom-right corner and not at top-left
  const px = (x, y) => page.evaluate(([x, y]) => { const c = document.querySelector('.pw-canvas'); const d = c.getContext('2d').getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; }, [x, y]);
  const lightInCorner = await page.evaluate(() => { const c = document.querySelector('.pw-canvas'); const g = c.getContext('2d'); const d = g.getImageData(c.width * 0.55, c.height * 0.8, c.width * 0.45, c.height * 0.2).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150) n++; return n; });
  const lightTopLeft = await page.evaluate(() => { const c = document.querySelector('.pw-canvas'); const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width * 0.3, c.height * 0.3).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150) n++; return n; });
  check(lightInCorner > 20 && lightTopLeft === 0, `photo-watermark: preview mark sits bottom-right (${lightInCorner} light px there, ${lightTopLeft} top-left)`);
  await page.click('.pw-posgrid label:nth-child(1)'); await page.waitForTimeout(100);
  const tl2 = await page.evaluate(() => { const c = document.querySelector('.pw-canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width * 0.5, c.height * 0.3).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150) n++; return n; });
  check(tl2 > 20, 'photo-watermark: choosing top-left moves the mark');
  await page.check('.pw [data-k="tile"]'); await page.waitForTimeout(100);
  check(await page.locator('.pw .pw-tile').isVisible() && await page.locator('.pw .pw-pos').isHidden(), 'photo-watermark: tile mode shows spacing, hides position');
  // run and download the ZIP
  await page.click('.pw .pw-go'); await page.waitForSelector('.pw .pw-zip', { timeout: 20000 });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pw .pw-zip')]);
  const p = OUT + 'pw.zip'; await dl.saveAs(p);
  const z = unzipSync(new Uint8Array(readFileSync(p)));
  check(Object.keys(z).sort().join() === 'pw1-watermarked.png,pw2-watermarked.jpg' && z['pw1-watermarked.png'][1] === 0x50 && z['pw2-watermarked.jpg'][0] === 0xff, 'photo-watermark: ZIP holds a PNG and a JPG with the right names');
  // blank text edge case
  await page.fill('.pw [data-k="text"]', ''); await page.click('.pw .pw-go');
  check((await page.textContent('.pw .pw-status')).includes('Type the words'), 'photo-watermark: blank text gives a message');
  void px;
};
