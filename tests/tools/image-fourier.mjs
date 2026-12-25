// #T1911 Image Fourier
export const path = '/science/image-fourier/';
export default async ({ page, check, BASE }) => {
  const external = []; page.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) external.push(u); });
  await page.goto(`${BASE}/science/image-fourier/`); await page.waitForTimeout(3000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.imf-ex', id); await page.waitForTimeout(700); };
  // reads a canvas into [grey values], n
  const grey = (sel) => page.evaluate((s) => { const c = document.querySelector(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, g = []; for (let i = 0; i < d.length; i += 4) g.push(d[i]); return { g, n: c.width }; }, sel);
  const amp = (o, k) => { let re = 0, im = 0, cnt = 0; for (let y = 0; y < o.n; y++) for (let x = 0; x < o.n; x++) { const v = o.g[y * o.n + x]; re += v * Math.cos((2 * Math.PI * k * x) / o.n); im += v * Math.sin((2 * Math.PI * k * x) / o.n); cnt++; } return (2 * Math.hypot(re, im)) / cnt; };
  const clickSpec = async (cx, cy) => { await page.evaluate(() => document.querySelector('.imf-c2').scrollIntoView({ block: 'center' })); await page.waitForTimeout(150); const b = await page.locator('.imf-c2').boundingBox(); await page.mouse.click(b.x + ((cx + 0.5) / 256) * b.width, b.y + ((cy + 0.5) / 256) * b.height); await page.waitForTimeout(250); };
  // default: stripes with 16 cycles, mask passes everything
  check((await txt('.imf-info')).includes('100.0% of the area'), `image-fourier: starts with the whole spectrum kept (${(await txt('.imf-info')).slice(0, 80)})`);
  { const o = await grey('.imf-c0'); check(Math.abs(amp(o, 16) - 100) < 3, `image-fourier: the stripes picture has 16 cycles of amplitude 100 (${amp(o, 16).toFixed(1)})`); }
  // tapping the spectrum at (+16, 0) reads that frequency, and removing it flattens the rebuilt picture
  await clickSpec(128 + 16, 128); check((await txt('.imf-read')).startsWith('Frequency (16, 0)') && (await txt('.imf-read')).includes('period 16.0 px'), `image-fourier: tap reads (16, 0) (${(await txt('.imf-read')).slice(0, 90)})`);
  { const o = await grey('.imf-c1'); check(amp(o, 16) < 5, `image-fourier: removing the spike removes the stripes (${amp(o, 16).toFixed(1)} left)`); }
  check(!(await txt('.imf-info')).includes('100.0% of the area'), 'image-fourier: painting changes the kept share');
  await page.click('.imf-masks [data-m="all"]'); await page.waitForTimeout(300); { const o = await grey('.imf-c1'); check(amp(o, 16) > 95, 'image-fourier: pass everything restores the stripes'); }
  // notch example: the 24-cycle stripes of the noisy photo are removed
  await pick('notch'); { const a = await grey('.imf-c0'), b = await grey('.imf-c1'); check(amp(a, 24) > 25 && amp(b, 24) < 0.25 * amp(a, 24), `image-fourier: automatic notch removes the 24-cycle stripes (${amp(a, 24).toFixed(1)} -> ${amp(b, 24).toFixed(1)})`); }
  // low-pass blurs: little of the area, rebuilt differs
  await pick('low'); check(/Spectrum kept: [0-9.]+% of the area/.test(await txt('.imf-info')) && parseFloat((await txt('.imf-info')).match(/kept: ([\d.]+)%/)[1]) < 10, `image-fourier: low-pass keeps a small part (${(await txt('.imf-info')).slice(0, 90)})`);
  await pick('high'); check((await txt('.imf-info')).includes('mid-grey'), 'image-fourier: high-pass says the result sits around mid-grey');
  // broken: brick wall rings (undershoot on the dark side); a soft edge cuts it
  await pick('ring'); { const o = await grey('.imf-c1'); const mn = Math.min(...o.g); const mx = Math.max(...o.g); check(mn < 8 && mx > 245, `image-fourier: brick-wall low-pass rings past 20 and 235 (${mn} .. ${mx})`);
    await page.fill('.imf-soft', '20'); await page.dispatchEvent('.imf-soft', 'input'); await page.waitForTimeout(500); const o2 = await grey('.imf-c1'); check(Math.min(...o2.g) > mn + 3, `image-fourier: soft edge reduces the ringing (${Math.min(...o2.g)} vs ${mn})`); }
  // broken: the cross, and Hann removes it
  await pick('cross'); { const open = page.locator('.imf-prop summary'); await open.click(); const before = (await txt('.imf-propnote')); await page.check('.imf-win'); await page.waitForTimeout(500); check((await txt('.imf-propnote')).includes('bright cross is gone'), `image-fourier: fading the edges is explained (${before.slice(0, 40)})`); await page.uncheck('.imf-win'); }
  // shift: only the phase changes
  await pick('stripes'); await page.fill('.imf-sx', '20'); await page.dispatchEvent('.imf-sx', 'input'); await page.waitForTimeout(500); check((await txt('.imf-propnote')).includes('rounding only'), `image-fourier: sliding changes the magnitude by rounding only (${(await txt('.imf-propnote')).slice(0, 120)})`);
  await page.fill('.imf-rot', '30'); await page.dispatchEvent('.imf-rot', 'input'); await page.waitForTimeout(500); check((await txt('.imf-propnote')).includes('Turning by 30'), 'image-fourier: turning is described'); await page.fill('.imf-rot', '0'); await page.dispatchEvent('.imf-rot', 'input'); await page.fill('.imf-sx', '0'); await page.dispatchEvent('.imf-sx', 'input');
  // swap: photo magnitude with circle phase gives the circle
  await page.selectOption('.imf-pre', 'photo'); await page.waitForTimeout(700); await page.selectOption('.imf-preb', 'circle'); await page.waitForTimeout(700);
  check((await txt('.imf-swapr')).includes('Each result resembles the picture that gave the phase'), `image-fourier: phase carries the shape (${(await txt('.imf-swapr')).slice(0, 150)})`);
  // aliasing 100 -> 28 at every 2nd pixel; 100 -> 4 at every 8th; 20 survives
  check((await txt('.imf-alias')).includes('Predicted false stripes: 28 cycles. Measured in the shrunken picture: 28 cycles'), `image-fourier: 100 stripes alias to 28 (${(await txt('.imf-alias')).slice(0, 120)})`);
  await page.selectOption('.imf-f', '8'); await page.waitForTimeout(300); check((await txt('.imf-alias')).includes('Predicted false stripes: 4 cycles. Measured in the shrunken picture: 4 cycles'), 'image-fourier: 100 stripes alias to 4 at every 8th pixel');
  await page.selectOption('.imf-f', '2'); await page.fill('.imf-k', '20'); await page.dispatchEvent('.imf-k', 'input'); await page.waitForTimeout(300); check((await txt('.imf-alias')).includes('still 20 cycles'), 'image-fourier: below the limit the stripes survive');
  // JPEG: higher quality keeps more non-zero coefficients; zigzag and block table appear; tapping selects a block
  await pick('jpeg'); const nz = async () => parseFloat((await txt('.imf-jstat')).match(/\((\d+(?:\.\d+)?)%\)/)[1]); const lowq = await nz(); await page.fill('.imf-q', '95'); await page.dispatchEvent('.imf-q', 'input'); await page.waitForTimeout(500); const hiq = await nz();
  check(hiq > lowq + 10, `image-fourier: quality 95 keeps more non-zero coefficients than 8 (${lowq}% -> ${hiq}%)`); check(/zigzag order/.test(await txt('.imf-zz')) && (await page.locator('.imf-t1 td').count()) === 64, 'image-fourier: zigzag text and a 64-cell table');
  await page.evaluate(() => document.querySelector('.imf-j0').scrollIntoView({ block: 'center' })); await page.waitForTimeout(150); { const b = await page.locator('.imf-j0').boundingBox(); await page.mouse.click(b.x + b.width * 0.2, b.y + b.height * 0.7); await page.waitForTimeout(300); check(/Block 6, 22/.test(await txt('.imf-zz')) || /Block \d+, \d+/.test(await txt('.imf-zz')), `image-fourier: tapping picks a block (${(await txt('.imf-zz')).slice(0, 40)})`); }
  // text preset draws; opening a file works and sends nothing out
  await page.selectOption('.imf-pre', 'text'); await page.waitForTimeout(600); { const o = await grey('.imf-c0'); check(new Set(o.g.map((v) => Math.round(v / 16))).size > 3, 'image-fourier: text preset is drawn'); }
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 90; c.height = 60; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 90, 60); x.fillStyle = '#000'; x.fillRect(10, 10, 40, 30); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('.imf-open', { name: 'test.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await page.waitForTimeout(900);
  check((await page.inputValue('.imf-pre')) === 'file' && !(await page.locator('.imf-err').isVisible()), 'image-fourier: your own picture opens');
  { const o = await grey('.imf-c0'); const dark = o.g.filter((v) => v < 60).length; check(dark > 2000, `image-fourier: the opened picture shows its dark rectangle (${dark} dark pixels)`); }
  check(external.length === 0, `image-fourier: nothing left the page (${external.slice(0, 2).join(' ')})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.imf-png')]); check(dl.suggestedFilename().endsWith('.png'), 'image-fourier: PNG downloads');
  check(!(await txt('.imf')).includes('NaN'), 'image-fourier: no NaN anywhere');
};
