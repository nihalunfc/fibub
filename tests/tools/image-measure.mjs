// #T1289 Image measure
import { readFileSync } from 'node:fs';
import { lineAngle, angleAt, polyArea, roiGeometry, roiStats, lineProfile, greyOf } from '../../src/lib/sci/image-measure.ts';
export const path = '/science/image-measure/';
const R = '.im ';
export default async ({ page, check, BASE, OUT }) => {
  // the maths against hand-computed values on the same test picture the example button draws:
  // 240 x 160, grey 20 background, a 200 block at x 40..120, y 30..90, and a ramp (value = x) in rows 120..149
  const W = 240, H = 160, px = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = x >= 40 && x < 120 && y >= 30 && y < 90 ? 200 : y >= 120 && y < 150 ? x : 20; const o = (y * W + x) * 4; px[o] = px[o + 1] = px[o + 2] = v; px[o + 3] = 255; }
  const g = greyOf(px, 'lum');
  { const s = roiStats(g, W, H, { kind: 'rect', x0: 40, y0: 30, x1: 120, y1: 90 }); check(s.n === 4800 && s.mean === 200 && s.min === 200 && s.max === 200 && s.sum === 960000, 'image-measure: library rectangle 80 x 60 = 4800 px, mean 200, sum 960000'); }
  { const p = lineProfile(g, W, H, [20, 135], [220, 135]); check(p.v.length === 201 && Math.abs(p.v[0] - 19.5) < 1e-9 && Math.abs(p.v[200] - 219.5) < 1e-9, 'image-measure: library ramp profile runs 19.5 to 219.5 in 201 samples'); }
  check(Math.abs(lineAngle([10, 10], [70, 90]) + 53.13010235) < 1e-6 && Math.abs(angleAt([100, 100], [40, 100], [100, 160]) - 45) < 1e-9 && polyArea([[40, 30], [120, 30], [40, 90]]) === 2400 && Math.abs(roiGeometry({ kind: 'ellipse', x0: 40, y0: 30, x1: 120, y1: 90 }).area - 3769.911) < 0.01, 'image-measure: library angle -53.13, 45 degrees, triangle 2400, ellipse 3769.9');

  await page.setViewportSize({ width: 375, height: 1100 }); // tall, so the fixed bottom bar never covers the picture
  await page.goto(BASE + path); await page.waitForTimeout(300);
  await page.click(R + '.im-ex'); await page.waitForTimeout(500); // example: 4 px per um
  const cv = page.locator(R + '.im-cv'); await cv.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const pt = async (x, y) => { const r = await cv.boundingBox(); const [k, ox, oy] = (await cv.getAttribute('data-view')).split(',').map(Number); return [r.x + x * k + ox, r.y + y * k + oy]; };
  const drag = async (a, b) => { await cv.evaluate((e) => e.scrollIntoView({ block: 'center' })); const [x0, y0] = await pt(...a), [x1, y1] = await pt(...b); await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 3 }); await page.mouse.move(x1, y1, { steps: 3 }); await page.mouse.up(); await page.waitForTimeout(80); };
  const tap = async (p) => { const [x, y] = await pt(...p); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(60); };
  const tool = (n) => page.click(`${R}.im-tools [data-t="${n}"]`);
  const cell = async (id, k) => { const s = await page.textContent(`${R}.im-tab tr[data-id="${id}"] .c-${k}`); return s === '' ? '' : Number(s); };
  // line over the ramp: 200 px = 50 um at 4 px/um, angle 0, grey 19.5 .. 219.5, mean 119.5
  await drag([20, 135], [220, 135]);
  check((await cell(1, 'length')) === 50 && (await cell(1, 'angle')) === 0 && (await cell(1, 'min')) === 19.5 && (await cell(1, 'max')) === 219.5 && (await cell(1, 'mean')) === 119.5, `image-measure: ramp line 50 um, 0 deg, grey 19.5-219.5, mean 119.5 (${await cell(1, 'length')}, ${await cell(1, 'mean')})`);
  check(await page.isVisible(R + '.im-pcv') && (await page.textContent(R + '.im-pnote')).includes('201 samples'), 'image-measure: line profile plotted with 201 samples');
  // a slanted line: (10,10) -> (70,90) = 100 px = 25 um, -53.13 degrees
  await drag([10, 10], [70, 90]);
  check((await cell(2, 'length')) === 25 && Math.abs((await cell(2, 'angle')) + 53.1301) < 1e-3, `image-measure: slanted line 25 um at -53.13 deg (${await cell(2, 'length')}, ${await cell(2, 'angle')})`);
  // rectangle on the block: 4800 px = 300 um2, perimeter 280 px = 70 um, mean 200, IntDen 60000, RawIntDen 960000
  await tool('rect'); await drag([40, 30], [120, 90]);
  check((await cell(3, 'area')) === 300 && (await cell(3, 'perimeter')) === 70 && (await cell(3, 'pixels')) === 4800 && (await cell(3, 'mean')) === 200 && (await cell(3, 'intden')) === 60000 && (await cell(3, 'rawint')) === 960000, 'image-measure: rectangle 300 um2, perimeter 70, 4800 px, mean 200, IntDen 60000, RawIntDen 960000');
  // ellipse in the same box: pi*80*60/4 = 3769.9 px = 235.62 um2
  await tool('ellipse'); await drag([40, 30], [120, 90]);
  { const a = await cell(4, 'area'), n = await cell(4, 'pixels'); check(Math.abs(a - 235.6194) < 0.001 && Math.abs(n - 3770) < 40 && (await cell(4, 'mean')) === 200, `image-measure: ellipse area 235.62 um2, ${n} pixels, mean 200`); }
  // polygon: right triangle 80 x 60 = 2400 px = 150 um2
  await tool('poly'); await tap([40, 30]); await tap([120, 30]); await tap([40, 90]); await page.click(R + '.im-finish'); await page.waitForTimeout(100);
  check((await cell(5, 'area')) === 150 && (await cell(5, 'mean')) === 200, 'image-measure: triangle 150 um2, mean 200');
  // angles: 90 and 45 degrees
  await tool('angle'); await tap([120, 90]); await tap([40, 90]); await tap([40, 30]);
  await tap([100, 100]); await tap([40, 100]); await tap([100, 160]);
  check((await cell(6, 'angle')) === 90 && Math.abs((await cell(7, 'angle')) - 45) < 1e-6, `image-measure: angles 90 and 45 degrees (${await cell(6, 'angle')}, ${await cell(7, 'angle')})`);
  // zoom in and pan, then measure again: still exact
  await page.click(R + '.im-zin'); await page.click(R + '.im-zin'); await tool('pan');
  { const r = await cv.boundingBox(); await page.mouse.move(r.x + 100, r.y + 100); await page.mouse.down(); await page.mouse.move(r.x + 60, r.y + 80, { steps: 4 }); await page.mouse.up(); }
  await tool('line'); await drag([100, 60], [140, 60]); check((await cell(8, 'length')) === 10, `image-measure: after zoom and pan a 40 px line is still 10 um (${await cell(8, 'length')})`);
  // channel choice does not change a grey picture; the table lists 8 rows
  await page.selectOption(R + '.im-chan', 'r'); check((await cell(3, 'mean')) === 200 && (await page.locator(R + '.im-tab tbody tr').count()) === 8, 'image-measure: red channel of a grey picture gives the same mean; 8 rows');
  // setting the scale by drawing: the 200 px ramp line is 10 mm -> 20 px per mm
  await page.click(R + '.im-fit'); await page.click(R + '.im-setscale'); await drag([20, 135], [220, 135]); await page.fill(R + '.im-known', '10'); await page.fill(R + '.im-unit', 'mm'); await page.click(R + '.im-apply');
  check((await page.inputValue(R + '.im-ppu')) === '20' && (await cell(1, 'length')) === 10, `image-measure: scale by drawing: 200 px = 10 mm -> 20 px/mm, first line now 10 (${await page.inputValue(R + '.im-ppu')})`);
  // CSV
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.im-csv')]); await d.saveAs(OUT + 'im.csv'); const rows = readFileSync(OUT + 'im.csv', 'utf8').replace(/^﻿/, '').trim().split('\n'); check(rows.length === 9 && rows[0].startsWith('#,Type,Length (mm)') && rows[1].startsWith('1,Line,10,0,'), `image-measure: CSV has a header and 8 rows (${rows[1]})`); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.im-png')]); await d.saveAs(OUT + 'im.png'); const b = readFileSync(OUT + 'im.png'); check(b.readUInt32BE(16) === 240 && b.readUInt32BE(20) === 160, 'image-measure: overlay PNG is the original 240 x 160'); }
  // edge cases: a zero-length drag adds nothing, pixels-per-unit 0 falls back to pixels, delete removes a row
  await drag([50, 50], [50, 50]); check((await page.locator(R + '.im-tab tbody tr').count()) === 8, 'image-measure: a zero-length drag adds no row');
  await page.fill(R + '.im-ppu', '0'); check(!(await page.textContent('.im')).includes('NaN') && (await cell(1, 'length')) === 200, 'image-measure: pixels per unit 0 falls back to pixels, no NaN');
  await page.click(R + '.im-tab [data-del="8"]'); check((await page.locator(R + '.im-tab tbody tr').count()) === 7, 'image-measure: delete a row');
};
