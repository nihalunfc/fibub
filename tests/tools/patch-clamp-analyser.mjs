// #T1890 Patch clamp analyser
export const path = '/science/patch-clamp-analyser/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/patch-clamp-analyser/`); await page.waitForSelector('.pc .pc-out:not([hidden]) .pc-tab tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.pc ' + c);
  check((await t('.pc-big')).includes('Half-activation') && (await t('.pc-big')).match(/V½ = [-−]2/), 'patch-clamp-analyser: the sodium example gives a half-activation voltage near -21 mV');
  check((await t('.pc-say')).includes('Reversal potential 53') && (await t('.pc-say')).includes('Leak'), 'patch-clamp-analyser: leak removed and the reversal potential found (53 mV)');
  check((await t('.pc-tab')).includes('0.6') && (await t('.pc-facts')).includes('Boltzmann'), 'patch-clamp-analyser: decay time constants and Boltzmann facts are listed');
  check(await page.$eval('.pc .pc-trace', (c) => c.width > 0) && await page.$eval('.pc .pc-fig', (c) => c.width > 0) && await page.$eval('.pc .pc-detail', (c) => c.width > 0), 'patch-clamp-analyser: trace, I-V and detail plots drawn');
  await page.fill('.pc .pc-erev', '55'); await page.waitForTimeout(900);
  check((await t('.pc-say')).includes('(yours)'), 'patch-clamp-analyser: a reversal potential typed in is used');
  await page.fill('.pc .pc-erev', ''); await page.waitForTimeout(600);
  await page.selectOption('.pc .pc-ex', 'inact'); await page.waitForFunction(() => document.querySelector('.pc .pc-big')?.textContent?.includes('Half-inactivation'), null, { timeout: 30000 });
  check(!!(await t('.pc-big')).match(/V½ = [-−]6/), 'patch-clamp-analyser: inactivation example gives V½ near -61 mV');
  await page.selectOption('.pc .pc-ex', 'cc'); await page.waitForFunction(() => document.querySelector('.pc .pc-big')?.textContent?.includes('Input resistance'), null, { timeout: 30000 });
  check((await t('.pc-big')).includes('rheobase 40 pA') && (await t('.pc-facts')).includes('F-I slope'), 'patch-clamp-analyser: current clamp gives input resistance, rheobase 40 pA and the F-I slope');
  await page.selectOption('.pc .pc-sw', '8'); await page.waitForTimeout(500);
  check((await t('.pc-tab2')).includes('Half-width') && (await page.$$eval('.pc .pc-tab2 tbody tr', (r) => r.length)) === 7, 'patch-clamp-analyser: the busiest sweep lists its 7 spikes');
  await page.fill('.pc .pc-data', 'hello'); await page.waitForTimeout(900);
  check((await t('.pc-err')).includes('No numbers found') && (await page.$eval('.pc .pc-out', (e) => e.hidden)), 'patch-clamp-analyser: text that is not a recording gives a friendly message');
  check(!/NaN|undefined/.test(await page.textContent('.pc')), 'patch-clamp-analyser: no NaN on screen');
  await page.selectOption('.pc .pc-ex', 'vc'); await page.waitForSelector('.pc .pc-out:not([hidden]) .pc-tab tbody tr');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pc .pc-csv')]); const f = OUT + 'pc.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Peak (pA)'), 'patch-clamp-analyser: CSV download'); }
};
