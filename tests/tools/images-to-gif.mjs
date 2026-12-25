// #T1480 GIF maker
export const path = '/everyday/images-to-gif/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/images-to-gif/`); await page.waitForTimeout(300);
  const png = async (color) => Buffer.from((await page.evaluate((c) => { const k = document.createElement('canvas'); k.width = 60; k.height = 40; const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 60, 40); x.fillStyle = '#fff'; x.fillRect(10, 10, 20, 10); return k.toDataURL('image/png'); }, color)).split(',')[1], 'base64');
  const files = [];
  for (const [n, c] of [['a.png', '#d00'], ['b.png', '#0a0'], ['c.png', '#00d']]) files.push({ name: n, mimeType: 'image/png', buffer: await png(c) });
  await page.setInputFiles('.ig .ig-file', files); await page.waitForTimeout(500);
  check((await page.locator('.ig .ig-item').count()) === 3, 'images-to-gif: three frames listed');
  await page.click('.ig .ig-item:nth-child(1) button[aria-label="Move frame 1 down"]'); await page.waitForTimeout(100);
  check((await page.innerText('.ig .ig-item:nth-child(2) .ig-meta span')).includes('a.png'), 'images-to-gif: a down-arrow reorders');
  await page.fill('.ig .ig-delay', '1'); await page.waitForTimeout(100);
  check((await page.innerText('.ig .ig-info')).includes('3.00 s'), 'images-to-gif: 3 frames at 1 s = 3.00 s');
  await page.click('.ig .ig-make'); await page.waitForSelector('.ig .ig-out:not([hidden])', { timeout: 15000 });
  const res = await page.innerText('.ig .ig-res');
  check(res.includes('3 frames') && /\d+ KB/.test(res), 'images-to-gif: result shows frames and size');
  const bytes = await page.evaluate(async () => new Uint8Array(await (await fetch(document.querySelector('.ig .ig-dl').href)).arrayBuffer()).slice(0, 6).join(','));
  check(bytes === '71,73,70,56,57,97', 'images-to-gif: download starts with GIF89a');
};
