// #T1592 Image to ASCII
export const path = '/documents/image-to-ascii/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/image-to-ascii/`); await page.waitForTimeout(300);
  const png = Buffer.from(await page.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 80; c.height = 40; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 80, 40);
    return c.toDataURL('image/png').split(',')[1];
  }), 'base64');
  await page.setInputFiles('.i2a .i2a-file', { name: 'black.png', mimeType: 'image/png', buffer: png });
  await page.waitForTimeout(500);
  const lines = async () => (await page.innerText('.i2a .i2a-pre')).split('\n');
  let l = await lines();
  check(l.length === 25 && l[0].length === 100 && /^@+$/.test(l[0]), 'image-to-ascii: black 2:1 picture at 100 wide is 25 lines of @');
  await page.fill('.i2a .i2a-cols', '40'); await page.waitForTimeout(150);
  l = await lines();
  check(l.length === 10 && l[0].length === 40, 'image-to-ascii: 40 wide gives 10 lines');
  await page.check('.i2a .i2a-invert'); await page.waitForTimeout(150);
  l = await lines();
  check(/^\s+$/.test(l[0]), 'image-to-ascii: invert turns black into spaces');
  await page.uncheck('.i2a .i2a-invert');
  await page.selectOption('.i2a .i2a-preset', 'binary'); await page.waitForTimeout(150);
  check(/^1+$/.test((await lines())[0]), 'image-to-ascii: binary preset uses 1 for black');
};
