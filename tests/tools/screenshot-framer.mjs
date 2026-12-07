// #T1143 Screenshot framer
import { frameLayout, SHADOWS } from '../../src/lib/image/frame.ts';
import { saved } from '../lib/pdfkit.mjs';
export const path = '/everyday/screenshot-framer/';
export default async ({ page, check, BASE }) => {
  const a = frameLayout({ iw: 800, ih: 600, pad: 40, frame: 'browser', caption: false, captionSize: 28, preset: 'auto' });
  check(a.W === 880 && a.H === 716 && a.shapeH === 636 && a.imgY === 36, 'screenshot-framer: 800x600 + browser frame + 40 padding = 880 x 716');
  const b = frameLayout({ iw: 800, ih: 600, pad: 40, frame: 'none', caption: true, captionSize: 28, preset: '1200x630' });
  check(b.W === 1200 && b.H === 630 && Math.round(b.scale * 100) === 83 && b.capH === 62, 'screenshot-framer: preset 1200x630 shrinks to 83% with a 62 px caption area');
  const c = frameLayout({ iw: 800, ih: 600, pad: 0, frame: 'phone', caption: false, captionSize: 28, preset: 'auto' });
  check(c.W === 832 && c.H === 632 && c.imgX === 16, 'screenshot-framer: phone adds a 16 px bezel each side');
  const d = frameLayout({ iw: 8000, ih: 2000, pad: 0, frame: 'none', caption: false, captionSize: 28, preset: 'auto' });
  check(d.W === 4096 && d.H === 1024, 'screenshot-framer: huge pictures are capped at 4096 px');
  check(frameLayout({ iw: 100, ih: 100, pad: -20, frame: 'none', caption: false, captionSize: 20, preset: 'auto' }).W === 100 && SHADOWS[1].a > 0 && SHADOWS[0].a === 0, 'screenshot-framer: negative padding is treated as 0');
  check(frameLayout({ iw: 100, ih: 100, pad: 900, frame: 'none', caption: false, captionSize: 20, preset: '1200x630' }).scale > 0, 'screenshot-framer: padding bigger than the preset still gives a positive scale');
  await page.goto(`${BASE}/everyday/screenshot-framer/`); await page.waitForTimeout(400);
  const png = await page.evaluate(async () => { const k = document.createElement('canvas'); k.width = 200; k.height = 100; const x = k.getContext('2d'); x.fillStyle = '#3366cc'; x.fillRect(0, 0, 200, 100); const b = await new Promise((r) => k.toBlob(r, 'image/png')); return Array.from(new Uint8Array(await b.arrayBuffer())); });
  await page.setInputFiles('.sf .sf-file', { name: 'shot.png', mimeType: 'image/png', buffer: Buffer.from(png) }); await page.waitForTimeout(400);
  check((await page.textContent('.sf .sf-stat')).startsWith('Output: 328 x 228 px'), 'screenshot-framer: 200x100 + 64 padding = 328 x 228');
  await page.selectOption('.sf .sf-frame', 'browser'); await page.waitForTimeout(100);
  check((await page.textContent('.sf .sf-stat')).startsWith('Output: 328 x 264 px'), 'screenshot-framer: browser bar adds 36 px');
  await page.selectOption('.sf .sf-size', '1200x630'); await page.waitForTimeout(100);
  check((await page.textContent('.sf .sf-stat')).startsWith('Output: 1200 x 630 px'), 'screenshot-framer: preset size used');
  const f = await saved(page, () => page.click('.sf .sf-dl'));
  check(f.name === 'shot-framed.png' && f.buf.readUInt32BE(16) === 1200 && f.buf.readUInt32BE(20) === 630, 'screenshot-framer: PNG downloads at 1200 x 630');
  await page.fill('.sf .sf-pad', ''); await page.waitForTimeout(100);
  check(!(await page.textContent('.sf')).includes('NaN'), 'screenshot-framer: blank padding never shows NaN');
};
