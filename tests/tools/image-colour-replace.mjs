// #T1443 Colour swap
import { deflateSync } from 'node:zlib';
export const path = '/everyday/image-colour-replace/';
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
// 20x10 PNG: left half red, right half blue
const png = () => { const w = 20, h = 10, raw = []; for (let y = 0; y < h; y++) { raw.push(0); for (let x = 0; x < w; x++) raw.push(...(x < 10 ? [255, 0, 0] : [0, 0, 255])); } const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(Buffer.from(raw))), chunk('IEND', Buffer.alloc(0))]); };
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/image-colour-replace/`); await page.waitForTimeout(300);
  check(!(await page.isVisible('.icr .icr-dl')), 'colour swap: controls hidden until an image is opened');
  await page.setInputFiles('.icr [data-k="file"]', { name: 'a.png', mimeType: 'image/png', buffer: png() }); await page.waitForTimeout(500);
  await page.fill('.icr [data-k="th"]', '#ff0000');
  check((await page.textContent('.icr .icr-info')).includes('50.0%'), 'colour swap: red half is 50% of the picture');
  await page.selectOption('.icr [data-k="mode"]', 'transparent');
  const alpha = await page.evaluate(() => { const c = document.querySelector('.icr .icr-b'); const d = c.getContext('2d').getImageData(2, 5, 1, 1).data; const e = c.getContext('2d').getImageData(15, 5, 1, 1).data; return [d[3], e[3]]; });
  check(alpha[0] === 0 && alpha[1] === 255, 'colour swap: red becomes transparent, blue stays solid');
  await page.click('.icr .icr-a', { position: { x: 3, y: 3 } });
  check((await page.inputValue('.icr [data-k="th"]')) === '#ff0000', 'colour swap: clicking the picture picks its colour');
};
