// #T1288 Scale bar
import { readFileSync } from 'node:fs';
import { niceLength, pixelSizeFromLine, convertSize, barPixels } from '../../src/lib/sci/add-scale-bar.ts';
export const path = '/science/add-scale-bar/';
const R = '.sb ';
export default async ({ page, check, BASE, OUT }) => {
  // the maths on its own
  check(niceLength(3.2) === 2 && niceLength(0.07) === 0.05 && niceLength(1000) === 1000 && niceLength(499) === 200 && Number.isNaN(niceLength(0)), 'add-scale-bar: nice lengths 3.2 -> 2, 0.07 -> 0.05, 499 -> 200');
  check(Math.abs(pixelSizeFromLine(400, 10) - 0.025) < 1e-12 && convertSize(1, 'um', 'nm') === 1000 && Math.abs(barPixels(5, 0.02) - 250) < 1e-9 && Number.isNaN(pixelSizeFromLine(0, 5)), 'add-scale-bar: line 400 px = 10 um -> 0.025 um/px; bar 5 um at 0.02 = 250 px');
  await page.goto(BASE + path); await page.waitForTimeout(300);
  // an 800 x 600 black image
  const png = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 800; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 800, 600); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await page.setInputFiles(R + '.sb-file', { name: 'test.png', mimeType: 'image/png', buffer: png }); await page.waitForTimeout(500);
  const t = (c) => page.textContent(R + c);
  check((await t('.sb-cal')).includes('0.02 µm per pixel') && (await t('.sb-fov')).includes('800 × 600 px = 16 × 12 µm'), 'add-scale-bar: calibration shown: 0.02 um/px, field 16 x 12 um');
  check((await t('.sb-barinfo')).includes('Bar 2 µm = 100 px'), 'add-scale-bar: automatic bar for 0.02 um/px, 800 px wide: 2 um = 100 px (' + (await t('.sb-barinfo')) + ')');
  // download and measure the white bar in the saved PNG
  const wide = async () => {
    const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.sb-dl')]); const f = OUT + 'sb.png'; await d.saveAs(f);
    const b64 = readFileSync(f).toString('base64');
    return page.evaluate(async (s) => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let best = 0; for (let y = 0; y < c.height; y++) { let run = 0; for (let i = 0; i < c.width; i++) { const o = (y * c.width + i) * 4; if (d[o] > 250 && d[o + 1] > 250 && d[o + 2] > 250) { run++; if (run > best) best = run; } else run = 0; } } return { w: im.width, h: im.height, best }; }, b64);
  };
  { const r = await wide(); check(r.w === 800 && r.h === 600 && r.best === 100, `add-scale-bar: saved PNG is 800 x 600 and the bar is exactly 100 px wide (${r.w}x${r.h}, run ${r.best})`); }
  // typed length 5 um -> 250 px; typed 500 nm -> 25 px
  await page.fill(R + '.sb-len', '5'); check((await t('.sb-barinfo')).includes('Bar 5 µm = 250 px'), 'add-scale-bar: typed 5 um = 250 px');
  { const r = await wide(); check(r.best === 250, `add-scale-bar: saved bar for 5 um is 250 px (${r.best})`); }
  await page.fill(R + '.sb-len', '500'); await page.selectOption(R + '.sb-bu', 'nm'); check((await t('.sb-barinfo')).includes('Bar 500 nm = 25 px'), 'add-scale-bar: 500 nm at 0.02 um/px = 25 px');
  await page.selectOption(R + '.sb-bu', 'auto'); await page.fill(R + '.sb-len', '');
  // nm pixel size picks nm for the bar: 5 nm/px, 800 px -> max 800 nm -> 500 nm = 100 px
  await page.selectOption(R + '.sb-pu', 'nm'); await page.fill(R + '.sb-px', '5'); check((await t('.sb-barinfo')).includes('Bar 500 nm = 100 px'), 'add-scale-bar: 5 nm/px -> 500 nm = 100 px');
  await page.fill(R + '.sb-px', '5'); await page.selectOption(R + '.sb-pu', 'um'); await page.fill(R + '.sb-px', '0.02');
  // calibrating by drawing a line
  await page.click(R + '.sb-m[data-m="line"]'); await page.fill(R + '.sb-kl', '10');
  const box = await page.locator(R + '.sb-cv').boundingBox(); await page.locator(R + '.sb-cv').scrollIntoViewIfNeeded();
  const b2 = await page.locator(R + '.sb-cv').boundingBox();
  await page.mouse.move(b2.x + b2.width * 0.1, b2.y + b2.height * 0.5); await page.mouse.down(); await page.mouse.move(b2.x + b2.width * 0.6, b2.y + b2.height * 0.5, { steps: 5 }); await page.mouse.up();
  { const px = Number(await page.inputValue(R + '.sb-ll')); check(Math.abs(px - 400) < 4, `add-scale-bar: a line over 50% of the width is about 400 px (${px})`);
    await page.fill(R + '.sb-ll', '400'); check((await t('.sb-cal')).includes('0.025 µm per pixel') && (await t('.sb-cal')).includes('40 pixels per µm'), 'add-scale-bar: 400 px = 10 um -> 0.025 um/px'); }
  // edge cases
  await page.click(R + '.sb-m[data-m="size"]'); await page.fill(R + '.sb-px', '0'); check((await t('.sb-cal')).includes('above zero') && !(await page.textContent('.sb')).includes('NaN'), 'add-scale-bar: pixel size 0 gives a message, no NaN');
  await page.fill(R + '.sb-px', '0.02'); await page.fill(R + '.sb-len', '1000'); check((await t('.sb-barinfo')).includes('wider than the image'), 'add-scale-bar: a bar longer than the image is flagged');
  await page.fill(R + '.sb-len', '-3'); check(!(await page.textContent('.sb')).includes('NaN'), 'add-scale-bar: negative bar length handled');
};
