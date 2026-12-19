// #T2347 Sky replacement (classic image maths, no AI model)
export const path = '/everyday/sky-replacement/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sky-replacement/`); await page.waitForTimeout(300);
  check((await page.$('.sr .ai-gate')) === null, 'sky-replacement: no model box (classic image maths, nothing to download)');
  // a picture drawn in the page: blue sky above, noisy green ground below
  await page.evaluate(async () => {
    const c = new OffscreenCanvas(400, 300), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#2f6fd8'); g.addColorStop(1, '#8fc0f0'); x.fillStyle = g; x.fillRect(0, 0, 400, 150);
    let s = 5; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let yy = 150; yy < 300; yy += 3) for (let xx = 0; xx < 400; xx += 3) { x.fillStyle = `rgb(${30 + rnd() * 60},${100 + rnd() * 90},${20 + rnd() * 50})`; x.fillRect(xx, yy, 3, 3); }
    const blob = await c.convertToBlob({ type: 'image/png' });
    const dt = new DataTransfer(); dt.items.add(new File([blob], 'landscape.png', { type: 'image/png' }));
    const inp = document.querySelector('.sr-file'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForFunction(() => /Sky found/.test(document.querySelector('.sr-status').textContent), null, { timeout: 30000 });
  const st = await page.textContent('.sr-status');
  const pct = +/(\d+)%/.exec(st)[1];
  check(pct >= 42 && pct <= 52, 'sky-replacement: finds the sky, about half of the picture (' + st + ')');
  const px = (fx, fy) => page.$eval('.sr-cv', (c, [fx, fy]) => [...c.getContext('2d').getImageData(Math.floor(c.width * fx), Math.floor(c.height * fy), 1, 1).data], [fx, fy]);
  await page.click('[data-sky=night]'); await page.waitForTimeout(800);
  const top = await px(0.5, 0.1), ground = await px(0.5, 0.9);
  check(top[0] + top[1] + top[2] < 200, 'sky-replacement: night sky replaces the blue (' + top + ')');
  check(ground[1] > ground[0] && ground[3] === 255, 'sky-replacement: the green ground stays (' + ground + ')');
  await page.click('[data-sky=clear]'); await page.waitForTimeout(800);
  const clear = await px(0.5, 0.03);
  check(clear[2] > clear[0] + 40, 'sky-replacement: clear blue sky is blue (' + clear + ')');
  // brush: erase sky in the top-left corner of a night sky: the original blue shows through
  await page.click('[data-sky=night]'); await page.waitForTimeout(600);
  await page.click('[data-brush=remove]');
  await page.$eval('.sr-cv', (c) => c.scrollIntoView());
  const bb = await page.$eval('.sr-cv', (c) => { const r = c.getBoundingClientRect(); return { w: r.width, h: r.height }; });
  await page.locator('.sr-cv').click({ position: { x: bb.w * 0.1, y: bb.h * 0.1 } });
  await page.waitForTimeout(1000);
  const erased = await px(0.1, 0.1);
  check(erased[2] > 150, 'sky-replacement: erasing sky with the brush shows the original again (' + erased + ')');
  check(!(await page.$eval('.sr-bundo', (b) => b.disabled)), 'sky-replacement: undo stroke is available after painting');
  await page.click('.sr-bundo'); await page.waitForTimeout(600);
  const [dlw] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.$eval('.sr-dl', (b) => b.click())]);
  check(/-new-sky\.jpg$/.test(dlw.suggestedFilename()), 'sky-replacement: downloads the picture (' + dlw.suggestedFilename() + ')');
};
