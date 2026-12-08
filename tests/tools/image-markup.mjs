// #T1460 Image markup
export const path = '/documents/image-markup/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/image-markup/`); await page.waitForTimeout(300);
  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d'); x.fillStyle = '#9ca3af'; x.fillRect(0, 0, 400, 300); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('.im .im-file', { name: 'shot.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await page.waitForSelector('.im .im-work:not([hidden])');
  check((await page.innerText('.im .im-stat')).includes('0 marks') && (await page.innerText('.im .im-stat')).includes('400 x 300'), 'image-markup: picture loads, 0 marks');
  const bx = async () => { await page.evaluate(() => document.querySelector('.im .im-cv').scrollIntoView({ block: 'center' })); return page.locator('.im .im-cv').boundingBox(); }; // read again each time: tool buttons scroll the page, and the bottom bar must not cover the canvas
  const drag = async (x1, y1, x2, y2) => { const box = await bx(); await page.mouse.move(box.x + x1, box.y + y1); await page.mouse.down(); await page.mouse.move(box.x + (x1 + x2) / 2, box.y + (y1 + y2) / 2); await page.mouse.move(box.x + x2, box.y + y2); await page.mouse.up(); };
  await page.click('.im [data-tool="arrow"]'); await drag(20, 20, 150, 100);
  await page.click('.im [data-tool="blur"]'); await drag(200, 100, 300, 160);
  check((await page.innerText('.im .im-stat')).includes('2 marks'), 'image-markup: arrow and blur box added');
  await page.click('.im .im-undo');
  check((await page.innerText('.im .im-stat')).includes('1 mark '), 'image-markup: undo removes last mark');
  await page.click('.im .im-redo');
  await page.click('.im [data-tool="badge"]'); { const box = await bx(); await page.mouse.click(box.x + 50, box.y + 120); await page.mouse.click(box.x + 90, box.y + 120); }
  check((await page.innerText('.im .im-stat')).includes('4 marks'), 'image-markup: step badges added');
  await page.click('.im .im-del');
  check((await page.innerText('.im .im-stat')).includes('3 marks'), 'image-markup: delete removes the last mark');
  await page.click('.im [data-tool="crop"]'); await drag(0, 0, 200, 150);
  check((await page.innerText('.im .im-stat')).includes('cropped to 200 x 150'), 'image-markup: crop sets size');
};
