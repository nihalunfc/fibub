// #T2387 PDF editor
import { createRequire } from 'node:module';
export const path = '/documents/pdf-editor/';
const require = createRequire(import.meta.url);
export default async ({ page, check, BASE, OUT }) => {
  const { PDFDocument, StandardFonts, degrees, rgb, PDFName, PDFArray, PDFRawStream, decodePDFRawStream } = require('pdf-lib');
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const START = 'This agreement starts on 12 March 2026';
  const make = async (turn = 0, scan = false) => {
    const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.TimesRoman), b = await d.embedFont(StandardFonts.HelveticaBold);
    const p = d.addPage([420, 560]); if (turn) p.setRotation(degrees(turn));
    if (!scan) {
      p.drawText('Rental agreement', { x: 40, y: 500, size: 20, font: b, color: rgb(0.6, 0, 0) });
      p.drawText(START, { x: 40, y: 460, size: 12, font: f });
      p.drawText('Rent: 1,450.00 a month', { x: 40, y: 436, size: 12, font: f });
      p.drawText('Secret code 9981', { x: 40, y: 380, size: 12, font: f });
    }
    return Buffer.from(await d.save());
  };
  const items = async (b) => (await (await (await pdfjs.getDocument({ data: new Uint8Array(b), verbosity: 0 }).promise).getPage(1)).getTextContent()).items.filter((i) => i.str.trim());
  const words = (l) => l.map((i) => i.str).join('').replace(/\s+/g, '');
  // Every stream in the file, unpacked: replaced words must not be left anywhere.
  const raw = async (b) => { const d = await PDFDocument.load(b); return d.context.enumerateIndirectObjects().map(([, o]) => { try { return o instanceof PDFRawStream ? Buffer.from(decodePDFRawStream(o).decode()).toString('latin1') : ''; } catch { return ''; } }).join('\n'); };
  const hex = (s) => Buffer.from(s, 'latin1').toString('hex');
  const read = async (dl) => { const c = []; for await (const d of await dl.createReadStream()) c.push(d); return Buffer.concat(c); };
  const save = async () => { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pe-save')]); return read(dl); };
  const load = async (buffer, name = 'agreement.pdf') => {
    if (await page.locator('.pe-other').isVisible()) await page.click('.pe-other');
    await page.setInputFiles('.pe .pe-file', { name, mimeType: 'application/pdf', buffer });
    await page.waitForSelector('.pe .pv-page[data-drawn="1"]', { timeout: 20000 });
  };
  const line = (t) => page.locator(`.pe-line[aria-label^="Change text: ${t}"]`);
  const drawn = (n) => page.waitForSelector(`.pe .pv-page[data-edits="${n}"]`, { timeout: 15000 });
  const layer = page.locator('.pe .pv-layer').first();

  await page.goto(`${BASE}${path}`); await page.waitForTimeout(300);
  const orig = await make(); await load(orig);
  await line('This agreement').waitFor();
  check((await page.locator('.pe-line').count()) === 4, 'pdf-editor: finds the 4 lines of text');

  // The worked example: change the year, and nothing else moves.
  await line('This agreement').click();
  check((await page.inputValue('.pe-text')) === START && (await page.inputValue('.pe-size')) === '12' && (await page.inputValue('.pe-font')) === 'own', 'pdf-editor: the card opens with the words, size and own font');
  await page.fill('.pe-text', START.replace('2026', '2027')); await page.click('.pe-ok'); await drawn(1);
  let out = await save(), it = await items(out); const was = await items(orig);
  check(words(it).includes('12March2027') && !words(it).includes('2026'), 'pdf-editor: 2026 became 2027');
  const pos = (l, s) => { const x = l.find((i) => i.str.startsWith(s)); return x && x.transform.map((v) => v.toFixed(2)).join(); };
  check(['Rental', 'Rent:', 'Secret', 'This agreement'].every((s) => pos(it, s) && pos(it, s) === pos(was, s)), 'pdf-editor: every other word kept its exact place and size');
  const nw = it.find((i) => i.str.trim() === '2027'), end = was.find((i) => i.str === START);
  check(!nw || Math.abs(nw.transform[4] + nw.width - end.transform[4] - end.width) < 0.3, 'pdf-editor: the new year ends where the old one did');
  check(!(await raw(out)).toLowerCase().includes(hex('2026')), 'pdf-editor: the old digits are not left in the file');

  // A longer word pushes the rest of its line along; colour and bold font are kept.
  await line('Rental').click(); await page.fill('.pe-text', 'Rental office agreement'); await page.click('.pe-ok'); await drawn(2);
  await line('Secret').click(); await page.click('.pe-del'); await drawn(3);
  out = await save(); it = await items(out);
  check(it.some((i) => i.str.startsWith('Rental')) && words(it).includes('Rentalofficeagreement') && !words(it).includes('Secret') && !(await raw(out)).toLowerCase().includes(hex('9981')), 'pdf-editor: words added in the middle, a line deleted for good');
  await page.click('.pe-undo'); await drawn(2);
  check(words(await items(await save())).includes('Secretcode9981'), 'pdf-editor: Undo brings the line back');

  // Colour, size and another font.
  await line('Rent:').click(); await page.selectOption('.pe-font', 'mono'); await page.fill('.pe-size', '9'); await page.fill('.pe-color', '#0000ff'); await page.fill('.pe-text', 'Rent: 1,500.00 €'); await page.click('.pe-ok'); await drawn(3);
  out = await save(); it = await items(out); const r = it.find((i) => i.str.startsWith('Rent:'));
  check(words(it).includes('Rent:1,500.00€') && !!r && Math.abs(r.height - 9) < 0.01 && /0 0 1 rg/.test(await raw(out)), 'pdf-editor: font, size and colour can be changed');

  // Add text, erase an area, highlight, add a picture.
  await page.click('.pe-mode[data-m="text"]'); await layer.click({ position: { x: 60, y: 420 } }); await page.fill('.pe-text', 'Paid in full\nThank you'); await page.click('.pe-ok'); await drawn(4);
  const box = await layer.evaluate((e) => { const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }; });
  const drag = async (fx, fy, fw, fh) => { await page.evaluate(([y]) => scrollTo({ top: y, behavior: 'instant' }), [box.y + fy * box.h - 200]); const s = await page.evaluate(() => scrollY); await page.mouse.move(box.x + fx * box.w, box.y + fy * box.h - s); await page.mouse.down(); await page.mouse.move(box.x + (fx + fw) * box.w, box.y + (fy + fh) * box.h - s, { steps: 4 }); await page.mouse.up(); };
  await page.click('.pe-mode[data-m="cover"]'); await drag(0.07, 0.29, 0.5, 0.05); await drawn(5);
  await page.click('.pe-mode[data-m="mark"]'); await drag(0.07, 0.15, 0.5, 0.04); await drawn(6);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await page.setInputFiles('.pe .pe-picfile', { name: 'a.png', mimeType: 'image/png', buffer: png }); await page.waitForSelector('.pe[data-mode="pic"]');
  await layer.click({ position: { x: 200, y: 400 } }); await drawn(7);
  out = await save(); it = await items(out); const d = await PDFDocument.load(out), res = d.getPage(0).node.Resources();
  check(words(it).includes('Paidinfull') && words(it).includes('Thankyou'), 'pdf-editor: new text on two lines');
  check(!words(it).includes('9981') && !(await raw(out)).toLowerCase().includes(hex('9981')), 'pdf-editor: erasing an area removes the text under it');
  check(res.lookup(PDFName.of('XObject')).entries().length === 1 && res.lookup(PDFName.of('ExtGState')).entries().length === 1, 'pdf-editor: picture and highlight are in the file');

  // A page turned on its side: added text is upright and where it was put.
  await load(await make(90)); await page.click('.pe-mode[data-m="text"]'); await layer.click({ position: { x: 100, y: 100 } }); await page.fill('.pe-text', 'Side'); await page.click('.pe-ok'); await drawn(1);
  const side = (await items(await save())).find((i) => i.str === 'Side'); check(Math.abs(side.transform[0]) < 0.01 && side.transform[1] > 0, 'pdf-editor: text is upright on a turned page');

  await load(await make(0, true)); await page.waitForTimeout(500);
  check(/scan/.test(await page.textContent('.pe-hint')), 'pdf-editor: a page with no text explains what to do');
  await page.click('.pe-other'); await page.setInputFiles('.pe .pe-file', { name: 'bad.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a pdf') }); await page.waitForTimeout(800);
  check(!(await page.locator('.pe-err').isHidden()), 'pdf-editor: a broken file gives a plain message');

  // Phone and computer: the card stays on the page, nothing scrolls sideways, and it works with no internet.
  const size = page.viewportSize();
  for (const [w, h] of [[375, 740], [320, 640], [1280, 800]]) {
    await page.setViewportSize({ width: w, height: h }); await page.goto(`${BASE}${path}`); await page.waitForTimeout(1500);
    await page.context().setOffline(true); await load(orig);
    for (const t of ['This agreement', 'Rental']) {
      await line(t).click(); const c = await page.locator('.pe-card').boundingBox(), over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(c.x >= 0 && c.x + c.width <= w && over <= 0, `pdf-editor: at ${w} px the edit card fits (${t})`);
      if (t === 'Rental') { if (OUT) await page.screenshot({ path: `${OUT}pdf-editor-${w}.png` }); await page.click('.pe-cancel'); }
    }
    await line('This agreement').click(); await page.fill('.pe-text', START.replace('2026', '2027')); await page.click('.pe-ok'); await drawn(1);
    const shift = await page.evaluate(() => { const c = document.querySelector('.pe .pv-canvas').getBoundingClientRect(), l = document.querySelector('.pe-line.changed').getBoundingClientRect(); return [l.left >= c.left, l.right <= c.right, l.width > 20]; });
    check(shift.every(Boolean) && words(await items(await save())).includes('12March2027'), `pdf-editor: at ${w} px, offline, the date is changed`);
    // Zoomed in, only the page scrolls sideways, and a tap just beside a line still opens it.
    await page.click('.pe-in'); await page.click('.pe-in'); await page.waitForTimeout(400);
    const wide = await page.evaluate(() => [document.querySelector('.pe .pv-page').clientWidth, document.documentElement.scrollWidth - innerWidth]);
    await line('Rental').scrollIntoViewIfNeeded(); await line('Rental').evaluate((e) => { const r = e.getBoundingClientRect(), l = e.parentElement; l.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 5, clientY: r.top - 12 })); });
    const zc = await page.locator('.pe-card').boundingBox();
    check(wide[0] > 2 * Math.min(w - 60, 700) && wide[1] <= 0 && zc && zc.x >= -1 && zc.x + zc.width <= w + 1 && (await page.inputValue('.pe-text')) === 'Rental agreement', `pdf-editor: at ${w} px, zoomed to 200%, a near tap opens the line and nothing spills out`);
    if (OUT) await page.screenshot({ path: `${OUT}pdf-editor-zoom-${w}.png` });
    await page.context().setOffline(false);
  }
  if (size) await page.setViewportSize(size);
};
