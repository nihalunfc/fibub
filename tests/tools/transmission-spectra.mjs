// #T1946 Transmission spectra
export const path = '/science/transmission-spectra/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/transmission-spectra/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.ts ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  check((await t('.ts-big')).includes('431 km') && (await t('.ts-big')).includes('137 ppm'), 'transmission-spectra: hot Jupiter scale height and feature size');
  check((await t('.ts-facts')).includes('11.7 m/s') && (await t('.ts-facts')).includes('TSM'), 'transmission-spectra: gravity and TSM');
  check(await page.isVisible('.ts .ts-fig') && (await page.$$('.ts .ts-bands tbody tr')).length >= 5, 'transmission-spectra: figure and absorber rows');
  await page.selectOption('.ts .ts-pre', 'se'); await wait();
  check((await t('.ts-big')).includes('ppm') && !(await t('.ts-big')).includes('431 km'), 'transmission-spectra: preset changes the numbers');
  await page.selectOption('.ts .ts-pre', 'hj'); await wait();
  await page.fill('.ts .ts-pc', '0.0001'); await wait();
  check((await t('.ts-sn')).includes('H₂O'), 'transmission-spectra: cloud deck keeps the table');
  await page.fill('.ts .ts-mu', '0'); await wait();
  check((await t('.ts-err')).includes('mean molecular weight'), 'transmission-spectra: bad input message');
  await page.fill('.ts .ts-mu', '2.3'); await page.fill('.ts .ts-pc', '-1'); await wait();
  check((await t('.ts-err')).includes('cloud top'), 'transmission-spectra: bad cloud pressure message');
  await page.fill('.ts .ts-pc', ''); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ts .ts-csv')]); const f = OUT + 'ts.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('wavelength_um'), 'transmission-spectra: CSV download'); }
  check(!(await page.evaluate(() => /NaN|undefined/.test(document.querySelector('.ts').textContent))), 'transmission-spectra: no NaN on screen');
};
