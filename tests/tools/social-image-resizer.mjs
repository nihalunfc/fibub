// #T1485 Social image sizes
export const path = '/everyday/social-image-resizer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/social-image-resizer/`); await page.waitForTimeout(300);
  const buf = Buffer.from((await page.evaluate(() => { const k = document.createElement('canvas'); k.width = 400; k.height = 300; const x = k.getContext('2d'); x.fillStyle = '#39c'; x.fillRect(0, 0, 400, 300); x.fillStyle = '#fc0'; x.fillRect(150, 100, 100, 100); return k.toDataURL('image/png'); })).split(',')[1], 'base64');
  check((await page.innerText('.si .si-table')).includes('1080 × 1350'), 'social-image-resizer: size table lists Instagram portrait');
  await page.setInputFiles('.si .si-file', { name: 'pic.png', mimeType: 'image/png', buffer: buf }); await page.waitForTimeout(500);
  check((await page.locator('.si .si-tile').count()) === 13, 'social-image-resizer: 13 previews');
  await page.uncheck('.si [data-id="pin"]'); await page.waitForTimeout(300);
  check((await page.locator('.si .si-tile').count()) === 12, 'social-image-resizer: unticking removes a preview');
  check((await page.innerText('.si .si-low')).includes('400 × 300'), 'social-image-resizer: warns the small picture will be stretched');
  await page.selectOption('.si .si-mode', 'fit'); await page.waitForTimeout(300);
  check(!(await page.isVisible('.si .si-focus')), 'social-image-resizer: focus box hidden in fit mode');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.si .si-zip')]);
  check(dl.suggestedFilename().endsWith('.zip'), 'social-image-resizer: zip downloads');
};
