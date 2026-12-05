// #T1139 Image to SVG
import { trace, loops, area, simplify, DEFAULTS } from '../../src/lib/image/trace.ts';
import { saved } from '../lib/pdfkit.mjs';
export const path = '/everyday/image-to-svg/';
const W = 100, H = 100;
function ring(inner = 12) {
  const px = new Uint8ClampedArray(W * H * 4).fill(255);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d2 = (x + .5 - 50) ** 2 + (y + .5 - 50) ** 2; if (d2 <= 900 && d2 > inner * inner) px.set([0, 0, 0, 255], (y * W + x) * 4); }
  return px;
}
export default async ({ page, check, BASE }) => {
  const lab = new Int16Array(W * H).fill(-1); const px = ring();
  for (let i = 0; i < W * H; i++) if (px[i * 4] === 0) lab[i] = 0;
  const L = loops(lab, W, H, 0), areas = L.map(area).sort((a, b) => b - a);
  check(L.length === 2 && Math.abs(areas[0] - Math.PI * 900) < 60 && Math.abs(areas[1] + Math.PI * 144) < 20, 'image-to-svg: a ring gives an outer loop and a hole of the right areas');
  const exact = trace(px, W, H, { ...DEFAULTS, smooth: 0 }), smooth = trace(px, W, H, { ...DEFAULTS, smooth: 2 });
  check(exact.shapes === 2 && smooth.points < exact.points / 4 && smooth.svg.length < exact.svg.length, 'image-to-svg: smoothing keeps 2 shapes with far fewer points');
  check(exact.svg.startsWith('<svg') && exact.svg.includes('fill-rule="evenodd"') && exact.svg.includes('viewBox="0 0 100 100"'), 'image-to-svg: valid SVG with evenodd fill');
  check(trace(px, W, H, { ...DEFAULTS, speckle: 100000 }).shapes === 0, 'image-to-svg: specks larger than the shapes remove everything');
  const inv = trace(px, W, H, { ...DEFAULTS, invert: true, smooth: 0 });
  check(inv.shapes >= 2, 'image-to-svg: swap dark and light traces the background and the hole');
  // two colours + background
  const two = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < W * H; i++) { const x = i % W; two.set(x < 20 ? [255, 0, 0, 255] : x < 40 ? [0, 0, 255, 255] : [255, 255, 255, 255], i * 4); }
  const c3 = trace(two, W, H, { ...DEFAULTS, mode: 'colours', colours: 3, smooth: 0 });
  check(c3.palette.length === 3 && c3.shapes === 2 && c3.svg.includes('<rect'), 'image-to-svg: 3 colours = background rect + 2 shapes');
  const clear = new Uint8ClampedArray(W * H * 4); check(trace(clear, W, H).shapes === 0 && !trace(clear, W, H).svg.includes('NaN'), 'image-to-svg: fully transparent picture gives no shapes, no NaN');
  check(simplify([[0, 0], [5, 0.1], [10, 0], [10, 10], [0, 10]], 0.5).length === 4, 'image-to-svg: Douglas-Peucker drops the nearly straight point');
  await page.goto(`${BASE}/everyday/image-to-svg/`); await page.waitForTimeout(400);
  const png = await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 100; c.height = 100; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 100, 100); x.fillStyle = '#000'; x.beginPath(); x.arc(50, 50, 30, 0, 7); x.arc(50, 50, 12, 0, 7, true); x.fill('evenodd'); const b = await new Promise((r) => c.toBlob(r, 'image/png')); return Array.from(new Uint8Array(await b.arrayBuffer())); });
  await page.setInputFiles('.sv .sv-file', { name: 'ring.png', mimeType: 'image/png', buffer: Buffer.from(png) }); await page.waitForTimeout(600);
  check((await page.textContent('.sv .sv-stat')).startsWith('2 shapes'), 'image-to-svg: page traces the ring into 2 shapes');
  const f = await saved(page, () => page.click('.sv .sv-dl'));
  check(f.name === 'ring.svg' && f.buf.toString().includes('<path'), 'image-to-svg: SVG downloads');
  await page.selectOption('.sv .sv-mode', 'colours'); await page.waitForTimeout(500);
  check((await page.textContent('.sv .sv-stat')).includes('colour') && !(await page.textContent('.sv')).includes('NaN'), 'image-to-svg: colours mode works');
  await page.setInputFiles('.sv .sv-file', { name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('nope') }); await page.waitForTimeout(300);
  check((await page.textContent('.sv .sv-msg')).includes('could not be read'), 'image-to-svg: a non-picture gives a plain message');
};
