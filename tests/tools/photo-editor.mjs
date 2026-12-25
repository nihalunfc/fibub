// #T1490 Photo editor
export const path = '/documents/photo-editor/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/photo-editor/`); await page.waitForTimeout(300);
  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 200; c.height = 100; const x = c.getContext('2d'); x.fillStyle = '#c83c28'; x.fillRect(0, 0, 200, 100); x.fillStyle = '#2864c8'; x.fillRect(100, 0, 100, 100); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('.pe-file', { name: 'test.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await page.waitForTimeout(500);
  const size = () => page.evaluate(() => { const c = document.querySelector('.pe-cv'); return [c.width, c.height]; });
  let s = await size();
  check(s[0] === 200 && s[1] === 100, 'photo-editor: preview matches the photo, got ' + s);
  await page.click('.pe-rr'); await page.waitForTimeout(200);
  s = await size(); check(s[0] === 100 && s[1] === 200, 'photo-editor: rotate swaps width and height');
  await page.selectOption('.pe-asp', '1:1'); await page.waitForTimeout(200);
  s = await size(); check(s[0] === 100 && s[1] === 100, 'photo-editor: square crop is 100x100, got ' + s);
  await page.click('[data-preset="mono"]'); await page.waitForTimeout(200);
  const px = await page.evaluate(() => { const c = document.querySelector('.pe-cv'); const d = c.getContext('2d').getImageData(50, 50, 1, 1).data; return [d[0], d[1], d[2]]; });
  check(px[0] === px[1] && px[1] === px[2], 'photo-editor: Mono filter makes pixels grey');
  await page.click('.pe-undo'); await page.waitForTimeout(200);
  const px2 = await page.evaluate(() => { const c = document.querySelector('.pe-cv'); const d = c.getContext('2d').getImageData(10, 50, 1, 1).data; return [d[0], d[1], d[2]]; });
  check(px2[0] !== px2[2], 'photo-editor: undo brings the colour back');
};
