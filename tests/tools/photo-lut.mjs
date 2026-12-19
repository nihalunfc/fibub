// #T2352 Photo LUTs
export const path = '/everyday/photo-lut/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/photo-lut/`); await page.waitForTimeout(300);
  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 60; c.height = 40; const x = c.getContext('2d'); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, 60, 40); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('.pl-file', { name: 'grey.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await page.waitForTimeout(500);
  const px = () => page.evaluate(() => { const c = document.querySelector('.pl-cv'); return [...c.getContext('2d').getImageData(30, 20, 1, 1).data]; });
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 1);
  check(near(await px(), [128, 128, 128, 255]), 'photo-lut: original is untouched');
  check((await page.locator('.pl-look').count()) === 11, 'photo-lut: ten looks plus original');
  await page.click('[data-look="warm"]'); await page.waitForTimeout(300);
  const w = await px(); check(near(w, [141, 129, 113, 255]), 'photo-lut: Warm glow turns grey 128 into 141,129,113, got ' + w);
  await page.fill('.pl-amt', '50'); await page.waitForTimeout(300);
  const h = await px(); check(near(h, [135, 129, 120, 255]), 'photo-lut: 50% strength is halfway, got ' + h);
  await page.fill('.pl-amt', '0'); await page.waitForTimeout(300);
  check(near(await px(), [128, 128, 128, 255]), 'photo-lut: strength 0 is the original');
  // a user .cube: inverts colours (2-point 3D LUT)
  const cube = 'TITLE "invert"\nLUT_3D_SIZE 2\n' + [[1,1,1],[0,1,1],[1,0,1],[0,0,1],[1,1,0],[0,1,0],[1,0,0],[0,0,0]].map((r) => r.join(' ')).join('\n') + '\n';
  await page.setInputFiles('.pl-cube', { name: 'invert.cube', mimeType: 'text/plain', buffer: Buffer.from(cube) });
  await page.fill('.pl-amt', '100'); await page.waitForTimeout(300);
  const inv = await px(); check(near(inv, [127, 127, 127, 255]), 'photo-lut: loaded .cube inverts grey 128 to 127, got ' + inv);
  check((await page.textContent('.pl-cubemsg')).includes('3D, size 2'), 'photo-lut: says the LUT was loaded');
  await page.setInputFiles('.pl-cube', { name: 'bad.cube', mimeType: 'text/plain', buffer: Buffer.from('LUT_3D_SIZE 4\n0 0 0\n') });
  await page.waitForTimeout(200);
  check((await page.textContent('.pl-cubemsg')).includes('colour rows'), 'photo-lut: damaged .cube gives a plain message');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pl-dl')]);
  check(dl.suggestedFilename().endsWith('.jpg'), 'photo-lut: downloads a JPG');
};
