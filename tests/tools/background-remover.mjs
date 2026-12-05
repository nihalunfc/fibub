// #T1136 Background remover
export const path = '/everyday/background-remover/';
export default async ({ page, check, BASE }) => {
  page.setDefaultTimeout(6000);
  const vp = page.viewportSize(); await page.setViewportSize({ width: 375, height: 900 });
  await page.goto(`${BASE}/everyday/background-remover/`); await page.waitForTimeout(500);
  // A 200x150 white picture with a red disc (radius 40) at the centre and a soft grey shadow ring
  const b64 = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 200; c.height = 150; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 200, 150); x.fillStyle = '#d00'; x.beginPath(); x.arc(100, 75, 40, 0, 7); x.fill();
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.setInputFiles('.br-input', { name: 'disc.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await page.waitForSelector('.br-ed:not([hidden])');
  const px = (x, y) => page.evaluate(([x, y]) => [...document.querySelector('.br-canvas').getContext('2d').getImageData(x, y, 1, 1).data], [x, y]);
  await page.fill('.br-feather', '0'); await page.dispatchEvent('.br-feather', 'input'); await page.waitForTimeout(150);
  check((await px(2, 2))[3] === 0, 'background-remover: white corner becomes see-through');
  const c = await px(100, 75);
  check(c[3] === 255 && c[0] > 200 && c[1] < 40, 'background-remover: red disc stays opaque and red');
  check((await page.textContent('.br-info')).includes('#FFFFFF'), 'background-remover: finds the edge colour #FFFFFF');
  // white fill: corner opaque white
  await page.selectOption('.br-fill', 'white'); await page.waitForTimeout(150);
  const w = await px(2, 2); check(w[0] === 255 && w[1] === 255 && w[3] === 255, 'background-remover: white fill gives opaque white');
  await page.selectOption('.br-fill', 'none');
  // erase brush through the centre of the disc
  await page.click('[data-mode="erase"]');
  await page.locator('.br-canvas').evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
  const box = await page.locator('.br-canvas').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(200);
  check((await px(100, 75))[3] === 0, 'background-remover: erase brush clears the disc centre');
  await page.click('[data-mode="clear"]'); await page.waitForTimeout(150);
  check((await px(100, 75))[3] === 255, 'background-remover: Clear marks brings it back');
  // tolerance 100 removes everything (connected), keep brush paints back
  await page.fill('.br-tol', '100'); await page.dispatchEvent('.br-tol', 'input'); await page.waitForTimeout(200);
  check((await px(100, 75))[3] === 0, 'background-remover: tolerance 100 removes the whole picture');
  await page.click('[data-mode="erase"]'); await page.click('[data-mode="keep"]');
  await page.locator('.br-canvas').evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200); const box2 = await page.locator('.br-canvas').boundingBox();
  await page.mouse.move(box2.x + box2.width / 2, box2.y + box2.height / 2); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(200);
  check((await px(100, 75))[3] === 255, 'background-remover: keep brush paints it back');
  // not an image
  await page.click('.br-new');
  await page.setInputFiles('.br-input', { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') });
  await page.waitForTimeout(300);
  check((await page.textContent('.br-say')).includes('not a picture'), 'background-remover: text file gives a friendly message');
  if (vp) await page.setViewportSize(vp);
};
