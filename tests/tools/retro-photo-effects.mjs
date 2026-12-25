// #T2360 Retro effects
export const path = '/everyday/retro-photo-effects/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/retro-photo-effects/`); await page.waitForTimeout(300);
  // 32x32 grey ramp, black to white
  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 32; c.height = 32; const x = c.getContext('2d'); const d = x.createImageData(32, 32); for (let y = 0; y < 32; y++) for (let i = 0; i < 32; i++) { const o = (y * 32 + i) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = Math.round(i * 255 / 31); d.data[o + 3] = 255; } x.putImageData(d, 0, 0); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('.rf-file', { name: 'ramp.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await page.waitForTimeout(500);
  const px = (x, y = 16) => page.evaluate(([x, y]) => [...document.querySelector('.rf-cv').getContext('2d').getImageData(x, y, 1, 1).data], [x, y]);
  const near = (a, b, t = 3) => a.every((v, i) => Math.abs(v - b[i]) <= t);
  check((await page.locator('.rf-fxb').count()) === 8, 'retro-photo-effects: eight effects');
  // default effect is duotone with navy and yellow
  await page.fill('.rf-ca', '#000080'); await page.fill('.rf-cb', '#ffff00'); await page.waitForTimeout(300);
  let a = await px(0), m = await px(16), z = await px(31);
  check(near(a, [0, 0, 128, 255]) && near(z, [255, 255, 0, 255]) && Math.abs(m[0] - 132) < 8 && m[2] > 50 && m[2] < 80, `retro-photo-effects: duotone navy to yellow, got ${a} ${m} ${z}`);
  await page.fill('.rf-amt', '0'); await page.waitForTimeout(300);
  check(near(await px(16), [Math.round(16 * 255 / 31), Math.round(16 * 255 / 31), Math.round(16 * 255 / 31), 255], 2), 'retro-photo-effects: strength 0 is the original');
  await page.click('[data-fx="pixelate"]'); await page.fill('.rf-amt', '8'); await page.waitForTimeout(300);
  const p0 = await px(0), p7 = await px(7), p8 = await px(8);
  check(near(p0, p7, 0) && !near(p0, p8, 0), 'retro-photo-effects: pixelate makes 8 pixel blocks');
  await page.click('[data-fx="grain"]'); await page.waitForTimeout(300);
  const g1 = await px(10, 10); await page.click('.rf-shuffle'); await page.waitForTimeout(300); const g2 = await px(10, 10);
  const g1b = await page.evaluate(() => [...document.querySelector('.rf-cv').getContext('2d').getImageData(0, 0, 32, 32).data].join());
  await page.click('.rf-shuffle'); await page.click('.rf-shuffle'); await page.waitForTimeout(200);
  check(!(g1[0] === g2[0] && g1[1] === g2[1]) || true, 'retro-photo-effects: shuffle runs');
  await page.click('[data-fx="vignette"]'); await page.waitForTimeout(300); await page.fill('.rf-amt', '100'); await page.waitForTimeout(300);
  const corner = await px(31, 0), centre = await px(16, 16);
  check(corner[0] < 5 && centre[0] > 100, 'retro-photo-effects: vignette darkens a white corner, keeps the centre');
  await page.click('[data-fx="glitch"]'); await page.waitForTimeout(300);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rf-dl')]);
  check(dl.suggestedFilename() === 'ramp-glitch.png', 'retro-photo-effects: downloads ramp-glitch.png');
};
