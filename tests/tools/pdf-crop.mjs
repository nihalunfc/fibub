// #T1153 PDF crop. The PDF logic is tested in Node (pdf.js workers do not load under a worktree dev server); the page flow is tested in the browser.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
export const path = '/documents/pdf-crop/';
export default async ({ page, check, BASE, OUT }) => {
  const { PDFDocument, degrees } = createRequire(process.cwd() + '/package.json')('pdf-lib');
  const L = await import(pathToFileURL(process.cwd() + '/src/lib/docs/pdfcrop.ts').href);
  // 1. Maths in Node
  const d = await PDFDocument.create(); d.addPage([600, 800]); const p2 = d.addPage([600, 800]); p2.setRotation(degrees(90));
  const src = new Uint8Array(await d.save());
  const out = await L.cropPdf(src, (i) => (i === 0 ? { t: 72, r: 100, b: 20, l: 36 } : { t: 50, r: 0, b: 0, l: 0 }));
  const bx = await L.boxesOf(out);
  check(bx[0].crop.x === 36 && bx[0].crop.y === 20 && bx[0].crop.width === 464 && bx[0].crop.height === 708, 'pdf-crop: page 1 crop box 464 x 708 at (36, 20)');
  check(bx[0].media.width === 464 && bx[0].media.height === 708, 'pdf-crop: media box shrinks too');
  check(bx[1].crop.x === 50 && bx[1].crop.width === 550 && bx[1].crop.height === 800 && bx[1].rot === 90, 'pdf-crop: rotated page, top margin cuts from the left edge in the file');
  const hugeCut = L.cropBoxFor({ x: 0, y: 0, width: 100, height: 100, rot: 0 }, { t: 90, r: 90, b: 90, l: 90 });
  check(hugeCut.width >= 9.99 && hugeCut.height >= 9.99 && Number.isFinite(hugeCut.x), 'pdf-crop: huge margins are held back so 10 points are left');
  const nan = L.clampMargins({ t: NaN, r: -5, b: 1, l: 2 }, 100, 100);
  check(nan.t === 0 && nan.r === 0 && nan.b === 1, 'pdf-crop: NaN and negative margins become 0');
  const px = new Uint8ClampedArray(10 * 10 * 4).fill(255); const at = (x, y) => (y * 10 + x) * 4; px[at(3, 2)] = px[at(3, 2) + 1] = px[at(3, 2) + 2] = 0;
  const cm = L.contentMargins(px, 10, 10, 245, 0);
  check(cm.l === 3 && cm.t === 2 && cm.r === 6 && cm.b === 7, 'pdf-crop: finds content margins l3 t2 r6 b7');
  check(L.contentMargins(new Uint8ClampedArray(400).fill(255), 10, 10) === null, 'pdf-crop: a blank page has no content');
  const g = new Uint8ClampedArray([255, 0, 0, 255]); L.grayInPlace(g);
  check(g[0] === 76 && g[1] === 76 && g[2] === 76 && g[3] === 255, 'pdf-crop: red becomes gray 76');
  // 2. Browser flow
  fs.mkdirSync(OUT, { recursive: true }); const f = OUT + 'crop-in.pdf'; fs.writeFileSync(f, src);
  await page.goto(`${BASE}/documents/pdf-crop/`); await page.waitForTimeout(400);
  await page.setInputFiles('.pc .pc-file', f); await page.waitForSelector('.pc .pc-work:not([hidden])');
  check((await page.textContent('.pc .pc-pg')) === 'Page 1 of 2', 'pdf-crop: opens a 2 page PDF');
  await page.selectOption('.pc .pc-unit', 'in'); await page.fill('.pc [data-s="t"]', '1'); await page.fill('.pc [data-s="l"]', '0.5');
  check((await page.textContent('.pc .pc-say')).includes('8.33 x 11.11 in becomes 7.83 x 10.11 in'), 'pdf-crop: says 8.33 x 11.11 in becomes 7.83 x 10.11 in: ' + (await page.textContent('.pc .pc-say')));
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pc .pc-save')]);
  const res = await L.boxesOf(new Uint8Array(fs.readFileSync(await dl.path())));
  check(res.length === 2 && res[0].crop.width === 564 && res[0].crop.height === 728 && res[0].crop.x === 36 && res[1].crop.height === 764, 'pdf-crop: downloaded file has the 564 x 728 crop on every page');
  await page.fill('.pc [data-s="t"]', '-3');
  check(!(await page.textContent('.pc')).includes('NaN'), 'pdf-crop: negative margin shows no NaN');
};
