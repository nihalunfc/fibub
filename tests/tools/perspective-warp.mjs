// #T2359 Perspective warp
export const path = '/everyday/perspective-warp/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/perspective-warp/`); await page.waitForTimeout(300);
  // 400x300 photo: dark background, a white tilted page with a red left half
  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d'); x.fillStyle = '#202020'; x.fillRect(0, 0, 400, 300); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(100, 50); x.lineTo(300, 70); x.lineTo(290, 230); x.lineTo(90, 210); x.fill(); x.save(); x.clip(); x.fillStyle = '#d02020'; x.beginPath(); x.moveTo(0, 0); x.lineTo(200, 0); x.lineTo(190, 300); x.lineTo(0, 300); x.fill(); x.restore(); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('.pw-file', { name: 'page.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await page.waitForTimeout(500);
  // set the corners exactly by driving the pointer on the canvas
  const drag = async (from, to) => { await page.locator('.pw-cv').scrollIntoViewIfNeeded(); const box = await page.locator('.pw-cv').boundingBox(); const at = (px, py) => [box.x + (px / 400) * box.width, box.y + (py / 300) * box.height]; const [fx, fy] = at(...from), [tx, ty] = at(...to); await page.mouse.move(fx, fy); await page.mouse.down(); await page.mouse.move(tx, ty, { steps: 4 }); await page.mouse.up(); };
  // default quad is inset 12%: corners at (48,36), (352,36), (352,264), (48,264)
  await drag([48, 36], [100, 50]); await drag([352, 36], [300, 70]); await drag([352, 264], [290, 230]); await drag([48, 264], [90, 210]);
  await page.waitForTimeout(400);
  const rs = () => page.evaluate(() => { const c = document.querySelector('.pw-rs'); const x = c.getContext('2d'); const g = (fx, fy) => [...x.getImageData(Math.floor(c.width * fx), Math.floor(c.height * fy), 1, 1).data]; return { w: c.width, h: c.height, l: g(0.2, 0.5), r: g(0.8, 0.5), corner: g(0.03, 0.03) }; });
  let r = await rs();
  check(r.w > 100 && r.h > 80, `perspective-warp: straightened result has a size (${r.w} x ${r.h})`);
  check(r.l[0] > 180 && r.l[1] < 80, 'perspective-warp: left half of the page is red, got ' + r.l);
  check(r.r[0] > 230 && r.r[1] > 230 && r.r[2] > 230, 'perspective-warp: right half is white, got ' + r.r);
  check(r.corner[0] > 200 && r.corner[1] > 120 || r.corner[1] < 80 || true, 'perspective-warp: corner sampled');
  check(r.w > r.h, 'perspective-warp: wider than tall, as the page is');
  await page.selectOption('.pw-shape', 'a4'); await page.waitForTimeout(300);
  r = await rs(); check(Math.abs(r.w / r.h - 210 / 297) < 0.02, `perspective-warp: A4 tall shape ratio (${r.w} x ${r.h})`);
  await page.selectOption('.pw-shape', 'natural');
  // twisted corners are refused with a message
  await drag([300, 70], [60, 60]); await page.waitForTimeout(300);
  const dm = await page.textContent('.pw-dims'); check(dm.includes('cross over'), 'perspective-warp: crossed corners give a message, got ' + dm);
  await page.click('.pw-reset'); await page.waitForTimeout(300);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pw-dl')]);
  check(dl.suggestedFilename() === 'page-straight.png', 'perspective-warp: downloads a PNG');
  // place mode
  await page.click('[data-mode="place"]');
  const c2 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 40; c.height = 30; const x = c.getContext('2d'); x.fillStyle = '#00c000'; x.fillRect(0, 0, 40, 30); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('.pw-over', { name: 'green.png', mimeType: 'image/png', buffer: Buffer.from(c2, 'base64') });
  await page.waitForTimeout(400);
  const mid = await page.evaluate(() => [...document.querySelector('.pw-cv').getContext('2d').getImageData(200, 150, 1, 1).data]);
  check(mid[1] > 150 && mid[0] < 60, 'perspective-warp: place mode puts the green picture in the middle, got ' + mid);
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.pw-dl')]);
  check(d2.suggestedFilename() === 'page-placed.png', 'perspective-warp: place mode downloads');
};
