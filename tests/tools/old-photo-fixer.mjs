// #T2350 Old photo fixer
export const path = '/everyday/old-photo-fixer/';
const png = async (page, w, h, fn) => Buffer.from(await page.evaluate(([w, h, f]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const id = x.createImageData(w, h); const g = eval(f); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const [r, gg, b] = g(i, j); const k = (j * w + i) * 4; id.data[k] = r; id.data[k + 1] = gg; id.data[k + 2] = b; id.data[k + 3] = 255; } x.putImageData(id, 0, 0); return c.toDataURL('image/png').split(',')[1]; }, [w, h, fn]), 'base64');
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/old-photo-fixer/`); await page.waitForTimeout(500);
  // a faded, yellowed print (values squeezed, red high) with three white specks
  const buf = await png(page, 160, 120, '(x,y)=>{ if ((x===40&&y===30)||(x===100&&y===80)||(x===60&&y===90)) return [250,250,250]; const t=(x+y)/278; return [Math.round(110+t*90), Math.round(80+t*90), Math.round(50+t*90)]; }');
  await page.setInputFiles('.of .of-file', { name: 'old.png', mimeType: 'image/png', buffer: buf });
  await page.waitForSelector('.of .of-work:not([hidden])', { timeout: 8000 });
  await page.waitForFunction(() => document.querySelector('.of .of-info').textContent.startsWith('Preview'), null, { timeout: 20000 });
  const px = (sel, x, y) => page.evaluate(([s, x, y]) => Array.from(document.querySelector(s).getContext('2d').getImageData(x, y, 1, 1).data), [sel, x, y]);
  check((await px('.of .of-before', 40, 30))[0] === 250, 'old-photo-fixer: the before picture still has the white speck');
  const fixed = await px('.of .of-after', 40, 30), near = await px('.of .of-after', 42, 32);
  check(Math.abs(fixed[0] - near[0]) < 12, `old-photo-fixer: the speck is gone in the after picture (${fixed[0]} vs ${near[0]} next to it)`);
  const tot = (a) => { return a[0] - a[2]; };
  check(tot(await px('.of .of-after', 80, 60)) < tot(await px('.of .of-before', 80, 60)) - 30, 'old-photo-fixer: the yellow cast (red minus blue) is reduced');
  check((await page.textContent('.of .of-info')).includes('speck pixels were repaired'), 'old-photo-fixer: says how many speck pixels were repaired');
  // colour fix off: speck removal still happens but the cast stays
  await page.fill('.of [data-k="colour"]', '0'); await page.dispatchEvent('.of [data-k="colour"]', 'input');
  await page.waitForTimeout(900);
  const nc = await px('.of .of-after', 80, 60), bc = await px('.of .of-before', 80, 60);
  check(Math.abs(nc[0] - bc[0]) < 6 && Math.abs(nc[2] - bc[2]) < 6, 'old-photo-fixer: colour fix at 0 leaves the colours alone');
  check((await page.textContent('.of [data-o="colour"]')) === '0', 'old-photo-fixer: the slider label follows');
  await page.click('.of .of-reset'); await page.waitForTimeout(900);
  check((await page.textContent('.of [data-o="colour"]')) === '80', 'old-photo-fixer: reset puts the colour fix back to 80');
  await page.fill('.of .of-slide', '20'); await page.dispatchEvent('.of .of-slide', 'input');
  check((await page.evaluate(() => document.querySelector('.of .of-clip').style.clipPath)).includes('80%'), 'old-photo-fixer: before/after slider moves the split');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.click('.of .of-save')]);
  const b = readFileSync(await dl.path());
  check(dl.suggestedFilename() === 'old-fixed.jpg' && b[0] === 0xff && b[1] === 0xd8, 'old-photo-fixer: downloads old-fixed.jpg');
  await page.setInputFiles('.of .of-file', { name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('nope') });
  await page.waitForTimeout(500); check((await page.textContent('.of .of-err')).includes('could not be opened'), 'old-photo-fixer: a broken file gives a friendly message');
};
