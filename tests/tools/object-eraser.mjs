// #T2344 Object eraser
export const path = '/everyday/object-eraser/';
const png = async (page, w, h, fn) => Buffer.from(await page.evaluate(([w, h, f]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const id = x.createImageData(w, h); const g = eval(f); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const [r, gg, b] = g(i, j); const k = (j * w + i) * 4; id.data[k] = r; id.data[k + 1] = gg; id.data[k + 2] = b; id.data[k + 3] = 255; } x.putImageData(id, 0, 0); return c.toDataURL('image/png').split(',')[1]; }, [w, h, fn]), 'base64');
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/object-eraser/`); await page.waitForTimeout(500);
  const buf = await png(page, 240, 180, '(x,y)=>(x>=100&&x<130&&y>=70&&y<100)?[0,0,0]:[(x*4)%256,100+(y%8)*10,120]');
  await page.setInputFiles('.oe .oe-file', { name: 'p.png', mimeType: 'image/png', buffer: buf });
  await page.waitForSelector('.oe .oe-work:not([hidden])', { timeout: 8000 });
  check((await page.textContent('.oe .oe-info')).includes('240 × 180'), 'object-eraser: photo loads and shows 240 × 180');
  check(await page.locator('.oe .oe-go-btn').isDisabled(), 'object-eraser: erase button is off until something is painted');
  const px = (x, y) => page.evaluate(([x, y]) => Array.from(document.querySelector('.oe .oe-img').getContext('2d').getImageData(x, y, 1, 1).data), [x, y]);
  check((await px(115, 85))[0] === 0, 'object-eraser: the black block is there before erasing');
  // paint over the block with the mouse (canvas is shown at the page width, so find its box)
  await page.locator('.oe .oe-mask').scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, 200)); const box = await page.locator('.oe .oe-mask').boundingBox(), sx = box.width / 240;
  await page.fill('.oe .oe-brush', '60');
  await page.mouse.move(box.x + 100 * sx, box.y + 85 * sx); await page.mouse.down();
  for (let i = 0; i <= 8; i++) await page.mouse.move(box.x + (100 + i * 4) * sx, box.y + 85 * sx);
  await page.mouse.up();
  check(await page.locator('.oe .oe-go-btn').isEnabled() && await page.locator('.oe .oe-clear').isEnabled(), 'object-eraser: painting turns on Erase and Clear paint');
  // undo the stroke, then redo
  await page.click('.oe .oe-undo'); check(await page.locator('.oe .oe-go-btn').isDisabled(), 'object-eraser: undo removes the paint');
  await page.click('.oe .oe-redo'); check(await page.locator('.oe .oe-go-btn').isEnabled(), 'object-eraser: redo brings it back');
  await page.click('.oe .oe-go-btn');
  await page.waitForFunction(() => document.querySelector('.oe .oe-info').textContent.startsWith('Done'), null, { timeout: 60000 });
  const after = await px(115, 85), want = [(115 * 4) % 256, 100 + (85 % 8) * 10, 120];
  check(Math.abs(after[0] - want[0]) + Math.abs(after[1] - want[1]) + Math.abs(after[2] - want[2]) < 90 && after[0] + after[1] + after[2] > 150, `object-eraser: block replaced by background (got ${after.slice(0, 3)}, want about ${want})`);
  check((await px(5, 5))[1] === 100 + (5 % 8) * 10, 'object-eraser: pixels away from the paint are unchanged');
  check(await page.locator('.oe .oe-go-btn').isDisabled(), 'object-eraser: paint is cleared after the fill');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.oe .oe-dl')]);
  const b = readFileSync(await dl.path());
  check(b.slice(1, 4).toString() === 'PNG' && b.readUInt32BE(16) === 240 && b.readUInt32BE(20) === 180, 'object-eraser: downloads a full-size 240 × 180 PNG');
  await page.click('.oe .oe-zin'); check((await page.textContent('.oe .oe-zoom')) === '150%', 'object-eraser: zoom in gives 150%');
  await page.click('.oe .oe-undo'); await page.waitForTimeout(100);
  check((await px(115, 85))[0] === 0, 'object-eraser: undo after an erase brings the block back');
  await page.setInputFiles('.oe .oe-file', { name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') });
  await page.waitForTimeout(500); check((await page.textContent('.oe .oe-err')).includes('could not be opened'), 'object-eraser: a broken file gives a friendly message');
};
