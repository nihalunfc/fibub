// #T1144 Meme maker
import { wrapText, fitText } from '../../src/lib/image/frame.ts';
import { saved } from '../lib/pdfkit.mjs';
export const path = '/everyday/meme-maker/';
export default async ({ page, check, BASE }) => {
  const w = (s) => s.length * 10;
  check(wrapText('one two three four five six', 100, w).join('|') === 'one two|three four|five six', 'meme-maker: words wrap at the width');
  check(wrapText('', 100, w).length === 0 && wrapText('a\n\nb', 100, w).join('|') === 'a||b', 'meme-maker: empty text has no lines; blank lines are kept');
  check(wrapText('abcdefghijklmnopqrstuvwxyz', 100, w).every((l) => l.length <= 10), 'meme-maker: one very long word is split, never overflows');
  const f = fitText('aaaa bbbb cccc dddd eeee ffff', 100, 60, 30, (s, z) => s.length * z * 0.5);
  check(f.size < 30 && f.lines.length * f.size * 1.15 <= 60 + 0.01, 'meme-maker: text shrinks until it fits the height');
  check(fitText('x', 100, 1, 20, (s, z) => s.length * z).size === 8, 'meme-maker: smallest text size is 8, no endless loop');
  await page.goto(`${BASE}/everyday/meme-maker/`); await page.waitForTimeout(400);
  const png = await page.evaluate(async () => { const k = document.createElement('canvas'); k.width = 400; k.height = 300; const x = k.getContext('2d'); x.fillStyle = '#668'; x.fillRect(0, 0, 400, 300); const b = await new Promise((r) => k.toBlob(r, 'image/png')); return Array.from(new Uint8Array(await b.arrayBuffer())); });
  await page.setInputFiles('.mm .mm-file', { name: 'pic.png', mimeType: 'image/png', buffer: Buffer.from(png) }); await page.waitForTimeout(400);
  check((await page.textContent('.mm .mm-stat')).includes('400 x 300'), 'meme-maker: classic style keeps the picture size');
  const a = await saved(page, () => page.click('.mm .mm-dl'));
  check(a.name === 'pic-meme.png' && a.buf.readUInt32BE(16) === 400 && a.buf.readUInt32BE(20) === 300, 'meme-maker: PNG downloads at 400 x 300');
  await page.selectOption('.mm .mm-style', 'bar'); await page.fill('.mm .mm-cap', 'Hi'); await page.waitForTimeout(200);
  check((await page.textContent('.mm .mm-stat')).includes('400 x 360'), 'meme-maker: a one-line caption bar adds 60 px (36 x 1.2 + 16.8)');
  await page.selectOption('.mm .mm-fmt', 'jpg'); const j = await saved(page, () => page.click('.mm .mm-dl'));
  check(j.name === 'pic-meme.jpg' && j.buf[0] === 0xff && j.buf[1] === 0xd8, 'meme-maker: JPG downloads');
  await page.fill('.mm .mm-cap', ''); await page.waitForTimeout(150);
  check((await page.textContent('.mm .mm-stat')).includes('400 x 300') && !(await page.textContent('.mm')).includes('NaN'), 'meme-maker: empty caption adds no bar');
  await page.fill('.mm .mm-size', '-5'); await page.waitForTimeout(100);
  check(!(await page.textContent('.mm')).includes('NaN'), 'meme-maker: a negative size is clamped, no NaN');
};
