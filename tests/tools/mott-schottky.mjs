// #T1888 Mott-Schottky
export const path = '/science/mott-schottky/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/mott-schottky/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.ms ' + c), wait = (ms = 800) => page.waitForTimeout(ms);
  check((await t('.ms-verdict')).startsWith('n-type: flat-band potential −0.3'), 'ms: the example is n-type with flat band near -0.38 V');
  check((await page.locator('.ms .ms-tab tbody tr').count()) === 3, 'ms: three frequencies in the table');
  check((await t('.ms-disp')).includes('Frequency dispersion'), 'ms: frequency dispersion is reported');
  await page.click('.ms .ms-exp'); await wait(1000);
  check((await t('.ms-verdict')).startsWith('p-type') && (await t('.ms-verdict')).includes('0.89'), 'ms: p-type example, flat band 0.90 V');
  await page.fill('.ms .ms-eps', '40'); await wait(900);
  check((await t('.ms-verdict')).includes('p-type'), 'ms: changing epsilon keeps a result');
  await page.fill('.ms .ms-in', 'hello'); await wait(900);
  check((await t('.ms-err')).includes('could not find rows'), 'ms: text gives a friendly message');
  await page.click('.ms .ms-exn'); await wait(1000);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ms .ms-csv')]); const f = OUT + 'ms.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 4 && r[0].includes('frequency_Hz'), 'ms: results CSV has 3 rows and a header'); }
};
