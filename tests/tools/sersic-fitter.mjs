// #T1947 Sersic fitter
export const path = '/science/sersic-fitter/';
export default async ({ page, check, OUT, BASE, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/sersic-fitter/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.sf ' + c), wait = (ms = 900) => page.waitForTimeout(ms);
  check((await t('.sf-big')).includes('B/T = 0.29') && (await t('.sf-big')).includes('n = 4'), 'sersic-fitter: bulge + disc profile example gives B/T');
  check((await t('.sf-tab')).includes('7.6692') && (await t('.sf-facts')).includes('Total flux'), 'sersic-fitter: b_n and total flux shown');
  await page.selectOption('.sf .sf-pmod', 'sersic'); await wait();
  check((await t('.sf-big')).includes('n = ') && (await t('.sf-sub')).includes('Reduced'), 'sersic-fitter: switching the model refits');
  await page.selectOption('.sf .sf-pex', 's'); await wait();
  check(/n = 2\.[45]/.test(await t('.sf-big')) && (await t('.sf-big')).includes('re = 6.0'), 'sersic-fitter: single Sersic example recovers n and re');
  await page.fill('.sf .sf-in', '1\t2\n2\t1'); await wait();
  check((await t('.sf-err')).includes('at least 5'), 'sersic-fitter: too few points message');
  await page.click('.sf .sf-m[data-m=image]'); await wait(300);
  await page.click('.sf .sf-sim'); await page.waitForSelector('.sf .sf-out:not([hidden]) .sf-pan:not([hidden])', { timeout: 60000 }); await wait(300);
  check((await t('.sf-big')).includes('n = 4.') && (await t('.sf-sub')).includes('Reduced'), 'sersic-fitter: simulated elliptical galaxy fits (n near 4)');
  check(await page.isVisible('.sf .sf-pan') && await page.isVisible('.sf .sf-fig'), 'sersic-fitter: image panels and profile shown');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sf .sf-csv')]); const f = OUT + 'sf.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('major_axis_radius_px'), 'sersic-fitter: CSV download'); }
  // a real FITS file written here: 40 x 40 flat image with noise only
  const hdr = (k, v) => (k.padEnd(8) + '= ' + String(v).padStart(20)).padEnd(80);
  const cards = [hdr('SIMPLE', 'T'), hdr('BITPIX', 16), hdr('NAXIS', 2), hdr('NAXIS1', 40), hdr('NAXIS2', 40), 'END'.padEnd(80)].join('');
  const head = Buffer.alloc(2880, 32); head.write(cards);
  const data = Buffer.alloc(2880 * 2); for (let i = 0; i < 1600; i++) data.writeInt16BE(100 + ((i * 7919) % 11) - 5, 2 * i);
  writeFileSync(OUT + 'flat.fits', Buffer.concat([head, data]));
  await page.setInputFiles('.sf .sf-file', OUT + 'flat.fits'); await wait(500);
  check((await t('.sf-file-name')).includes('40 × 40'), 'sersic-fitter: opens a FITS file');
  await page.fill('.sf .sf-hs', '15'); await page.click('.sf .sf-run'); await wait(1500);
  check((await t('.sf-err')).length > 5, 'sersic-fitter: a flat image gives a friendly message');
  check(!(await page.evaluate(() => /NaN|undefined/.test(document.querySelector('.sf').textContent))), 'sersic-fitter: no NaN on screen');
};
