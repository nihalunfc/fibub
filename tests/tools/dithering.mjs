// #T1959 Dithering
export const path = '/science/dithering/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/dithering/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.dt-ex', id); await page.waitForTimeout(700); };
  const colours = (s) => page.evaluate((q) => { const c = document.querySelector(q); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); let white = 0; for (let i = 0; i < d.length; i += 4) { set.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); if (d[i] > 200) white++; } return { n: set.size, white: white / (d.length / 4) }; }, s);
  // default: Floyd-Steinberg on a ramp, black and white only; linear light keeps the mean
  let c = await colours('.dt-c1');
  check(c.n === 2, `dithering: output has exactly 2 colours (${c.n})`);
  check((await txt('.dt-facts')).includes('Colours used2 of 2'), 'dithering: facts say 2 of 2 colours used');
  check(/is kept \(off by only [0-9.]+%\)/.test(await txt('.dt-verdict')), `dithering: FS keeps the average light (${(await txt('.dt-verdict')).slice(0, 90)})`);
  // the kernel table: 7/16 3/16 5/16 1/16 and 100%
  const kt = await txt('.dt-ktab'); check(kt.includes('7/16') && kt.includes('3/16') && kt.includes('5/16') && kt.includes('1/16') && (await txt('.dt-ksum')).includes('100%'), `dithering: Floyd-Steinberg weights shown (${kt})`);
  // threshold: mean error 0 only by luck, blurred error far larger than FS
  const blurErr = async () => parseFloat((await txt('.dt-facts')).match(/Blurred error([0-9.]+)%/)[1]);
  const fsErr = await blurErr(); await pick('ramp-thr'); const thErr = await blurErr();
  check(thErr > fsErr * 3, `dithering: threshold blurred error ${thErr}% is far above FS ${fsErr}%`);
  // Bayer 8 matrix shown with 0 and 63
  await pick('ramp-bayer'); const bt = await txt('.dt-ktab'); check(bt.includes('63') && bt.includes('32'), 'dithering: Bayer 8x8 matrix is shown');
  // Atkinson on 90% flat grey clips to white: mean out 100%
  await pick('atk-clip'); check((await txt('.dt-verdict')).includes('Atkinson drops a quarter') && (await colours('.dt-c1')).white > 0.99, `dithering: Atkinson clips 90% grey to white (${(await txt('.dt-verdict')).slice(0, 120)})`);
  // black and red cannot match grey
  await pick('red'); check((await txt('.dt-verdict')).includes('no mix of colours that matches'), `dithering: black and red palette flagged (${(await txt('.dt-verdict')).slice(0, 140)})`);
  // gamma example: without linear light the ramp is too bright
  await pick('gamma'); check((await txt('.dt-verdict')).includes('too bright'), `dithering: plain pixel values come out too bright (${(await txt('.dt-verdict')).slice(0, 100)})`);
  // bad palette gives a message
  await page.selectOption('.dt-pal', 'typed'); await page.fill('.dt-ptxt', 'red blue'); await page.waitForTimeout(500);
  check(await page.locator('.dt-err').isVisible() && !(await txt('.dt')).includes('NaN'), 'dithering: bad hex palette gives a message');
  // file input: no file chosen gives a message; then open a generated PNG
  await page.selectOption('.dt-pal', 'one'); await page.selectOption('.dt-src', 'file'); await page.waitForTimeout(400);
  check(await page.locator('.dt-err').isVisible(), 'dithering: file source without a file explains itself');
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 40; c.height = 20; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 40, 0); g.addColorStop(0, '#000'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, 40, 20); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('.dt-file', { name: 'ramp.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await page.waitForTimeout(900);
  c = await colours('.dt-c0'); check(c.n > 10 && !(await page.locator('.dt-err').isVisible()), `dithering: opened picture shows (${c.n} greys)`);
  const wh = await page.evaluate(() => document.querySelector('.dt-c1').width); check(wh === 160, `dithering: picture scaled to 160 px wide (${wh})`);
  // blue noise
  await page.selectOption('.dt-src', 'gradient'); await page.selectOption('.dt-meth', 'blue'); await page.waitForTimeout(700);
  check(await page.locator('.dt-mask').isVisible(), 'dithering: blue-noise mask is shown');
  // comparison table lists 10 methods
  await page.waitForTimeout(800); check((await page.locator('.dt-cmp tbody tr').count()) === 10, 'dithering: comparison table has 10 rows');
  // slice chart painted, downloads
  const sl = await page.evaluate(() => { const c = document.querySelector('.dt-slice'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 40) s.add(d[i] >> 5 | (d[i + 1] >> 5) << 3 | (d[i + 2] >> 5) << 6); return s.size; });
  check(sl >= 4, `dithering: row chart is painted (${sl})`);
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.dt-png3')]); check(d1.suggestedFilename().endsWith('.png'), 'dithering: PNG downloads');
  await pick('worms'); await page.locator('.dt-c1').scrollIntoViewIfNeeded(); await page.screenshot({ path: '/tmp/j3/dithering-worms-375.png' });
  check((await txt('.dt-why')).includes('Broken'), 'dithering: worms example is flagged broken');
};
